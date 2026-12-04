import { apiRequest, setStoredToken } from './api';
import type { AdminCustomer, Booking, User } from '../types';

export const authService = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const res = await apiRequest<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.token);
    return res;
  },

  async register(payload: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<{ token: string; user: User }> {
    const res = await apiRequest<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(res.token);
    return res;
  },

  async me(): Promise<{ user: User }> {
    return apiRequest('/auth/me');
  },

  async updateProfile(payload: { full_name: string; phone: string }): Promise<{ user: User }> {
    return apiRequest('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async forgotPassword(email: string): Promise<{ message: string; dev_reset_token?: string }> {
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, new_password: string): Promise<{ message: string }> {
    return apiRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, new_password }),
    });
  },

  logout(): void {
    setStoredToken(null);
  },

  async adminCustomers(): Promise<{ customers: AdminCustomer[] }> {
    return apiRequest('/admin/customers');
  },

  async adminCustomerBookings(customerId: string): Promise<{ customer: User; bookings: Booking[] }> {
    return apiRequest(`/admin/customers/${encodeURIComponent(customerId)}/bookings`);
  },

  async adminUpdateCustomer(id: string, payload: { full_name: string; phone: string }): Promise<{ customer: User }> {
    return apiRequest(`/admin/customers/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};

