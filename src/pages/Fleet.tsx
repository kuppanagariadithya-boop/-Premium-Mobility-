import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Info } from 'lucide-react';
import { vehicleService } from '../services/vehicleService';
import type { Vehicle } from '../types';
import { VehicleGrid } from '../components/VehicleGrid';
import { formatINR } from '../utils/format';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const CATEGORIES = ['All', 'Economy', 'Sedan', 'SUV', 'Luxury', 'Sports', 'Premium'];
const FUELS = ['All', 'Petrol', 'Diesel', 'Hybrid', 'Electric'];
const TRANSMISSIONS = ['All', 'Automatic', 'Manual'];
const SEATS_OPTIONS = [
  { label: 'Any Seats', value: 'All' },
  { label: '2+ Seats', value: '2' },
  { label: '5+ Seats', value: '5' },
  { label: '7+ Seats', value: '7' },
];

export function Fleet() {
  useDocumentMeta({
    title: 'Our Fleet | Code with Adithya',
    description:
      'Explore our collection of Economy, Sedan, SUV, Luxury, Sports, and Premium rental cars. Filter by fuel, transmission, seating, and daily tariff.',
    canonicalPath: '/fleet',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [fuel, setFuel] = useState(searchParams.get('fuel') || 'All');
  const [transmission, setTransmission] = useState(searchParams.get('transmission') || 'All');
  const [seats, setSeats] = useState(searchParams.get('seats') || 'All');
  const [maxPrice, setMaxPrice] = useState<number>(
    Number(searchParams.get('maxPrice')) || 40000
  );
  const [sort, setSort] = useState<'popularity' | 'price_asc' | 'price_desc'>('popularity');
  const [visibleCount, setVisibleCount] = useState(6);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(() => {
      vehicleService
        .list({
          search,
          category,
          fuel,
          transmission,
          seats,
          maxPrice: maxPrice < 40000 ? String(maxPrice) : undefined,
          sort,
          limit: 50,
        })
        .then((res) => {
          if (active) {
            setVehicles(res.vehicles);
            setError('');
          }
        })
        .catch((err) => {
          if (active) setError(err.message || 'Failed to fetch fleet.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, fuel, transmission, seats, maxPrice, sort]);

  const clearAllFilters = () => {
    setSearch('');
    setCategory('All');
    setFuel('All');
    setTransmission('All');
    setSeats('All');
    setMaxPrice(40000);
    setSort('popularity');
    setVisibleCount(6);
    setSearchParams({});
  };

  const displayedVehicles = vehicles.slice(0, visibleCount);
  const hasMore = vehicles.length > visibleCount;

  return (
    <div className="pt-28 pb-24 bg-[#101114] min-h-screen">
      <div className="cwa-container space-y-10">
        {/* Page Heading */}
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
            Code with Adithya Fleet
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">
            Explore Our Collection
          </h1>
          <p className="text-[#A1A5AD] text-base sm:text-lg">
            Find the perfect vehicle for every destination and occasion.
          </p>
        </div>

        {/* Demo Inventory Disclosure */}
        <div className="flex items-start sm:items-center gap-3 px-4 py-3 rounded-xl bg-[#191B20] border border-white/10 text-xs text-[#A1A5AD]">
          <Info className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Sample demonstration vehicles and Indian daily tariffs are shown for evaluation.
            Administrators can customize all vehicles and rates from the Admin Dashboard.
          </span>
        </div>

        {/* Filters Panel */}
        <div className="cwa-card-dark rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row gap-4 justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#A1A5AD] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by vehicle name, brand, or model..."
                aria-label="Search vehicles"
                className="w-full bg-[#101114] border border-white/15 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A1A5AD]/60 focus:border-[#FF6B35]"
              />
            </div>

            {/* Sort + Clear */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#FF6B35]" />
                <select
                  aria-label="Sort vehicles"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                  className="bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white"
                >
                  <option value="popularity">Sort: Popularity</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>

              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-white/15 text-xs font-semibold text-[#C5C9D0] hover:text-white hover:border-white/35 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear All Filters
              </button>
            </div>
          </div>

          {/* Filter Dropdowns & Price Range */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-white/10">
            <div className="space-y-1.5">
              <label htmlFor="flt-cat" className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A5AD]">
                Category
              </label>
              <select
                id="flt-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="flt-fuel" className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A5AD]">
                Fuel Type
              </label>
              <select
                id="flt-fuel"
                value={fuel}
                onChange={(e) => setFuel(e.target.value)}
                className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              >
                {FUELS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="flt-trans" className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A5AD]">
                Transmission
              </label>
              <select
                id="flt-trans"
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              >
                {TRANSMISSIONS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="flt-seats" className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A5AD]">
                Seating Capacity
              </label>
              <select
                id="flt-seats"
                value={seats}
                onChange={(e) => setSeats(e.target.value)}
                className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              >
                {SEATS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#A1A5AD]">
                <label htmlFor="flt-price">Max Daily Price</label>
                <span className="text-white">{maxPrice >= 40000 ? 'Any' : formatINR(maxPrice)}</span>
              </div>
              <input
                id="flt-price"
                type="range"
                min={2000}
                max={40000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#FF6B35] cursor-pointer mt-2"
              />
            </div>
          </div>
        </div>

        {/* Result Summary */}
        <div className="flex items-center justify-between text-sm text-[#A1A5AD]">
          <span>
            Showing <strong className="text-white">{displayedVehicles.length}</strong> of{' '}
            <strong className="text-white">{vehicles.length}</strong> vehicles
          </span>
        </div>

        {error ? (
          <div className="p-6 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-200">
            {error}
          </div>
        ) : (
          <VehicleGrid vehicles={displayedVehicles} loading={loading} />
        )}

        {/* Load More Pagination */}
        {hasMore && !loading && (
          <div className="flex justify-center pt-4">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 6)}
              className="px-8 py-3.5 rounded-lg border border-white/20 text-sm font-semibold text-white hover:border-[#FF6B35] hover:bg-white/5 transition-colors"
            >
              Load More Vehicles ({vehicles.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

