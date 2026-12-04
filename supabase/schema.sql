-- Code with Adithya - Supabase / PostgreSQL Schema with Row Level Security
-- Run this in Supabase SQL Editor when migrating from local SQLite to hosted Supabase.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS PROFILE TABLE (linked to auth.users or standalone)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. VEHICLES TABLE
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 2000 AND year <= 2035),
  category TEXT NOT NULL CHECK (category IN ('Economy', 'Sedan', 'SUV', 'Luxury', 'Sports', 'Premium')),
  transmission TEXT NOT NULL CHECK (transmission IN ('Automatic', 'Manual')),
  fuel_type TEXT NOT NULL CHECK (fuel_type IN ('Petrol', 'Diesel', 'Hybrid', 'Electric')),
  seats INTEGER NOT NULL CHECK (seats >= 2 AND seats <= 12),
  ac_available BOOLEAN NOT NULL DEFAULT TRUE,
  luggage_capacity TEXT NOT NULL DEFAULT '2 Suitcases',
  price_per_day NUMERIC(10, 2) NOT NULL CHECK (price_per_day > 0),
  image_url TEXT NOT NULL,
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT NOT NULL,
  rental_conditions TEXT NOT NULL DEFAULT 'Valid driving licence & government ID required at handover. Security deposit applies.',
  availability_status TEXT NOT NULL DEFAULT 'Available' CHECK (availability_status IN ('Available', 'Limited', 'Maintenance', 'Booked')),
  popularity_score INTEGER NOT NULL DEFAULT 50,
  is_sample_data BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vehicles_category ON public.vehicles (category);
CREATE INDEX IF NOT EXISTS idx_vehicles_price ON public.vehicles (price_per_day);
CREATE INDEX IF NOT EXISTS idx_vehicles_availability ON public.vehicles (availability_status);

-- 3. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  driving_licence_number TEXT DEFAULT '',
  vehicle_id UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE RESTRICT,
  pickup_location TEXT NOT NULL,
  dropoff_location TEXT NOT NULL,
  pickup_date DATE NOT NULL,
  pickup_time TEXT NOT NULL DEFAULT '10:00',
  return_date DATE NOT NULL,
  return_time TEXT NOT NULL DEFAULT '10:00',
  total_days INTEGER NOT NULL CHECK (total_days >= 1),
  daily_rate NUMERIC(10, 2) NOT NULL,
  estimated_price NUMERIC(10, 2) NOT NULL,
  booking_status TEXT NOT NULL DEFAULT 'Pending' CHECK (booking_status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected')),
  customer_notes TEXT DEFAULT '',
  admin_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_return_after_pickup CHECK (return_date > pickup_date)
);

CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings (user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_vehicle_id ON public.bookings (vehicle_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings (booking_status);
CREATE INDEX IF NOT EXISTS idx_bookings_reference ON public.bookings (booking_reference);

-- 4. VERIFIED PAYMENTS TABLE (Revenue is calculated strictly from verified payment records)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL,
  payment_reference TEXT NOT NULL,
  verified_by_admin_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. CONTACT MESSAGES TABLE
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Reviewed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ROW LEVEL SECURITY POLICIES
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Public read access to vehicles
CREATE POLICY "Public can view vehicles" ON public.vehicles
  FOR SELECT USING (true);

-- Admins can manage vehicles
CREATE POLICY "Admins can manage vehicles" ON public.vehicles
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

-- Users can view and update their own profile
CREATE POLICY "Users read own profile" ON public.users
  FOR SELECT USING (auth.uid() = id OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin'));

CREATE POLICY "Users update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Customers can create booking requests (including guest requests via server) and view their own bookings
CREATE POLICY "Customers read own bookings" ON public.bookings
  FOR SELECT USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin'));

CREATE POLICY "Anyone can submit booking request" ON public.bookings
  FOR INSERT WITH CHECK (booking_status = 'Pending');

CREATE POLICY "Admins manage all bookings" ON public.bookings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

-- Payments restricted to admins
CREATE POLICY "Admins manage payments" ON public.payments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

-- Contact messages: anyone can insert, only admins can read/manage
CREATE POLICY "Anyone can send contact message" ON public.contact_messages
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins manage contact messages" ON public.contact_messages
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

