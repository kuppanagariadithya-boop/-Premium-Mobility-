import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Car, Search } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { getOffsetDateISO, getTodayISO } from '../utils/format';

const CATEGORIES = ['All', 'Economy', 'Sedan', 'SUV', 'Luxury', 'Sports', 'Premium'];

export function BookingSearch() {
  const navigate = useNavigate();
  const today = getTodayISO();

  const [pickupLocation, setPickupLocation] = useState(BUSINESS_CONFIG.pickupLocations[0]);
  const [dropoffLocation, setDropoffLocation] = useState(BUSINESS_CONFIG.pickupLocations[0]);
  const [pickupDate, setPickupDate] = useState(today);
  const [returnDate, setReturnDate] = useState(getOffsetDateISO(2));
  const [category, setCategory] = useState('All');
  const [error, setError] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (pickupDate < today) {
      setError('Pickup date cannot be in the past.');
      return;
    }
    if (returnDate <= pickupDate) {
      setError('Return date must be after pickup date.');
      return;
    }
    setError('');
    const params = new URLSearchParams({
      pickupLocation,
      dropoffLocation,
      pickupDate,
      returnDate,
    });
    if (category !== 'All') params.set('category', category);
    navigate(`/fleet?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      aria-label="Quick vehicle availability search"
      className="w-full bg-[#191B20]/95 backdrop-blur-xl border border-white/15 rounded-2xl p-4 sm:p-6 shadow-2xl shadow-black/60"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        {/* Pickup Location */}
        <div className="space-y-1.5">
          <label htmlFor="hero-pickup-loc" className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A1A5AD]">
            <MapPin className="w-3.5 h-3.5 text-[#FF6B35]" />
            Pickup Location
          </label>
          <select
            id="hero-pickup-loc"
            value={pickupLocation}
            onChange={(e) => setPickupLocation(e.target.value)}
            className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white focus:border-[#FF6B35]"
          >
            {BUSINESS_CONFIG.pickupLocations.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>

        {/* Drop-off Location */}
        <div className="space-y-1.5">
          <label htmlFor="hero-dropoff-loc" className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A1A5AD]">
            <MapPin className="w-3.5 h-3.5 text-[#C5C9D0]" />
            Drop-off Location
          </label>
          <select
            id="hero-dropoff-loc"
            value={dropoffLocation}
            onChange={(e) => setDropoffLocation(e.target.value)}
            className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white focus:border-[#FF6B35]"
          >
            {BUSINESS_CONFIG.pickupLocations.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>

        {/* Pickup Date */}
        <div className="space-y-1.5">
          <label htmlFor="hero-pickup-date" className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A1A5AD]">
            <Calendar className="w-3.5 h-3.5 text-[#FF6B35]" />
            Pickup Date
          </label>
          <input
            id="hero-pickup-date"
            type="date"
            min={today}
            value={pickupDate}
            onChange={(e) => {
              const next = e.target.value;
              setPickupDate(next);
              if (returnDate <= next) {
                const d = new Date(`${next}T00:00:00`);
                d.setDate(d.getDate() + 1);
                setReturnDate(d.toISOString().split('T')[0]);
              }
            }}
            className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white [color-scheme:dark]"
          />
        </div>

        {/* Return Date */}
        <div className="space-y-1.5">
          <label htmlFor="hero-return-date" className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A1A5AD]">
            <Calendar className="w-3.5 h-3.5 text-[#C5C9D0]" />
            Return Date
          </label>
          <input
            id="hero-return-date"
            type="date"
            min={pickupDate}
            value={returnDate}
            onChange={(e) => setReturnDate(e.target.value)}
            className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white [color-scheme:dark]"
          />
        </div>

        {/* Vehicle Category */}
        <div className="space-y-1.5">
          <label htmlFor="hero-category" className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A1A5AD]">
            <Car className="w-3.5 h-3.5 text-[#FF6B35]" />
            Vehicle Category
          </label>
          <select
            id="hero-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
            ))}
          </select>
        </div>

        {/* Submit */}
        <button type="submit" className="cwa-btn-primary h-[42px] px-5 text-sm w-full">
          <Search className="w-4 h-4" />
          Find My Car
        </button>
      </div>

      {error && (
        <p className="mt-3 text-xs text-rose-400 font-medium" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

