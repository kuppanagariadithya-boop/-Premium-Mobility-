import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { db } from './db.js';
import { createAuthMiddleware, hashPassword, signToken, verifyPassword } from './auth.js';
import { seedDatabase } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

seedDatabase(db);

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const { optionalAuth, requireAuth, requireAdmin } = createAuthMiddleware(db);

app.use(cors({ origin: CORS_ORIGIN.split(','), credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir));

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
      const safeExt = allowed.includes(ext) ? ext : '.jpg';
      cb(null, `veh-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image uploads are permitted.'));
    }
    cb(null, true);
  },
});

function formatVehicleRow(row) {
  if (!row) return null;
  let gallery = [];
  try {
    gallery = JSON.parse(row.gallery_urls || '[]');
  } catch {
    gallery = [];
  }
  return {
    ...row,
    ac_available: Boolean(row.ac_available),
    is_sample_data: Boolean(row.is_sample_data),
    gallery_urls: gallery.length > 0 ? gallery : [row.image_url],
  };
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function getTodayISODate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function calculateRentalDays(pickupDateStr, returnDateStr) {
  const start = new Date(`${pickupDateStr}T00:00:00Z`);
  const end = new Date(`${returnDateStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Code with Adithya Car Rental API',
    timestamp: new Date().toISOString(),
  });
});

