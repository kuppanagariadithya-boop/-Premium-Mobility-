import crypto from 'node:crypto';
import { hashPassword } from './auth.js';

export const SAMPLE_VEHICLES = [
  {
    id: 'veh-swift-2025',
    slug: 'maruti-suzuki-swift',
    name: 'Maruti Suzuki Swift',
    brand: 'Maruti Suzuki',
    model: 'Swift ZXi+ AMT',
    year: 2025,
    category: 'Economy',
    transmission: 'Automatic',
    fuel_type: 'Petrol',
    seats: 5,
    ac_available: 1,
    luggage_capacity: '2 Cabin Bags',
    price_per_day: 1999,
    image_url: '/images/swift.jpg',
    gallery_urls: ['/images/swift.jpg', '/images/about-showroom.jpg'],
    description:
      'Agile urban hatchback engineered for effortless city commutes and coastal weekend getaways. Features responsive automatic shifting, wireless smartphone integration, and balanced fuel efficiency.',
    rental_conditions:
      'Sample demonstration pricing. Valid Indian or International Driving Permit required at pickup. Refundable security deposit and mileage terms are confirmed upon request review.',
    availability_status: 'Available',
    popularity_score: 92,
    is_sample_data: 1,
  },
  {
    id: 'veh-creta-2025',
    slug: 'hyundai-creta',
    name: 'Hyundai Creta',
    brand: 'Hyundai',
    model: 'Creta SX (O) Turbo',
    year: 2025,
    category: 'SUV',
    transmission: 'Automatic',
    fuel_type: 'Petrol',
    seats: 5,
    ac_available: 1,
    luggage_capacity: '3 Medium Suitcases',
    price_per_day: 3499,
    image_url: '/images/creta.jpg',
    gallery_urls: ['/images/creta.jpg', '/images/promo-banner.jpg'],
    description:
      'Refined compact SUV pairing panoramic cabin comfort with confident highway cruising manners. Ideal for business travel, outstation trips, and modern family drives.',
    rental_conditions:
      'Sample demonstration pricing. Valid driving licence and government photo ID required. Outstation permit details confirmed by concierge prior to dispatch.',
    availability_status: 'Available',
    popularity_score: 96,
    is_sample_data: 1,
  },
  {
    id: 'veh-seltos-2025',
    slug: 'kia-seltos',
    name: 'Kia Seltos',
    brand: 'Kia',
    model: 'Seltos GTX+ DCT',
    year: 2025,
    category: 'SUV',
    transmission: 'Automatic',
    fuel_type: 'Diesel',
    seats: 5,
    ac_available: 1,
    luggage_capacity: '3 Suitcases',
    price_per_day: 3699,
    image_url: '/images/seltos.jpg',
    gallery_urls: ['/images/seltos.jpg', '/images/about-showroom.jpg'],
    description:
      'Sharp sculpted styling meets dual-screen cockpit ergonomics and crisp diesel torque. Built for long highway stretches with ventilated seating and adaptive driver assistance.',
    rental_conditions:
      'Sample demonstration pricing. Valid driving licence and refundable deposit required at vehicle handover. Fuel policy: full-to-full.',
    availability_status: 'Available',
    popularity_score: 90,
    is_sample_data: 1,
  },
  {
    id: 'veh-innova-2025',
    slug: 'toyota-innova-crysta',
    name: 'Toyota Innova Crysta',
    brand: 'Toyota',
    model: 'Innova Crysta ZX 7-Seater',
    year: 2025,
    category: 'SUV',
    transmission: 'Manual',
    fuel_type: 'Diesel',
    seats: 7,
    ac_available: 1,
    luggage_capacity: '4 Large Suitcases',
    price_per_day: 4499,
    image_url: '/images/innova-crysta.jpg',
    gallery_urls: ['/images/innova-crysta.jpg', '/images/promo-banner.jpg'],
    description:
      'India’s benchmark executive MPV offering captain-seat rear comfort, generous luggage room, and legendary long-distance reliability for family tours and corporate delegations.',
    rental_conditions:
      'Sample demonstration pricing. Available for self-drive or chauffeur-assisted corporate bookings upon confirmation. Valid licence required for self-drive.',
    availability_status: 'Available',
    popularity_score: 94,
    is_sample_data: 1,
  },
  {
    id: 'veh-xuv700-2025',
    slug: 'mahindra-xuv700',
    name: 'Mahindra XUV700',
    brand: 'Mahindra',
    model: 'XUV700 AX7 Luxury',
    year: 2025,
    category: 'Premium',
    transmission: 'Automatic',
    fuel_type: 'Diesel',
    seats: 7,
    ac_available: 1,
    luggage_capacity: '4 Suitcases',
    price_per_day: 4799,
    image_url: '/images/xuv700.jpg',
    gallery_urls: ['/images/xuv700.jpg', '/images/promo-banner.jpg'],
    description:
      'Commanding three-row flagship SUV featuring skyroof glazing, twin high-definition displays, and effortless highway passing power across hill stations and expressways.',
    rental_conditions:
      'Sample demonstration pricing. Minimum driver age 23 with valid driving licence. Final tariff and deposit verified during booking confirmation.',
    availability_status: 'Available',
    popularity_score: 95,
    is_sample_data: 1,
  },
  {
    id: 'veh-verna-2025',
    slug: 'hyundai-verna',
    name: 'Hyundai Verna',
    brand: 'Hyundai',
    model: 'Verna SX (O) 1.5 Turbo',
    year: 2025,
    category: 'Sedan',
    transmission: 'Automatic',
    fuel_type: 'Petrol',
    seats: 5,
    ac_available: 1,
    luggage_capacity: '3 Suitcases',
    price_per_day: 3199,
    image_url: '/images/verna.jpg',
    gallery_urls: ['/images/verna.jpg', '/images/hero-car.jpg'],
    description:
      'Sleek fastback sedan combining horizon LED light signature, spacious rear legroom, and spirited turbo-petrol performance for refined city and airport transfers.',
    rental_conditions:
      'Sample demonstration pricing. Valid driving licence and photo verification required prior to vehicle release.',
    availability_status: 'Available',
    popularity_score: 86,
    is_sample_data: 1,
  },
  {
    id: 'veh-bmw3-2025',
    slug: 'bmw-3-series',
    name: 'BMW 3 Series',
    brand: 'BMW',
    model: '330Li M Sport',
    year: 2025,
    category: 'Luxury',
    transmission: 'Automatic',
    fuel_type: 'Petrol',
    seats: 5,
    ac_available: 1,
    luggage_capacity: '3 Suitcases',
    price_per_day: 11999,
    image_url: '/images/bmw-3-series.jpg',
    gallery_urls: ['/images/bmw-3-series.jpg', '/images/about-showroom.jpg'],
    description:
      'Long-wheelbase executive sports sedan delivering razor-sharp rear-wheel-drive dynamics, curved widescreen cockpit, and bespoke rear cabin comfort.',
    rental_conditions:
      'Sample demonstration pricing. Minimum age 25, valid licence with 3+ years experience, and enhanced security deposit required for luxury tier.',
    availability_status: 'Available',
    popularity_score: 97,
    is_sample_data: 1,
  },
  {
    id: 'veh-merc-c-2025',
    slug: 'mercedes-benz-c-class',
    name: 'Mercedes-Benz C-Class',
    brand: 'Mercedes-Benz',
    model: 'C 220d AMG Line',
    year: 2025,
    category: 'Luxury',
    transmission: 'Automatic',
    fuel_type: 'Diesel',
    seats: 5,
    ac_available: 1,
    luggage_capacity: '3 Suitcases',
    price_per_day: 12999,
    image_url: '/images/mercedes-c-class.jpg',
    gallery_urls: ['/images/mercedes-c-class.jpg', '/images/about-showroom.jpg'],
    description:
      'Architectural luxury sedan featuring S-Class-inspired ambient cabin lighting, whisper-quiet cruising refinement, and unmistakable three-pointed-star presence.',
    rental_conditions:
      'Sample demonstration pricing. Executive ID verification, valid driving licence, and confirmed security deposit mandatory before dispatch.',
    availability_status: 'Limited',
    popularity_score: 95,
    is_sample_data: 1,
  },
  {
    id: 'veh-audi-a6-2025',
    slug: 'audi-a6',
    name: 'Audi A6',
    brand: 'Audi',
    model: 'A6 45 TFSI Technology',
    year: 2025,
    category: 'Premium',
    transmission: 'Automatic',
    fuel_type: 'Hybrid',
    seats: 5,
    ac_available: 1,
    luggage_capacity: '3 Large Suitcases',
    price_per_day: 14499,
    image_url: '/images/audi-a6.jpg',
    gallery_urls: ['/images/audi-a6.jpg', '/images/about-showroom.jpg'],
    description:
      'Precision-engineered full-size executive saloon with Matrix LED headlamps, dual haptic MMI displays, and serene mild-hybrid highway poise.',
    rental_conditions:
      'Sample demonstration pricing. Subject to fleet availability check and security verification by our concierge team.',
    availability_status: 'Available',
    popularity_score: 89,
    is_sample_data: 1,
  },
  {
    id: 'veh-porsche-911-2025',
    slug: 'porsche-911',
    name: 'Porsche 911',
    brand: 'Porsche',
    model: '911 Carrera PDK',
    year: 2025,
    category: 'Sports',
    transmission: 'Automatic',
    fuel_type: 'Petrol',
    seats: 2,
    ac_available: 1,
    luggage_capacity: '2 Soft Weekend Bags',
    price_per_day: 34999,
    image_url: '/images/porsche-911.jpg',
    gallery_urls: ['/images/porsche-911.jpg', '/images/hero-car.jpg'],
    description:
      'Iconic rear-engine grand tourer crafted for pure driving theatre. Twin-turbo flat-six responsiveness paired with instantaneous PDK shifts and bespoke leather cockpit.',
    rental_conditions:
      'Sample demonstration pricing. Flagship tier requires age 26+, verified driving history, security deposit, and concierge route confirmation.',
    availability_status: 'Limited',
    popularity_score: 99,
    is_sample_data: 1,
  },
];

