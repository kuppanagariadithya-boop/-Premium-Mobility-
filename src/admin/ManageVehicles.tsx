import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import { vehicleService } from '../services/vehicleService';
import type {
  AvailabilityStatus,
  FuelType,
  TransmissionType,
  Vehicle,
  VehicleCategory,
} from '../types';
import { formatINR } from '../utils/format';

const EMPTY_FORM = {
  name: '',
  brand: '',
  model: '',
  year: 2025,
  category: 'SUV' as VehicleCategory,
  transmission: 'Automatic' as TransmissionType,
  fuel_type: 'Petrol' as FuelType,
  seats: 5,
  ac_available: true,
  luggage_capacity: '3 Suitcases',
  price_per_day: 3500,
  image_url: '/images/creta.jpg',
  description: '',
  rental_conditions:
    'Valid driving licence & government ID required at pickup. Security deposit applies.',
  availability_status: 'Available' as AvailabilityStatus,
};

export function ManageVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadVehicles = () => {
    setLoading(true);
    vehicleService
      .adminList()
      .then((res) => setVehicles(res.vehicles))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (v: Vehicle) => {
    setEditingId(v.id);
    setForm({
      name: v.name,
      brand: v.brand,
      model: v.model,
      year: v.year,
      category: v.category,
      transmission: v.transmission,
      fuel_type: v.fuel_type,
      seats: v.seats,
      ac_available: v.ac_available,
      luggage_capacity: v.luggage_capacity,
      price_per_day: v.price_per_day,
      image_url: v.image_url,
      description: v.description,
      rental_conditions: v.rental_conditions,
      availability_status: v.availability_status,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await vehicleService.adminUploadImage(file);
      setForm((prev) => ({ ...prev, image_url: res.imageUrl }));
      toast.success('Image uploaded successfully.');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await vehicleService.adminUpdate(editingId, { ...form, is_sample_data: false });
        toast.success('Vehicle updated.');
      } else {
        await vehicleService.adminCreate(form);
        toast.success('Vehicle added to fleet.');
      }
      setModalOpen(false);
      loadVehicles();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (v: Vehicle, availability_status: AvailabilityStatus) => {
    try {
      await vehicleService.adminUpdate(v.id, { availability_status });
      toast.success(`${v.name} marked as ${availability_status}`);
      loadVehicles();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleDelete = async (v: Vehicle) => {
    if (!window.confirm(`Delete ${v.name}? This cannot be undone.`)) return;
    try {
      await vehicleService.adminDelete(v.id);
      toast.success('Vehicle deleted.');
      loadVehicles();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Unable to delete vehicle.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
            Fleet Inventory
          </p>
          <h1 className="font-display text-3xl font-bold text-white mt-1">Manage Vehicles</h1>
        </div>
        <button type="button" onClick={openAdd} className="cwa-btn-primary px-5 py-2.5 text-sm">
          <Plus className="w-4 h-4" />
          Add New Vehicle
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#A1A5AD]">Loading vehicles...</p>
      ) : (
        <div className="cwa-card-dark rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#101114] text-xs uppercase tracking-wider text-[#A1A5AD] border-b border-white/10">
                <tr>
                  <th className="py-3.5 px-4">Vehicle</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Specs</th>
                  <th className="py-3.5 px-4">Daily Rate</th>
                  <th className="py-3.5 px-4">Availability</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {vehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={v.image_url}
                          alt={v.name}
                          className="h-12 w-20 rounded-lg object-cover bg-[#101114] shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-white">{v.name}</p>
                          <p className="text-xs text-[#A1A5AD]">
                            {v.brand} • {v.year}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#C5C9D0]">{v.category}</td>
                    <td className="py-3.5 px-4 text-xs text-[#A1A5AD]">
                      {v.transmission} • {v.fuel_type} • {v.seats} Seats
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white">
                      {formatINR(v.price_per_day)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`Availability for ${v.name}`}
                        value={v.availability_status}
                        onChange={(e) =>
                          handleQuickStatus(v, e.target.value as AvailabilityStatus)
                        }
                        className="bg-[#101114] border border-white/15 rounded-md px-2.5 py-1.5 text-xs text-white"
                      >
                        <option value="Available">Available</option>
                        <option value="Limited">Limited</option>
                        <option value="Booked">Booked</option>
                        <option value="Maintenance">Maintenance</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          aria-label={`Edit ${v.name}`}
                          className="p-2 rounded-lg border border-white/10 text-[#C5C9D0] hover:text-white hover:border-white/30"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(v)}
                          aria-label={`Delete ${v.name}`}
                          className="p-2 rounded-lg border border-white/10 text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="max-w-2xl w-full cwa-card-dark rounded-2xl p-6 sm:p-8 space-y-5 my-8"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-xl font-bold text-white">
                {editingId ? 'Edit Vehicle' : 'Add New Vehicle'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#A1A5AD] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Display Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Brand *</label>
                <input
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Trim / Model *</label>
                <input
                  required
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Year *</label>
                <input
                  type="number"
                  required
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as VehicleCategory })}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                >
                  {['Economy', 'Sedan', 'SUV', 'Luxury', 'Sports', 'Premium'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Transmission</label>
                <select
                  value={form.transmission}
                  onChange={(e) =>
                    setForm({ ...form, transmission: e.target.value as TransmissionType })
                  }
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                >
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Fuel Type</label>
                <select
                  value={form.fuel_type}
                  onChange={(e) => setForm({ ...form, fuel_type: e.target.value as FuelType })}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                >
                  {['Petrol', 'Diesel', 'Hybrid', 'Electric'].map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Seats *</label>
                <input
                  type="number"
                  required
                  min={2}
                  max={12}
                  value={form.seats}
                  onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Daily Price (INR) *</label>
                <input
                  type="number"
                  required
                  min={500}
                  value={form.price_per_day}
                  onChange={(e) => setForm({ ...form, price_per_day: Number(e.target.value) })}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Luggage Capacity</label>
                <input
                  value={form.luggage_capacity}
                  onChange={(e) => setForm({ ...form, luggage_capacity: e.target.value })}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            {/* Image URL + Upload */}
            <div className="space-y-2 text-sm">
              <label className="text-xs text-[#A1A5AD]">Vehicle Image URL or File Upload *</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  required
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  className="flex-1 bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-white/15 text-xs font-semibold text-white cursor-pointer hover:border-[#FF6B35]">
                  <Upload className="w-4 h-4 text-[#FF6B35]" />
                  {uploading ? 'Uploading...' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1 text-sm">
              <label className="text-xs text-[#A1A5AD]">Description *</label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-5 py-2.5 rounded-lg border border-white/15 text-sm text-[#C5C9D0]"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="cwa-btn-primary px-6 py-2.5 text-sm">
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Vehicle'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

