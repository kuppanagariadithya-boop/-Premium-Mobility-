import { apiRequest } from './api';
import type { Vehicle } from '../types';

export interface VehicleQuery {
  search?: string;
  category?: string;
  fuel?: string;
  transmission?: string;
  seats?: string;
  maxPrice?: string;
  sort?: 'popularity' | 'price_asc' | 'price_desc';
  page?: number;
  limit?: number;
}

export const vehicleService = {
  async list(query: VehicleQuery = {}): Promise<{ vehicles: Vehicle[]; total: number }> {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'All') {
        params.set(k, String(v));
      }
    });
    const qs = params.toString();
    return apiRequest(`/vehicles${qs ? `?${qs}` : ''}`);
  },

  async getByIdOrSlug(idOrSlug: string): Promise<{ vehicle: Vehicle; related: Vehicle[] }> {
    return apiRequest(`/vehicles/${encodeURIComponent(idOrSlug)}`);
  },

  async adminList(): Promise<{ vehicles: Vehicle[] }> {
    return apiRequest('/admin/vehicles');
  },

  async adminCreate(payload: Partial<Vehicle>): Promise<{ vehicle: Vehicle }> {
    return apiRequest('/admin/vehicles', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async adminUpdate(id: string, payload: Partial<Vehicle>): Promise<{ vehicle: Vehicle }> {
    return apiRequest(`/admin/vehicles/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async adminDelete(id: string): Promise<{ deleted: boolean }> {
    return apiRequest(`/admin/vehicles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async adminUploadImage(file: File): Promise<{ imageUrl: string }> {
    const form = new FormData();
    form.append('image', file);
    return apiRequest('/admin/upload', {
      method: 'POST',
      body: form,
    });
  },
};

