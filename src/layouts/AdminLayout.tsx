import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  CalendarCheck,
  Users,
  MessageSquare,
  ArrowLeft,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Manage Vehicles', to: '/admin/vehicles', icon: Car },
  { label: 'Manage Bookings', to: '/admin/bookings', icon: CalendarCheck },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Contact Inquiries', to: '/admin/messages', icon: MessageSquare },
];

export function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#101114] flex items-center justify-center text-[#A1A5AD]">
        Verifying administrator session...
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#101114] text-white flex items-center justify-center px-6">
        <div className="max-w-md w-full cwa-card-dark rounded-2xl p-8 text-center space-y-5">
          <div className="mx-auto h-12 w-12 rounded-xl bg-[#FF6B35]/15 flex items-center justify-center text-[#FF6B35]">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold">Administrator Access Required</h1>
          <p className="text-sm text-[#A1A5AD]">
            {user
              ? 'Your current account does not have administrator privileges. All admin endpoints are strictly protected on the server.'
              : 'Please sign in with an authorized administrator account to access fleet and booking management.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link to="/login" className="cwa-btn-primary flex-1 py-2.5 text-sm">
              Sign In as Admin
            </Link>
            <Link
              to="/"
              className="flex-1 py-2.5 rounded-lg border border-white/15 text-sm font-medium text-[#C5C9D0] hover:text-white"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#101114] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-68 bg-[#191B20] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between">
        <div>
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <BrandLogo to="/admin" />
          </div>
          <div className="px-4 py-5 space-y-1">
            {ADMIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FF6B35] text-white'
                      : 'text-[#A1A5AD] hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-3 py-2 text-xs text-[#A1A5AD]">
            Signed in as <span className="text-white font-medium block truncate">{user.email}</span>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-[#C5C9D0] hover:text-white hover:bg-white/5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Public Site
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-[#A1A5AD] hover:text-white hover:bg-white/5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}

