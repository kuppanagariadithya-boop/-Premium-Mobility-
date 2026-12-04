import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  CalendarCheck,
  Clock,
  CheckCircle2,
  Flag,
  XCircle,
  IndianRupee,
  Users,
  MessageSquare,
  Info,
} from 'lucide-react';
import { bookingService } from '../services/bookingService';
import type { AdminOverview } from '../types';
import { formatINR } from '../utils/format';

export function AdminDashboard() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingService
      .adminOverview()
      .then(setOverview)
      .catch((err) => setError(err.message || 'Failed to load admin overview.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-[#A1A5AD]">Loading operational overview...</p>;
  }

  if (error || !overview) {
    return (
      <div className="p-6 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-200">
        {error || 'Unable to load dashboard metrics.'}
      </div>
    );
  }

  const statCards = [
    { label: 'Total Vehicles', value: overview.totalVehicles, icon: Car, to: '/admin/vehicles' },
    { label: 'Total Booking Requests', value: overview.totalBookings, icon: CalendarCheck, to: '/admin/bookings' },
    { label: 'Pending Bookings', value: overview.pendingBookings, icon: Clock, to: '/admin/bookings?status=Pending' },
    { label: 'Confirmed Bookings', value: overview.confirmedBookings, icon: CheckCircle2, to: '/admin/bookings?status=Confirmed' },
    { label: 'Completed Rentals', value: overview.completedRentals, icon: Flag, to: '/admin/bookings?status=Completed' },
    { label: 'Cancelled / Rejected', value: overview.cancelledBookings, icon: XCircle, to: '/admin/bookings?status=Cancelled' },
    { label: 'Registered Customers', value: overview.totalCustomers, icon: Users, to: '/admin/customers' },
    { label: 'Unread Contact Inquiries', value: overview.unreadMessages, icon: MessageSquare, to: '/admin/messages' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
            Operations Console
          </p>
          <h1 className="font-display text-3xl font-bold text-white mt-1">
            Admin Overview
          </h1>
        </div>
      </div>

      {/* Verified Revenue Panel */}
      <div className="cwa-card-dark rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4 border-l-[#FF6B35]">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD] flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-[#FF6B35]" />
            Verified Payment Revenue
          </p>
          {overview.verifiedRevenue !== null ? (
            <p className="font-display text-3xl font-bold text-white">
              {formatINR(overview.verifiedRevenue)}
              <span className="text-xs font-normal text-[#A1A5AD] ml-2">
                across {overview.verifiedPaymentCount} verified payment(s)
              </span>
            </p>
          ) : (
            <p className="font-display text-xl font-bold text-[#C5C9D0]">
              No verified payment records yet
            </p>
          )}
        </div>
        <div className="flex items-start gap-2 text-xs text-[#A1A5AD] max-w-sm">
          <Info className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
          <span>
            Revenue reflects only actual recorded payments logged under Manage Bookings—never
            unverified booking estimates.
          </span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="cwa-card-dark rounded-xl p-6 space-y-3 hover:border-[#FF6B35]/50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#A1A5AD]">{card.label}</span>
              <card.icon className="w-4 h-4 text-[#FF6B35]" />
            </div>
            <p className="font-display text-3xl font-bold text-white">{card.value}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

