import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  Fuel,
  Settings2,
  Snowflake,
  Briefcase,
  Tag,
  ShieldAlert,
  ArrowRight,
  Info,
} from 'lucide-react';
import { vehicleService } from '../services/vehicleService';
import type { Vehicle } from '../types';
import { BUSINESS_CONFIG } from '../config/business';
import { calculateRentalDays, formatINR, getOffsetDateISO, getTodayISO } from '../utils/format';
import { VehicleGrid } from '../components/VehicleGrid';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function VehicleDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [related, setRelated] = useState<Vehicle[]>([]);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Calculator state
  const today = getTodayISO();
  const [pickupLocation, setPickupLocation] = useState(BUSINESS_CONFIG.pickupLocations[0]);
  const [pickupDate, setPickupDate] = useState(today);
  const [pickupTime, setPickupTime] = useState('10:00');
  const [returnDate, setReturnDate] = useState(getOffsetDateISO(2));
  const [returnTime, setReturnTime] = useState('10:00');

  useDocumentMeta({
    title: vehicle
      ? `${vehicle.name} (${vehicle.year}) | Code with Adithya`
      : 'Vehicle Details | Code with Adithya',
    description: vehicle?.description || 'Explore detailed specifications and estimated rental pricing.',
    canonicalPath: `/vehicles/${id || ''}`,
  });

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    vehicleService
      .getByIdOrSlug(id)
      .then((res) => {
        if (active) {
          setVehicle(res.vehicle);
          setRelated(res.related);
          setActiveImage(res.vehicle.gallery_urls[0] || res.vehicle.image_url);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load vehicle.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="pt-28 pb-24 bg-[#101114] min-h-screen">
        <div className="cwa-container animate-pulse space-y-8">
          <div className="h-8 w-44 bg-white/10 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 aspect-[16/10] bg-white/5 rounded-2xl" />
            <div className="h-96 bg-white/5 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="pt-32 pb-24 bg-[#101114] min-h-screen">
        <div className="cwa-container max-w-xl text-center space-y-5">
          <h1 className="font-display text-3xl font-bold text-white">Vehicle Not Found</h1>
          <p className="text-[#A1A5AD]">{error || 'The requested vehicle could not be found.'}</p>
          <Link to="/fleet" className="cwa-btn-primary px-6 py-3 text-sm">
            Return to Fleet
          </Link>
        </div>
      </div>
    );
  }

  const rentalDays = calculateRentalDays(pickupDate, returnDate);
  const validDates = pickupDate >= today && rentalDays >= 1;
  const baseEstimate = validDates ? vehicle.price_per_day * rentalDays : 0;
  const unavailable = vehicle.availability_status === 'Maintenance';

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validDates || unavailable) return;
    const params = new URLSearchParams({
      vehicle: vehicle.slug,
      pickupLocation,
      pickupDate,
      pickupTime,
      returnDate,
      returnTime,
    });
    navigate(`/booking?${params.toString()}`);
  };

  return (
    <div className="pt-28 pb-24 bg-[#101114] min-h-screen">
      <div className="cwa-container space-y-14">
        <Link
          to="/fleet"
          className="inline-flex items-center gap-2 text-sm text-[#A1A5AD] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Fleet
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Gallery + Details */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#191B20] border border-white/10">
                <img
                  src={activeImage || vehicle.image_url}
                  alt={`${vehicle.brand} ${vehicle.name}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-md text-xs font-semibold uppercase tracking-wider bg-[#101114]/85 text-white border border-white/15">
                    {vehicle.category}
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-semibold bg-[#FF6B35] text-white">
                    {vehicle.availability_status}
                  </span>
                </div>
              </div>

              {vehicle.gallery_urls.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {vehicle.gallery_urls.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      aria-label={`View gallery photo ${idx + 1}`}
                      className={`relative h-20 w-32 shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                        activeImage === imgUrl
                          ? 'border-[#FF6B35]'
                          : 'border-white/10 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Description */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
                    {vehicle.brand} • {vehicle.year}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
                    {vehicle.name}
                  </h1>
                  <p className="text-sm text-[#A1A5AD]">{vehicle.model}</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-display text-3xl font-bold text-white">
                    {formatINR(vehicle.price_per_day)}
                  </p>
                  <p className="text-xs text-[#A1A5AD]">estimated daily rate</p>
                </div>
              </div>

              <p className="text-[#C5C9D0] leading-relaxed text-base">{vehicle.description}</p>
            </div>

            {/* Specifications Grid */}
            <div className="cwa-card-dark rounded-2xl p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-white">
                Vehicle Specifications
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 text-sm">
                <div className="space-y-1">
                  <span className="flex items-center gap-1.5 text-xs text-[#A1A5AD]">
                    <Users className="w-3.5 h-3.5 text-[#FF6B35]" /> Seating Capacity
                  </span>
                  <p className="font-semibold text-white">{vehicle.seats} Passengers</p>
                </div>
                <div className="space-y-1">
                  <span className="flex items-center gap-1.5 text-xs text-[#A1A5AD]">
                    <Settings2 className="w-3.5 h-3.5 text-[#FF6B35]" /> Transmission
                  </span>
                  <p className="font-semibold text-white">{vehicle.transmission}</p>
                </div>
                <div className="space-y-1">
                  <span className="flex items-center gap-1.5 text-xs text-[#A1A5AD]">
                    <Fuel className="w-3.5 h-3.5 text-[#FF6B35]" /> Fuel Type
                  </span>
                  <p className="font-semibold text-white">{vehicle.fuel_type}</p>
                </div>
                <div className="space-y-1">
                  <span className="flex items-center gap-1.5 text-xs text-[#A1A5AD]">
                    <Snowflake className="w-3.5 h-3.5 text-[#FF6B35]" /> Air Conditioning
                  </span>
                  <p className="font-semibold text-white">
                    {vehicle.ac_available ? 'Included (Climate Control)' : 'Standard'}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="flex items-center gap-1.5 text-xs text-[#A1A5AD]">
                    <Briefcase className="w-3.5 h-3.5 text-[#FF6B35]" /> Luggage Capacity
                  </span>
                  <p className="font-semibold text-white">{vehicle.luggage_capacity}</p>
                </div>
                <div className="space-y-1">
                  <span className="flex items-center gap-1.5 text-xs text-[#A1A5AD]">
                    <Tag className="w-3.5 h-3.5 text-[#FF6B35]" /> Category
                  </span>
                  <p className="font-semibold text-white">{vehicle.category}</p>
                </div>
              </div>
            </div>

            {/* Rental Conditions */}
            <div className="cwa-card-dark rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#FF6B35]" />
                Rental Conditions &amp; Availability Notes
              </h2>
              <p className="text-sm text-[#A1A5AD] leading-relaxed">{vehicle.rental_conditions}</p>
            </div>
          </div>

          {/* Right Column: Sticky Booking Calculator Panel */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28">
            <form
              onSubmit={handleProceed}
              className="cwa-card-dark rounded-2xl p-6 sm:p-7 space-y-5 shadow-2xl shadow-black/40"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#A1A5AD]">
                    Trip Estimator
                  </p>
                  <p className="font-display text-2xl font-bold text-white">
                    {formatINR(vehicle.price_per_day)}
                    <span className="text-sm font-normal text-[#A1A5AD]"> / day</span>
                  </p>
                </div>
                {vehicle.is_sample_data && (
                  <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-[11px] text-[#A1A5AD]">
                    Sample Tariff
                  </span>
                )}
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="det-loc" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                    Pickup Location
                  </label>
                  <select
                    id="det-loc"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white"
                  >
                    {BUSINESS_CONFIG.pickupLocations.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="det-pdate" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Pickup Date
                    </label>
                    <input
                      id="det-pdate"
                      type="date"
                      min={today}
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white [color-scheme:dark]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="det-ptime" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Pickup Time
                    </label>
                    <input
                      id="det-ptime"
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white [color-scheme:dark]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="det-rdate" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Return Date
                    </label>
                    <input
                      id="det-rdate"
                      type="date"
                      min={pickupDate}
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white [color-scheme:dark]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="det-rtime" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Return Time
                    </label>
                    <input
                      id="det-rtime"
                      type="time"
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white [color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>

              {!validDates && (
                <p className="text-xs text-rose-400">
                  Return date must be strictly after pickup date, and pickup cannot be in the past.
                </p>
              )}

              {/* Transparent Price Breakdown */}
              <div className="rounded-xl bg-[#101114] border border-white/10 p-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#C5C9D0]">
                  <span>Rental Duration</span>
                  <span className="font-semibold text-white">
                    {validDates ? `${rentalDays} ${rentalDays === 1 ? 'Day' : 'Days'}` : '—'}
                  </span>
                </div>
                <div className="flex justify-between text-[#C5C9D0]">
                  <span>
                    Base Rate ({formatINR(vehicle.price_per_day)} × {validDates ? rentalDays : 0})
                  </span>
                  <span className="text-white">{formatINR(baseEstimate)}</span>
                </div>
                <div className="flex justify-between text-[#A1A5AD] text-xs">
                  <span>Taxes &amp; Security Deposit</span>
                  <span>Confirmed at verification</span>
                </div>
                <div className="pt-2.5 border-t border-white/10 flex justify-between items-center">
                  <span className="font-semibold text-white">Estimated Rental Total</span>
                  <span className="font-display text-xl font-bold text-[#FF6B35]">
                    {formatINR(baseEstimate)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={!validDates || unavailable}
                className="cwa-btn-primary w-full py-3.5 text-sm"
              >
                {unavailable ? 'Currently In Maintenance' : 'Proceed to Booking'}
                {!unavailable && <ArrowRight className="w-4 h-4" />}
              </button>

              <p className="flex items-start gap-2 text-[11px] text-[#A1A5AD] leading-relaxed">
                <Info className="w-3.5 h-3.5 text-[#FF6B35] shrink-0 mt-0.5" />
                Submitting a booking request does not finalize a reservation until availability and
                payment terms are verified by our team.
              </p>
            </form>
          </aside>
        </div>

        {/* Related Vehicles */}
        {related.length > 0 && (
          <section className="pt-10 border-t border-white/10 space-y-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Related Vehicles
            </h2>
            <VehicleGrid vehicles={related} />
          </section>
        )}
      </div>
    </div>
  );
}

