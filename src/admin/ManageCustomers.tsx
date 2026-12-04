import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Eye, Pencil, X } from 'lucide-react';
import { authService } from '../services/authService';
import type { AdminCustomer, Booking } from '../types';
import { formatINR, formatReadableDate } from '../utils/format';

export function ManageCustomers() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomer | null>(null);
  const [customerBookings, setCustomerBookings] = useState<Booking[]>([]);
  const [editingCustomer, setEditingCustomer] = useState<AdminCustomer | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');

  const loadCustomers = () => {
    setLoading(true);
    authService
      .adminCustomers()
      .then((res) => setCustomers(res.customers))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const viewHistory = async (cust: AdminCustomer) => {
    setSelectedCustomer(cust);
    try {
      const res = await authService.adminCustomerBookings(cust.id);
      setCustomerBookings(res.bookings);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Unable to load booking history.');
    }
  };

  const openEdit = (cust: AdminCustomer) => {
    setEditingCustomer(cust);
    setEditName(cust.full_name);
    setEditPhone(cust.phone);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    try {
      await authService.adminUpdateCustomer(editingCustomer.id, {
        full_name: editName,
        phone: editPhone,
      });
      toast.success('Customer record updated.');
      setEditingCustomer(null);
      loadCustomers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
          Accounts Directory
        </p>
        <h1 className="font-display text-3xl font-bold text-white mt-1">Manage Customers</h1>
      </div>

      {loading ? (
        <p className="text-sm text-[#A1A5AD]">Loading customers...</p>
      ) : customers.length === 0 ? (
        <div className="cwa-card-dark rounded-2xl p-10 text-center text-sm text-[#A1A5AD]">
          No registered customers yet.
        </div>
      ) : (
        <div className="cwa-card-dark rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#101114] text-xs uppercase tracking-wider text-[#A1A5AD] border-b border-white/10">
                <tr>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4">Bookings</th>
                  <th className="py-3.5 px-4">Joined</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-white">{c.full_name}</p>
                      <p className="text-xs text-[#A1A5AD]">{c.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[#C5C9D0]">{c.phone || '—'}</td>
                    <td className="py-3.5 px-4 text-white font-semibold">{c.booking_count}</td>
                    <td className="py-3.5 px-4 text-xs text-[#A1A5AD]">
                      {formatReadableDate(c.created_at)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => viewHistory(c)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/15 text-xs text-[#C5C9D0] hover:text-white"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          History
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="p-1.5 rounded-lg border border-white/15 text-[#C5C9D0] hover:text-white"
                          aria-label={`Edit ${c.full_name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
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

      {/* History Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full cwa-card-dark rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-lg font-bold text-white">
                Booking History — {selectedCustomer.full_name}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1 text-[#A1A5AD] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {customerBookings.length === 0 ? (
              <p className="text-sm text-[#A1A5AD] py-4">No bookings linked to this account.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {customerBookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-xl bg-[#101114] border border-white/10 flex justify-between items-center text-sm"
                  >
                    <div>
                      <p className="font-mono text-xs text-[#FF6B35]">{b.booking_reference}</p>
                      <p className="font-semibold text-white">{b.vehicle_name}</p>
                      <p className="text-xs text-[#A1A5AD]">
                        {formatReadableDate(b.pickup_date)} → {formatReadableDate(b.return_date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-white">{formatINR(b.estimated_price)}</p>
                      <p className="text-xs text-[#A1A5AD]">{b.booking_status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={saveEdit}
            className="max-w-md w-full cwa-card-dark rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-lg font-bold text-white">Edit Customer</h2>
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="p-1 text-[#A1A5AD] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Full Name</label>
                <input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Phone</label>
                <input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="px-4 py-2 rounded-lg border border-white/15 text-xs text-[#C5C9D0]"
              >
                Cancel
              </button>
              <button type="submit" className="cwa-btn-primary px-5 py-2 text-xs">
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