// ── Authentication Routes ───────────────────────────────────────────────────
app.post('/api/auth/register', (req, res) => {
  const { full_name, email, phone = '', password } = req.body || {};
  if (!full_name || String(full_name).trim().length < 2) {
    return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (!password || String(password).length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const user = {
    id: crypto.randomUUID(),
    full_name: String(full_name).trim(),
    email: normalizedEmail,
    phone: String(phone).trim(),
    role: 'customer',
    created_at: new Date().toISOString(),
  };

  db.prepare(`
    INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at)
    VALUES (?, ?, ?, ?, ?, 'customer', ?)
  `).run(user.id, user.full_name, user.email, user.phone, hashPassword(password), user.created_at);

  const token = signToken({ sub: user.id, role: user.role });
  res.status(201).json({ token, user });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!isValidEmail(email) || !password) {
    return res.status(400).json({ error: 'Valid email and password are required.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
  if (!row || !verifyPassword(String(password), row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const user = {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    created_at: row.created_at,
  };
  const token = signToken({ sub: user.id, role: user.role });
  res.json({ token, user });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const row = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);

  let demoResetToken = null;
  if (row) {
    const token = crypto.randomBytes(16).toString('hex');
    const expires = Date.now() + 30 * 60 * 1000;
    db.prepare('UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?').run(token, expires, row.id);
    // In production this token would be sent via transactional email provider (SMTP/Resend).
    if (process.env.NODE_ENV !== 'production') {
      demoResetToken = token;
    }
  }

  res.json({
    message: 'If an account matches this email, password reset instructions have been issued.',
    ...(demoResetToken ? { dev_reset_token: demoResetToken } : {}),
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { token, new_password } = req.body || {};
  if (!token || !new_password || String(new_password).length < 8) {
    return res.status(400).json({ error: 'Valid reset token and a password of 8+ characters are required.' });
  }
  const user = db.prepare('SELECT id, reset_expires FROM users WHERE reset_token = ?').get(String(token).trim());
  if (!user || !user.reset_expires || user.reset_expires < Date.now()) {
    return res.status(400).json({ error: 'Invalid or expired password reset token.' });
  }
  db.prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?').run(
    hashPassword(String(new_password)),
    user.id
  );
  res.json({ message: 'Password updated successfully. You may now sign in.' });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.patch('/api/auth/profile', requireAuth, (req, res) => {
  const { full_name, phone } = req.body || {};
  if (!full_name || String(full_name).trim().length < 2) {
    return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
  }
  db.prepare('UPDATE users SET full_name = ?, phone = ? WHERE id = ?').run(
    String(full_name).trim(),
    String(phone || '').trim(),
    req.user.id
  );
  const updated = db
    .prepare('SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = ?')
    .get(req.user.id);
  res.json({ user: updated });
});

// ── Public Vehicle Routes ───────────────────────────────────────────────────
app.get('/api/vehicles', (req, res) => {
  const {
    search = '',
    category = '',
    fuel = '',
    transmission = '',
    seats = '',
    maxPrice = '',
    sort = 'popularity',
    page = '1',
    limit = '50',
  } = req.query;

  const where = [];
  const params = [];

  if (search && String(search).trim()) {
    const q = `%${String(search).trim().toLowerCase()}%`;
    where.push('(LOWER(name) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(model) LIKE ?)');
    params.push(q, q, q);
  }
  if (category && category !== 'All') {
    where.push('category = ?');
    params.push(String(category));
  }
  if (fuel && fuel !== 'All') {
    where.push('fuel_type = ?');
    params.push(String(fuel));
  }
  if (transmission && transmission !== 'All') {
    where.push('transmission = ?');
    params.push(String(transmission));
  }
  if (seats && seats !== 'All') {
    const minSeats = Number(seats);
    if (!Number.isNaN(minSeats)) {
      where.push('seats >= ?');
      params.push(minSeats);
    }
  }
  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    where.push('price_per_day <= ?');
    params.push(Number(maxPrice));
  }

  let orderBy = 'popularity_score DESC, created_at DESC';
  if (sort === 'price_asc') orderBy = 'price_per_day ASC';
  if (sort === 'price_desc') orderBy = 'price_per_day DESC';

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 50));
  const offset = (pageNum - 1) * limitNum;

  const totalRow = db.prepare(`SELECT COUNT(*) AS count FROM vehicles ${whereSql}`).get(...params);
  const rows = db
    .prepare(`SELECT * FROM vehicles ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...params, limitNum, offset);

  res.json({
    vehicles: rows.map(formatVehicleRow),
    total: totalRow.count,
    page: pageNum,
    limit: limitNum,
  });
});

app.get('/api/vehicles/:idOrSlug', (req, res) => {
  const key = req.params.idOrSlug;
  const row = db.prepare('SELECT * FROM vehicles WHERE id = ? OR slug = ?').get(key, key);
  if (!row) {
    return res.status(404).json({ error: 'Vehicle not found.' });
  }
  const related = db
    .prepare('SELECT * FROM vehicles WHERE id != ? AND (category = ? OR ABS(price_per_day - ?) <= 4000) ORDER BY popularity_score DESC LIMIT 3')
    .all(row.id, row.category, row.price_per_day);

  res.json({
    vehicle: formatVehicleRow(row),
    related: related.map(formatVehicleRow),
  });
});

// ── Booking Requests (Guest + Authenticated) ────────────────────────────────
app.post('/api/bookings', optionalAuth, (req, res) => {
  const {
    customer_name,
    customer_email,
    customer_phone,
    driving_licence_number = '',
    vehicle_id,
    pickup_location,
    dropoff_location,
    pickup_date,
    pickup_time = '10:00',
    return_date,
    return_time = '10:00',
    customer_notes = '',
  } = req.body || {};

  if (!customer_name || String(customer_name).trim().length < 2) {
    return res.status(400).json({ error: 'Full name is required.' });
  }
  if (!isValidEmail(customer_email)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (!customer_phone || String(customer_phone).trim().length < 8) {
    return res.status(400).json({ error: 'A valid phone number is required.' });
  }
  if (!vehicle_id || !pickup_location || !dropoff_location || !pickup_date || !return_date) {
    return res.status(400).json({ error: 'All booking route and date fields are required.' });
  }

  const today = getTodayISODate();
  if (String(pickup_date) < today) {
    return res.status(400).json({ error: 'Pickup date cannot be in the past.' });
  }

  const totalDays = calculateRentalDays(pickup_date, return_date);
  if (totalDays < 1) {
    return res.status(400).json({ error: 'Return date must be strictly after the pickup date.' });
  }

  const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ? OR slug = ?').get(vehicle_id, vehicle_id);
  if (!vehicle) {
    return res.status(404).json({ error: 'Selected vehicle was not found.' });
  }

  if (vehicle.availability_status === 'Maintenance') {
    return res.status(409).json({ error: 'This vehicle is currently undergoing scheduled maintenance.' });
  }

  const dailyRate = Number(vehicle.price_per_day);
  const estimatedPrice = Number((dailyRate * totalDays).toFixed(2));
  const dateCompact = today.replace(/-/g, '');
  const randomCode = crypto.randomInt(1000, 9999);
  const bookingReference = `CWA-${dateCompact}-${randomCode}`;
  const bookingId = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO bookings (
      id, booking_reference, user_id, customer_name, customer_email, customer_phone,
      driving_licence_number, vehicle_id, pickup_location, dropoff_location,
      pickup_date, pickup_time, return_date, return_time, total_days,
      daily_rate, estimated_price, booking_status, customer_notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)
  `).run(
    bookingId,
    bookingReference,
    req.user ? req.user.id : null,
    String(customer_name).trim(),
    String(customer_email).trim().toLowerCase(),
    String(customer_phone).trim(),
    String(driving_licence_number).trim(),
    vehicle.id,
    String(pickup_location).trim(),
    String(dropoff_location).trim(),
    String(pickup_date),
    String(pickup_time),
    String(return_date),
    String(return_time),
    totalDays,
    dailyRate,
    estimatedPrice,
    String(customer_notes).trim(),
    createdAt
  );

  res.status(201).json({
    booking: {
      id: bookingId,
      booking_reference: bookingReference,
      vehicle_id: vehicle.id,
      vehicle_name: vehicle.name,
      pickup_location: String(pickup_location).trim(),
      dropoff_location: String(dropoff_location).trim(),
      pickup_date,
      pickup_time,
      return_date,
      return_time,
      total_days: totalDays,
      daily_rate: dailyRate,
      estimated_price: estimatedPrice,
      booking_status: 'Pending',
      created_at: createdAt,
    },
    message:
      'Your booking request has been successfully submitted. Our team will contact you shortly to confirm your reservation.',
  });
});

app.get('/api/my/bookings', requireAuth, (req, res) => {
  const rows = db
    .prepare(`
      SELECT b.*, v.name AS vehicle_name, v.brand AS vehicle_brand, v.image_url AS vehicle_image, v.category AS vehicle_category
      FROM bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      WHERE b.user_id = ? OR LOWER(b.customer_email) = LOWER(?)
      ORDER BY b.created_at DESC
    `)
    .all(req.user.id, req.user.email);

  res.json({ bookings: rows });
});

app.get('/api/bookings/track/:reference', (req, res) => {
  const ref = String(req.params.reference || '').trim().toUpperCase();
  const row = db
    .prepare(`
      SELECT b.booking_reference, b.pickup_location, b.dropoff_location, b.pickup_date, b.return_date,
             b.total_days, b.estimated_price, b.booking_status, b.created_at,
             v.name AS vehicle_name, v.image_url AS vehicle_image
      FROM bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      WHERE UPPER(b.booking_reference) = ?
    `)
    .get(ref);

  if (!row) {
    return res.status(404).json({ error: 'No booking request found for that reference.' });
  }
  res.json({ booking: row });
});

// ── Contact Messages ────────────────────────────────────────────────────────
app.post('/api/contact', (req, res) => {
  const { full_name, email, phone, subject, message } = req.body || {};
  if (!full_name || String(full_name).trim().length < 2) {
    return res.status(400).json({ error: 'Full name is required.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (!phone || String(phone).trim().length < 7) {
    return res.status(400).json({ error: 'A valid phone number is required.' });
  }
  if (!subject || String(subject).trim().length < 2) {
    return res.status(400).json({ error: 'Subject is required.' });
  }
  if (!message || String(message).trim().length < 10) {
    return res.status(400).json({ error: 'Message must be at least 10 characters.' });
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO contact_messages (id, full_name, email, phone, subject, message, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'New', ?)
  `).run(
    id,
    String(full_name).trim(),
    String(email).trim().toLowerCase(),
    String(phone).trim(),
    String(subject).trim(),
    String(message).trim(),
    createdAt
  );

  res.status(201).json({
    id,
    message: 'Thank you for reaching out. Our team has received your inquiry and will reply shortly.',
  });
});

// ── Admin Protected Routes (Server-Side Role Enforcement) ───────────────────
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const totalVehicles = db.prepare('SELECT COUNT(*) AS count FROM vehicles').get().count;
  const totalBookings = db.prepare('SELECT COUNT(*) AS count FROM bookings').get().count;
  const pendingBookings = db
    .prepare("SELECT COUNT(*) AS count FROM bookings WHERE booking_status = 'Pending'")
    .get().count;
  const confirmedBookings = db
    .prepare("SELECT COUNT(*) AS count FROM bookings WHERE booking_status = 'Confirmed'")
    .get().count;
  const completedRentals = db
    .prepare("SELECT COUNT(*) AS count FROM bookings WHERE booking_status = 'Completed'")
    .get().count;
  const cancelledBookings = db
    .prepare("SELECT COUNT(*) AS count FROM bookings WHERE booking_status IN ('Cancelled', 'Rejected')")
    .get().count;
  const paymentStats = db
    .prepare('SELECT COUNT(*) AS payment_count, COALESCE(SUM(amount), 0) AS total_revenue FROM payments')
    .get();
  const totalCustomers = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'").get().count;
  const unreadMessages = db.prepare("SELECT COUNT(*) AS count FROM contact_messages WHERE status = 'New'").get().count;

  res.json({
    totalVehicles,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    completedRentals,
    cancelledBookings,
    verifiedPaymentCount: paymentStats.payment_count,
    verifiedRevenue: paymentStats.payment_count > 0 ? paymentStats.total_revenue : null,
    totalCustomers,
    unreadMessages,
  });
});

app.get('/api/admin/vehicles', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM vehicles ORDER BY created_at DESC').all();
  res.json({ vehicles: rows.map(formatVehicleRow) });
});

app.post('/api/admin/upload', requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided.' });
  }
  res.status(201).json({ imageUrl: `/uploads/${req.file.filename}` });
});

app.post('/api/admin/vehicles', requireAdmin, (req, res) => {
  const {
    name,
    brand,
    model,
    year,
    category,
    transmission,
    fuel_type,
    seats,
    ac_available = true,
    luggage_capacity = '2 Suitcases',
    price_per_day,
    image_url,
    description,
    rental_conditions = 'Valid driving licence & government ID required at pickup. Security deposit applies.',
    availability_status = 'Available',
  } = req.body || {};

  if (!name || !brand || !model || !year || !category || !transmission || !fuel_type || !seats || !price_per_day || !image_url || !description) {
    return res.status(400).json({ error: 'All vehicle specification fields and image URL are required.' });
  }

  const id = `veh-${crypto.randomBytes(6).toString('hex')}`;
  const slug = `${slugify(name)}-${crypto.randomBytes(2).toString('hex')}`;
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO vehicles (
      id, slug, name, brand, model, year, category, transmission, fuel_type,
      seats, ac_available, luggage_capacity, price_per_day, image_url, gallery_urls,
      description, rental_conditions, availability_status, popularity_score, is_sample_data, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 80, 0, ?)
  `).run(
    id,
    slug,
    String(name).trim(),
    String(brand).trim(),
    String(model).trim(),
    Number(year),
    String(category),
    String(transmission),
    String(fuel_type),
    Number(seats),
    ac_available ? 1 : 0,
    String(luggage_capacity).trim(),
    Number(price_per_day),
    String(image_url).trim(),
    JSON.stringify([String(image_url).trim()]),
    String(description).trim(),
    String(rental_conditions).trim(),
    String(availability_status),
    createdAt
  );

  const created = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id);
  res.status(201).json({ vehicle: formatVehicleRow(created) });
});

app.patch('/api/admin/vehicles/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Vehicle not found.' });
  }

  const allowedFields = [
    'name',
    'brand',
    'model',
    'year',
    'category',
    'transmission',
    'fuel_type',
    'seats',
    'luggage_capacity',
    'price_per_day',
    'image_url',
    'description',
    'rental_conditions',
    'availability_status',
  ];

  const updates = [];
  const params = [];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates.push(`${field} = ?`);
      params.push(req.body[field]);
    }
  }
  if (req.body.ac_available !== undefined) {
    updates.push('ac_available = ?');
    params.push(req.body.ac_available ? 1 : 0);
  }
  if (req.body.is_sample_data !== undefined) {
    updates.push('is_sample_data = ?');
    params.push(req.body.is_sample_data ? 1 : 0);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No valid fields provided to update.' });
  }

  params.push(req.params.id);
  db.prepare(`UPDATE vehicles SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  const updated = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(req.params.id);
  res.json({ vehicle: formatVehicleRow(updated) });
});

app.delete('/api/admin/vehicles/:id', requireAdmin, (req, res) => {
  const bookingCount = db
    .prepare('SELECT COUNT(*) AS count FROM bookings WHERE vehicle_id = ?')
    .get(req.params.id).count;
  if (bookingCount > 0) {
    return res.status(409).json({
      error: 'Cannot delete a vehicle with existing booking history. Set its status to Maintenance instead.',
    });
  }
  const result = db.prepare('DELETE FROM vehicles WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Vehicle not found.' });
  }
  res.json({ deleted: true });
});

app.get('/api/admin/bookings', requireAdmin, (req, res) => {
  const { status = '', search = '' } = req.query;
  const where = [];
  const params = [];

  if (status && status !== 'All') {
    where.push('b.booking_status = ?');
    params.push(String(status));
  }
  if (search && String(search).trim()) {
    const q = `%${String(search).trim().toLowerCase()}%`;
    where.push('(LOWER(b.booking_reference) LIKE ? OR LOWER(b.customer_name) LIKE ? OR LOWER(b.customer_email) LIKE ? OR LOWER(v.name) LIKE ?)');
    params.push(q, q, q, q);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = db
    .prepare(`
      SELECT b.*, v.name AS vehicle_name, v.brand AS vehicle_brand, v.image_url AS vehicle_image,
             COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.booking_id = b.id), 0) AS verified_paid_amount
      FROM bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      ${whereSql}
      ORDER BY b.created_at DESC
    `)
    .all(...params);

  res.json({ bookings: rows });
});

app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const { booking_status, admin_notes } = req.body || {};
  const validStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'];
  if (booking_status && !validStatuses.includes(booking_status)) {
    return res.status(400).json({ error: 'Invalid booking status.' });
  }

  const existing = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Booking request not found.' });
  }

  db.prepare(`
    UPDATE bookings
    SET booking_status = COALESCE(?, booking_status),
        admin_notes = COALESCE(?, admin_notes)
    WHERE id = ?
  `).run(booking_status || null, admin_notes !== undefined ? String(admin_notes) : null, req.params.id);

  const updated = db
    .prepare(`
      SELECT b.*, v.name AS vehicle_name, v.brand AS vehicle_brand, v.image_url AS vehicle_image
      FROM bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      WHERE b.id = ?
    `)
    .get(req.params.id);
  res.json({ booking: updated });
});

app.post('/api/admin/bookings/:id/payments', requireAdmin, (req, res) => {
  const { amount, payment_method, payment_reference } = req.body || {};
  if (!amount || Number(amount) <= 0 || !payment_method || !payment_reference) {
    return res.status(400).json({ error: 'Valid payment amount, method, and reference are required.' });
  }
  const booking = db.prepare('SELECT id FROM bookings WHERE id = ?').get(req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found.' });
  }

  const paymentId = crypto.randomUUID();
  const recordedAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO payments (id, booking_id, amount, payment_method, payment_reference, verified_by_admin_id, recorded_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    paymentId,
    req.params.id,
    Number(amount),
    String(payment_method).trim(),
    String(payment_reference).trim(),
    req.user.id,
    recordedAt
  );

  res.status(201).json({
    payment: {
      id: paymentId,
      booking_id: req.params.id,
      amount: Number(amount),
      payment_method,
      payment_reference,
      recorded_at: recordedAt,
    },
  });
});

app.get('/api/admin/customers', requireAdmin, (_req, res) => {
  const customers = db
    .prepare(`
      SELECT u.id, u.full_name, u.email, u.phone, u.role, u.created_at,
             COUNT(b.id) AS booking_count
      FROM users u
      LEFT JOIN bookings b ON b.user_id = u.id OR LOWER(b.customer_email) = LOWER(u.email)
      WHERE u.role = 'customer'
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `)
    .all();

  res.json({ customers });
});

app.get('/api/admin/customers/:id/bookings', requireAdmin, (req, res) => {
  const customer = db.prepare('SELECT id, full_name, email, phone, created_at FROM users WHERE id = ?').get(req.params.id);
  if (!customer) {
    return res.status(404).json({ error: 'Customer not found.' });
  }
  const bookings = db
    .prepare(`
      SELECT b.*, v.name AS vehicle_name
      FROM bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      WHERE b.user_id = ? OR LOWER(b.customer_email) = LOWER(?)
      ORDER BY b.created_at DESC
    `)
    .all(customer.id, customer.email);

  res.json({ customer, bookings });
});

app.patch('/api/admin/customers/:id', requireAdmin, (req, res) => {
  const { full_name, phone } = req.body || {};
  if (!full_name || String(full_name).trim().length < 2) {
    return res.status(400).json({ error: 'Full name is required.' });
  }
  const result = db
    .prepare("UPDATE users SET full_name = ?, phone = ? WHERE id = ? AND role = 'customer'")
    .run(String(full_name).trim(), String(phone || '').trim(), req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Customer not found.' });
  }
  const updated = db
    .prepare('SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = ?')
    .get(req.params.id);
  res.json({ customer: updated });
});

app.get('/api/admin/messages', requireAdmin, (_req, res) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  res.json({ messages });
});

app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!['New', 'Reviewed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ updated: true });
});

// Error Handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Code with Adithya API server listening on http://localhost:${PORT}`);
});

