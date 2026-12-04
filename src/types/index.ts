export type VehicleCategory =
  | 'Economy'
  | 'Sedan'
  | 'SUV'
  | 'Luxury'
  | 'Sports'
  | 'Premium';

export type TransmissionType = 'Automatic' | 'Manual';
export type FuelType = 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
export type AvailabilityStatus = 'Available' | 'Limited' | 'Maintenance' | 'Booked';
export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Rejected';

export interface Vehicle {
  id: string;
  slug: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  category: VehicleCategory;
  transmission: TransmissionType;
  fuel_type: FuelType;
  seats: number;
  ac_available: boolean;
  luggage_capacity: string;
  price_per_day: number;
  image_url: string;
  gallery_urls: string[];
  description: string;
  rental_conditions: string;
  availability_status: AvailabilityStatus;
  popularity_score: number;
  is_sample_data: boolean;
  created_at: string;
}

export interface User {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  created_at: string;
}

export interface Booking {
  id: string;
  booking_reference: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  driving_licence_number?: string;
  vehicle_id: string;
  vehicle_name?: string;
  vehicle_brand?: string;
  vehicle_image?: string;
  vehicle_category?: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  return_date: string;
  return_time: string;
  total_days: number;
  daily_rate: number;
  estimated_price: number;
  booking_status: BookingStatus;
  customer_notes?: string;
  admin_notes?: string;
  verified_paid_amount?: number;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'Reviewed';
  created_at: string;
}

export interface AdminOverview {
  totalVehicles: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedRentals: number;
  cancelledBookings: number;
  verifiedPaymentCount: number;
  verifiedRevenue: number | null;
  totalCustomers: number;
  unreadMessages: number;
}

export interface AdminCustomer extends User {
  booking_count: number;
}

