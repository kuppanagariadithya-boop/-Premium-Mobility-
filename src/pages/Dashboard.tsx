import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { User as UserIcon, CalendarCheck, Search, Save, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { bookingService } from '../services/bookingService';
import type { Booking } from '../types';
import { formatINR, formatReadableDate } from '../utils/format';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const STATUS_STYLE: Record<string, string> = {
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  Confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Completed: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  Cancelled: 'bg-zinc-500/20 text-zinc-300 border-zinc-400/30',
  Rejected: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
};

export function Dashboard() {
  useDocumentMeta({
    title: 'My Account | Code with Adithya',
    description: 'Manage your customer profile and track rental booking requests.',
    canonicalPath: '/dashboard',
  });

  const { user, loading: authLoading, refreshUser } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Reference tracker
  const [refInput, setRefInput] = useState('');
  const [tracked, setTracked] = useState<Booking | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
      setPhone(user.phone);
      bookingService
        .myBookings()
        .then((res) => setBookings(res.bookings))
        .catch(() => toast.error('Unable to load booking history.'))
        .finally(() => setLoadingBookings(false));
    } else if (!authLoading) {
      setLoadingBookings(false);
    }
  }, [user, authLoading]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authService.updateProfile({ full_name: fullName, phone });
      await refreshUser();
      toast.success('Profile updated.');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTrackRef = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refInput.trim()) return;
    try {
      const res = await bookingService.trackByReference(refInput.trim());
      setTracked(res.booking);
    } catch (err: unknown) {
      setTracked(null);
      toast.error(err instanceof Error ? err.message : 'Reference not found.');
    }
  };

  if (authLoading) {
    return (
      <div className="pt-32 pb-24 bg-[#101114] min-h-screen flex items-center justify-center text-[#A1A5AD]">
        Loading account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-32 pb-24 bg-[#101114] min-h-screen">
        <div className="cwa-container max-w-xl space-y-8">
          <div className="cwa-card-dark rounded-2xl p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold text-white">Customer Dashboard</h1>
            <p className="text-sm text-[#A1A5AD]">
              Sign in to view your full profile and booking history, or track a guest booking
              reference below.
            </p>
            <Link to="/login" className="cwa-btn-primary px-6 py-2.5 text-sm">
              Sign In
            </Link>
          </div>

          <form onSubmit={handleTrackRef} className="cwa-card-dark rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Track Guest Booking Reference
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                placeholder="e.g. CWA-20261201-4821"
                className="flex-1 bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
              />
              <button type="submit" className="cwa-btn-primary px-5 text-sm">
                <Search className="w-4 h-4" />
                Track
              </button>
            </div>
            {tracked && (
              <div className="p-4 rounded-xl bg-[#101114] border border-white/10 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-semibold text-white">{tracked.vehicle_name}</span>
                  <span className={`px-2 py-0.5 rounded text-xs border ${STATUS_STYLE[tracked.booking_status]}`}>
                    {tracked.booking_status}
                  </span>
                </div>
                <p className="text-xs text-[#A1A5AD]">
                  {formatReadableDate(tracked.pickup_date)} → {formatReadableDate(tracked.return_date)} ({tracked.total_days} days) • {formatINR(tracked.estimated_price)}
                </p>
              </div>
            )}
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24 bg-[#101114] min-h-screen">
      <div className="cwa-container space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              Customer Portal
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
              Welcome, {user.full_name}
            </h1>
          </div>
          <Link to="/booking" className="cwa-btn-primary px-5 py-2.5 text-sm self-start">
            New Booking Request
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Profile Card */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-4 cwa-card-dark rounded-2xl p-6 space-y-5"
          >
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-[#FF6B35]" />
              Customer Profile
            </h2>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-wider text-[#A1A5AD]">Email</label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full bg-[#101114]/60 border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-[#A1A5AD]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="pf-name" className="text-xs uppercase tracking-wider text-[#A1A5AD]">
                  Full Name
                </label>
                <input
                  id="pf-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="pf-phone" className="text-xs uppercase tracking-wider text-[#A1A5AD]">
                  Phone Number
                </label>
                <input
                  id="pf-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="cwa-btn-primary w-full py-2.5 text-sm"
              >
                <Save className="w-4 h-4" />
                {savingProfile ? 'Saving...' : 'Update Profile'}
              </button>
            </div>
          </form>

          {/* Booking History */}
          <div className="lg:col-span-8 space-y-5">
            <div className="cwa-card-dark rounded-2xl p-6 space-y-5">
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-[#FF6B35]" />
                Your Booking Requests ({bookings.length})
              </h2>

              {loadingBookings ? (
                <p className="text-sm text-[#A1A5AD]">Loading bookings...</p>
              ) : bookings.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-sm text-[#A1A5AD]">
                    You haven&apos;t submitted any booking requests yet.
                  </p>
                  <Link to="/fleet" className="cwa-btn-primary px-5 py-2.5 text-xs">
                    Explore Our Fleet
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((bk) => (
                    <div
                      key={bk.id}
                      className="rounded-xl bg-[#101114] border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-xs text-[#FF6B35] font-semibold">
                            {bk.booking_reference}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                              STATUS_STYLE[bk.booking_status] || STATUS_STYLE.Pending
                            }`}
                          >
                            {bk.booking_status}
                          </span>
                        </div>
                        <p className="font-display text-lg font-bold text-white">
                          {bk.vehicle_name}
                        </p>
                        <p className="text-xs text-[#A1A5AD]">
                          {bk.pickup_location} • {formatReadableDate(bk.pickup_date)} →{' '}
                          {formatReadableDate(bk.return_date)} ({bk.total_days} days)
                        </p>
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <p className="font-display text-lg font-bold text-white">
                          {formatINR(bk.estimated_price)}
                        </p>
                        <p className="text-[11px] text-[#A1A5AD]">Estimated Total</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

