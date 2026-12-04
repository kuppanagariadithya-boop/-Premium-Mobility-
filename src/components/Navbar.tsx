import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User as UserIcon, Shield, LogOut, ChevronRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Our Fleet', to: '/fleet' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navBg =
    !isHome || scrolled || mobileOpen
      ? 'bg-[#101114]/95 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/20'
      : 'bg-gradient-to-b from-[#101114]/80 to-transparent border-b border-transparent';

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${navBg}`}>
      <nav className="cwa-container h-20 flex items-center justify-between gap-4" aria-label="Main Navigation">
        <BrandLogo />

        {/* Desktop Center Navigation */}
        <ul className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-2 text-sm font-medium transition-colors ${
                    isActive ? 'text-white' : 'text-[#A1A5AD] hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#FF6B35] rounded-full" />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider bg-white/10 text-[#C5C9D0] hover:text-white hover:bg-white/15 transition-colors"
                >
                  <Shield className="w-3.5 h-3.5 text-[#FF6B35]" />
                  Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-[#C5C9D0] hover:text-white bg-[#191B20] border border-white/10 hover:border-white/25 transition-colors"
              >
                <UserIcon className="w-4 h-4 text-[#FF6B35]" />
                <span className="max-w-[120px] truncate">{user.full_name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-lg text-[#A1A5AD] hover:text-white hover:bg-white/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-[#C5C9D0] hover:text-white transition-colors"
            >
              Login / Sign Up
            </Link>
          )}

          <Link to="/booking" className="cwa-btn-primary px-5 py-2.5 text-sm">
            Book a Car
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden p-2 rounded-lg text-white bg-[#191B20] border border-white/10 hover:border-[#FF6B35]/50 transition-colors"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#101114] border-t border-white/10 px-5 py-6 space-y-5">
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-[#191B20] text-white border-l-2 border-[#FF6B35]'
                        : 'text-[#A1A5AD] hover:text-white hover:bg-white/5'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#191B20] border border-white/10 text-sm font-medium text-white"
                >
                  <UserIcon className="w-4 h-4 text-[#FF6B35]" />
                  My Account ({user.full_name})
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white/10 text-sm font-semibold text-white"
                  >
                    <Shield className="w-4 h-4 text-[#FF6B35]" />
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2.5 text-sm text-[#A1A5AD] hover:text-white"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center justify-center px-4 py-3 rounded-lg bg-[#191B20] border border-white/10 text-sm font-medium text-white"
              >
                Login / Sign Up
              </Link>
            )}
            <Link to="/booking" className="cwa-btn-primary w-full py-3.5 text-sm">
              Book a Car
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

