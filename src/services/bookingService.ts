import { apiRequest } from './api';
import type { AdminOverview, Booking, ContactMessage } from '../types';

export interface CreateBookingPayload {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  driving_licence_number?: string;
  vehicle_id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  return_date: string;
  return_time: string;
  customer_notes?: string;
}

export const bookingService = {
  async create(payload: CreateBookingPayload): Promise<{ booking: Booking; message: string }> {
    return apiRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async myBookings(): Promise<{ bookings: Booking[] }> {
    return apiRequest('/my/bookings');
  },

  async trackByReference(reference: string): Promise<{ booking: Booking }> {
    return apiRequest(`/bookings/track/${encodeURIComponent(reference)}`);
  },

  async submitContact(payload: {
    full_name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }): Promise<{ id: string; message: string }> {
    return apiRequest('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async adminOverview(): Promise<AdminOverview> {
    return apiRequest('/admin/overview');
  },

  async adminList(filters: { status?: string; search?: string } = {}): Promise<{ bookings: Booking[] }> {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'All') params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    const qs = params.toString();
    return apiRequest(`/admin/bookings${qs ? `?${qs}` : ''}`);
  },

  async adminUpdateStatus(
    id: string,
    payload: { booking_status?: string; admin_notes?: string }
  ): Promise<{ booking: Booking }> {
    return apiRequest(`/admin/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async adminRecordPayment(
    bookingId: string,
    payload: { amount: number; payment_method: string; payment_reference: string }
  ) {
    return apiRequest(`/admin/bookings/${encodeURIComponent(bookingId)}/payments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async adminMessages(): Promise<{ messages: ContactMessage[] }> {
    return apiRequest('/admin/messages');
  },

  async adminUpdateMessageStatus(id: string, status: 'New' | 'Reviewed') {
    return apiRequest(`/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

