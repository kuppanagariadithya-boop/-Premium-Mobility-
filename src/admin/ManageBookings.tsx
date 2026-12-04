import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Search, CreditCard, X } from 'lucide-react';
import { bookingService } from '../services/bookingService';
import type { Booking, BookingStatus } from '../types';
import { formatINR, formatReadableDate } from '../utils/format';

const STATUS_BADGE: Record<BookingStatus, string> = {
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  Confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Completed: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  Cancelled: 'bg-zinc-500/20 text-zinc-300 border-zinc-400/30',
  Rejected: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
};

export function ManageBookings() {
  const [searchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All');
  const [search, setSearch] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // Payment modal
  const [paymentBooking, setPaymentBooking] = useState<Booking | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI / Bank Transfer');
  const [payRef, setPayRef] = useState('');

  const loadBookings = () => {
    setLoading(true);
    bookingService
      .adminList({ status: statusFilter, search })
      .then((res) => setBookings(res.bookings))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(loadBookings, 150);
    return () => clearTimeout(timer);
  }, [statusFilter, search]);

  const updateStatus = async (bk: Booking, booking_status: BookingStatus) => {
    try {
      await bookingService.adminUpdateStatus(bk.id, { booking_status });
      toast.success(`Booking ${bk.booking_reference} set to ${booking_status}`);
      loadBookings();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentBooking) return;
    try {
      await bookingService.adminRecordPayment(paymentBooking.id, {
        amount: Number(payAmount),
        payment_method: payMethod,
        payment_reference: payRef,
      });
      toast.success('Verified payment recorded.');
      setPaymentBooking(null);
      setPayAmount('');
      setPayRef('');
      loadBookings();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to record payment.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
          Reservations Queue
        </p>
        <h1 className="font-display text-3xl font-bold text-white mt-1">Manage Bookings</h1>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#A1A5AD] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by reference, customer, email, or vehicle..."
            className="w-full bg-[#191B20] border border-white/15 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#191B20] border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white"
        >
          {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'].map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-[#A1A5AD]">Loading booking requests...</p>
      ) : bookings.length === 0 ? (
        <div className="cwa-card-dark rounded-2xl p-10 text-center text-sm text-[#A1A5AD]">
          No booking requests found for the current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((bk) => (
            <div key={bk.id} className="cwa-card-dark rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#FF6B35]">
                      {bk.booking_reference}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded text-[11px] font-semibold border ${
                        STATUS_BADGE[bk.booking_status]
                      }`}
                    >
                      {bk.booking_status}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-white">
                    {bk.vehicle_name} — {bk.customer_name}
                  </h2>
                  <p className="text-xs text-[#A1A5AD]">
                    {bk.customer_email} • {bk.customer_phone}
                    {bk.driving_licence_number ? ` • DL: ${bk.driving_licence_number}` : ''}
                  </p>
                </div>

                <div className="text-left lg:text-right">
                  <p className="font-display text-xl font-bold text-white">
                    {formatINR(bk.estimated_price)}
                  </p>
                  <p className="text-xs text-[#A1A5AD]">
                    {bk.total_days} days • Verified Paid:{' '}
                    <span className="text-emerald-300 font-semibold">
                      {formatINR(bk.verified_paid_amount || 0)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#C5C9D0] bg-[#101114] rounded-xl p-3.5 border border-white/10">
                <div>
                  <span className="text-[#A1A5AD] uppercase">Pickup:</span> {bk.pickup_location} (
                  {formatReadableDate(bk.pickup_date)} {bk.pickup_time})
                </div>
                <div>
                  <span className="text-[#A1A5AD] uppercase">Drop-off:</span> {bk.dropoff_location} (
                  {formatReadableDate(bk.return_date)} {bk.return_time})
                </div>
                {bk.customer_notes && (
                  <div className="sm:col-span-2 text-[#A1A5AD]">
                    Notes: <span className="text-[#C5C9D0]">{bk.customer_notes}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-2">
                  {(['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'] as BookingStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={bk.booking_status === st}
                        onClick={() => updateStatus(bk, st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          bk.booking_status === st
                            ? 'bg-[#FF6B35] text-white'
                            : 'bg-[#101114] border border-white/15 text-[#C5C9D0] hover:text-white'
                        }`}
                      >
                        {st === 'Confirmed' ? 'Approve / Confirm' : st}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentBooking(bk);
                    setPayAmount(String(bk.estimated_price));
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  Record Verified Payment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Payment Recording Modal */}
      {paymentBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleRecordPayment}
            className="max-w-md w-full cwa-card-dark rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-lg font-bold text-white">
                Record Verified Payment
              </h2>
              <button
                type="button"
                onClick={() => setPaymentBooking(null)}
                className="p-1 text-[#A1A5AD] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#A1A5AD]">
              Booking: <strong className="text-white">{paymentBooking.booking_reference}</strong>
            </p>
            <div className="space-y-3 text-sm">
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Verified Amount (INR) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Payment Method *</label>
                <input
                  required
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#A1A5AD]">Transaction / Receipt Reference *</label>
                <input
                  required
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="UTR / Gateway ID / Receipt #"
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaymentBooking(null)}
                className="px-4 py-2 rounded-lg border border-white/15 text-xs text-[#C5C9D0]"
              >
                Cancel
              </button>
              <button type="submit" className="cwa-btn-primary px-5 py-2 text-xs">
                Save Payment Record
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