export function seedDatabase(db) {
  const now = new Date().toISOString();

  // Seed sample vehicles if empty
  const vehicleCount = db.prepare('SELECT COUNT(*) AS count FROM vehicles').get().count;
  if (vehicleCount === 0) {
    const insertVehicle = db.prepare(`
      INSERT INTO vehicles (
        id, slug, name, brand, model, year, category, transmission, fuel_type,
        seats, ac_available, luggage_capacity, price_per_day, image_url, gallery_urls,
        description, rental_conditions, availability_status, popularity_score, is_sample_data, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const v of SAMPLE_VEHICLES) {
      insertVehicle.run(
        v.id,
        v.slug,
        v.name,
        v.brand,
        v.model,
        v.year,
        v.category,
        v.transmission,
        v.fuel_type,
        v.seats,
        v.ac_available,
        v.luggage_capacity,
        v.price_per_day,
        v.image_url,
        JSON.stringify(v.gallery_urls),
        v.description,
        v.rental_conditions,
        v.availability_status,
        v.popularity_score,
        v.is_sample_data,
        now
      );
    }
    console.log(`[Seed] Inserted ${SAMPLE_VEHICLES.length} demonstration vehicles.`);
  }

  // Seed initial admin user if no admin exists
  const adminExists = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
  if (!adminExists) {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@codewithadithya.example').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMeAdmin!2026';
    db.prepare(`
      INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?, 'admin', ?)
    `).run(
      crypto.randomUUID(),
      'Fleet Administrator',
      adminEmail,
      '+91 00000 00000',
      hashPassword(adminPassword),
      now
    );
    console.log(`[Seed] Initialized admin account (${adminEmail}). Update credentials via environment variables for production.`);
  }
}
