import { lazy, Suspense, useEffect } from 'react';
import { Link, BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { Home } from './pages/Home';

const Fleet = lazy(() => import('./pages/Fleet').then((m) => ({ default: m.Fleet })));
const VehicleDetails = lazy(() =>
  import('./pages/VehicleDetails').then((m) => ({ default: m.VehicleDetails }))
);
const Booking = lazy(() => import('./pages/Booking').then((m) => ({ default: m.Booking })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const Services = lazy(() => import('./pages/Services').then((m) => ({ default: m.Services })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('./pages/Register').then((m) => ({ default: m.Register })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const PrivacyPolicy = lazy(() =>
  import('./pages/Legal').then((m) => ({ default: m.PrivacyPolicy }))
);
const TermsConditions = lazy(() =>
  import('./pages/Legal').then((m) => ({ default: m.TermsConditions }))
);

const AdminDashboard = lazy(() =>
  import('./admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const ManageVehicles = lazy(() =>
  import('./admin/ManageVehicles').then((m) => ({ default: m.ManageVehicles }))
);
const ManageBookings = lazy(() =>
  import('./admin/ManageBookings').then((m) => ({ default: m.ManageBookings }))
);
const ManageCustomers = lazy(() =>
  import('./admin/ManageCustomers').then((m) => ({ default: m.ManageCustomers }))
);
const ManageMessages = lazy(() =>
  import('./admin/ManageMessages').then((m) => ({ default: m.ManageMessages }))
);

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#A1A5AD]">
      Loading...
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#191B20',
                border: '1px solid rgba(197, 201, 208, 0.2)',
                color: '#FFFFFF',
              },
            }}
          />
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/fleet" element={<Fleet />} />
                <Route path="/vehicles/:id" element={<VehicleDetails />} />
                <Route path="/booking" element={<Booking />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<TermsConditions />} />
                <Route
                  path="*"
                  element={
                    <div className="pt-36 pb-28 text-center cwa-container space-y-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
                        404 Error
                      </p>
                      <h1 className="font-display text-4xl font-bold text-white">Page Not Found</h1>
                      <p className="text-sm text-[#A1A5AD]">
                        The route you requested does not exist. Explore our fleet or return home.
                      </p>
                      <div className="flex justify-center gap-3 pt-2">
                        <Link to="/" className="cwa-btn-primary px-6 py-2.5 text-sm">
                          Return Home
                        </Link>
                        <Link
                          to="/fleet"
                          className="px-6 py-2.5 rounded-lg border border-white/15 text-sm font-semibold text-[#C5C9D0] hover:text-white"
                        >
                          Our Fleet
                        </Link>
                      </div>
                    </div>
                  }
                />
              </Route>

              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="vehicles" element={<ManageVehicles />} />
                <Route path="bookings" element={<ManageBookings />} />
                <Route path="customers" element={<ManageCustomers />} />
                <Route path="messages" element={<ManageMessages />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
