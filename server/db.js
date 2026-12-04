import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'cwa_rentals.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    reset_token TEXT,
    reset_expires INTEGER,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS vehicles (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Economy', 'Sedan', 'SUV', 'Luxury', 'Sports', 'Premium')),
    transmission TEXT NOT NULL CHECK (transmission IN ('Automatic', 'Manual')),
    fuel_type TEXT NOT NULL CHECK (fuel_type IN ('Petrol', 'Diesel', 'Hybrid', 'Electric')),
    seats INTEGER NOT NULL,
    ac_available INTEGER NOT NULL DEFAULT 1,
    luggage_capacity TEXT NOT NULL DEFAULT '2 Suitcases',
    price_per_day REAL NOT NULL,
    image_url TEXT NOT NULL,
    gallery_urls TEXT NOT NULL DEFAULT '[]',
    description TEXT NOT NULL,
    rental_conditions TEXT NOT NULL,
    availability_status TEXT NOT NULL DEFAULT 'Available' CHECK (availability_status IN ('Available', 'Limited', 'Maintenance', 'Booked')),
    popularity_score INTEGER NOT NULL DEFAULT 50,
    is_sample_data INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    booking_reference TEXT UNIQUE NOT NULL,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    driving_licence_number TEXT DEFAULT '',
    vehicle_id TEXT NOT NULL REFERENCES vehicles(id) ON DELETE RESTRICT,
    pickup_location TEXT NOT NULL,
    dropoff_location TEXT NOT NULL,
    pickup_date TEXT NOT NULL,
    pickup_time TEXT NOT NULL DEFAULT '10:00',
    return_date TEXT NOT NULL,
    return_time TEXT NOT NULL DEFAULT '10:00',
    total_days INTEGER NOT NULL,
    daily_rate REAL NOT NULL,
    estimated_price REAL NOT NULL,
    booking_status TEXT NOT NULL DEFAULT 'Pending' CHECK (booking_status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected')),
    customer_notes TEXT DEFAULT '',
    admin_notes TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    amount REAL NOT NULL,
    payment_method TEXT NOT NULL,
    payment_reference TEXT NOT NULL,
    verified_by_admin_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    recorded_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Reviewed')),
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_vehicles_category ON vehicles(category);
  CREATE INDEX IF NOT EXISTS idx_vehicles_price ON vehicles(price_per_day);
  CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
  CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(booking_status);
  CREATE INDEX IF NOT EXISTS idx_bookings_ref ON bookings(booking_reference);
`);

