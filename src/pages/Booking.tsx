import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  CheckCircle2,
  Edit3,
  ArrowRight,
  Info,
  Calendar,
  MapPin,
  Car,
  ShieldCheck,
} from 'lucide-react';
import { vehicleService } from '../services/vehicleService';
import { bookingService } from '../services/bookingService';
import { BUSINESS_CONFIG } from '../config/business';
import { useAuth } from '../context/AuthContext';
import type { Booking as BookingType, Vehicle } from '../types';
import {
  calculateRentalDays,
  formatINR,
  formatReadableDate,
  getOffsetDateISO,
  getTodayISO,
} from '../utils/format';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const bookingSchema = z
  .object({
    customer_name: z.string().trim().min(2, 'Full name is required'),
    customer_email: z.string().trim().email('Valid email address is required'),
    customer_phone: z.string().trim().min(8, 'Valid phone number is required'),
    driving_licence_number: z.string().trim().optional(),
    vehicle_id: z.string().min(1, 'Please select a vehicle'),
    pickup_location: z.string().min(1, 'Pickup location is required'),
    dropoff_location: z.string().min(1, 'Drop-off location is required'),
    pickup_date: z.string().min(1, 'Pickup date is required'),
    pickup_time: z.string().min(1, 'Pickup time is required'),
    return_date: z.string().min(1, 'Return date is required'),
    return_time: z.string().min(1, 'Return time is required'),
    customer_notes: z.string().optional(),
  })
  .refine((data) => data.pickup_date >= getTodayISO(), {
    message: 'Pickup date cannot be in the past',
    path: ['pickup_date'],
  })
  .refine((data) => data.return_date > data.pickup_date, {
    message: 'Return date must be strictly after pickup date',
    path: ['return_date'],
  });

type BookingFormValues = z.infer<typeof bookingSchema>;

export function Booking() {
  useDocumentMeta({
    title: 'Request a Booking | Code with Adithya',
    description:
      'Submit your car rental booking request, calculate estimated rental duration and tariff, and receive a unique booking reference.',
    canonicalPath: '/booking',
  });

  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [step, setStep] = useState<'form' | 'summary' | 'confirmed'>('form');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingType | null>(null);
  const [confirmationMsg, setConfirmationMsg] = useState('');

  const defaultPickup = searchParams.get('pickupDate') || getTodayISO();
  const defaultReturn = searchParams.get('returnDate') || getOffsetDateISO(2);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      customer_name: user?.full_name || '',
      customer_email: user?.email || '',
      customer_phone: user?.phone || '',
      driving_licence_number: '',
      vehicle_id: searchParams.get('vehicle') || '',
      pickup_location: searchParams.get('pickupLocation') || BUSINESS_CONFIG.pickupLocations[0],
      dropoff_location: searchParams.get('dropoffLocation') || BUSINESS_CONFIG.pickupLocations[0],
      pickup_date: defaultPickup,
      pickup_time: searchParams.get('pickupTime') || '10:00',
      return_date: defaultReturn > defaultPickup ? defaultReturn : getOffsetDateISO(2),
      return_time: searchParams.get('returnTime') || '10:00',
      customer_notes: '',
    },
  });

  useEffect(() => {
    if (user) {
      setValue('customer_name', user.full_name);
      setValue('customer_email', user.email);
      if (user.phone) setValue('customer_phone', user.phone);
    }
  }, [user, setValue]);

  useEffect(() => {
    vehicleService
      .list({ limit: 50 })
      .then((res) => {
        setVehicles(res.vehicles);
        const paramVehicle = searchParams.get('vehicle');
        if (paramVehicle) {
          const match = res.vehicles.find(
            (v) => v.slug === paramVehicle || v.id === paramVehicle
          );
          if (match) setValue('vehicle_id', match.id);
        } else if (res.vehicles.length > 0 && !watch('vehicle_id')) {
          const firstAvailable = res.vehicles.find((v) => v.availability_status !== 'Maintenance');
          if (firstAvailable) setValue('vehicle_id', firstAvailable.id);
        }
      })
      .catch(() => {
        toast.error('Unable to load available vehicles.');
      });
  }, [searchParams, setValue, watch]);

  const formValues = watch();
  const selectedVehicle = vehicles.find(
    (v) => v.id === formValues.vehicle_id || v.slug === formValues.vehicle_id
  );
  const totalDays = calculateRentalDays(formValues.pickup_date, formValues.return_date);
  const estimatedPrice = selectedVehicle && totalDays > 0 ? selectedVehicle.price_per_day * totalDays : 0;

  const onReviewSummary = () => {
    setStep('summary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onFinalSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await bookingService.create({
        customer_name: formValues.customer_name,
        customer_email: formValues.customer_email,
        customer_phone: formValues.customer_phone,
        driving_licence_number: formValues.driving_licence_number,
        vehicle_id: selectedVehicle ? selectedVehicle.id : formValues.vehicle_id,
        pickup_location: formValues.pickup_location,
        dropoff_location: formValues.dropoff_location,
        pickup_date: formValues.pickup_date,
        pickup_time: formValues.pickup_time,
        return_date: formValues.return_date,
        return_time: formValues.return_time,
        customer_notes: formValues.customer_notes,
      });
      setConfirmedBooking(res.booking);
      setConfirmationMsg(res.message);
      setStep('confirmed');
      toast.success('Booking request submitted');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Unable to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'confirmed' && confirmedBooking) {
    return (
      <div className="pt-32 pb-24 bg-[#101114] min-h-screen">
        <div className="cwa-container max-w-2xl">
          <div className="cwa-card-dark rounded-2xl p-8 sm:p-10 space-y-6 text-center">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
                Booking Request Received
              </p>
              <h1 className="font-display text-3xl font-bold text-white">
                Reference: {confirmedBooking.booking_reference}
              </h1>
              <p className="text-sm sm:text-base text-[#C5C9D0] leading-relaxed pt-2">
                {confirmationMsg ||
                  'Your booking request has been successfully submitted. Our team will contact you shortly to confirm your reservation.'}
              </p>
            </div>

            <div className="rounded-xl bg-[#101114] border border-white/10 p-5 text-left space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#A1A5AD]">Vehicle</span>
                <span className="font-semibold text-white">{confirmedBooking.vehicle_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A5AD]">Pickup</span>
                <span className="text-white">
                  {formatReadableDate(confirmedBooking.pickup_date)} at {confirmedBooking.pickup_time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A5AD]">Return</span>
                <span className="text-white">
                  {formatReadableDate(confirmedBooking.return_date)} at {confirmedBooking.return_time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A5AD]">Duration</span>
                <span className="text-white">{confirmedBooking.total_days} Days</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10">
                <span className="font-semibold text-white">Estimated Rental Cost</span>
                <span className="font-display text-lg font-bold text-[#FF6B35]">
                  {formatINR(confirmedBooking.estimated_price)}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#A1A5AD]">Request Status</span>
                <span className="px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/30 font-semibold">
                  {confirmedBooking.booking_status} Verification
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-left p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-[#A1A5AD]">
              <Info className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
              <span>
                Note: This booking request is currently pending verification. A reservation is
                only confirmed once vehicle availability, customer documentation, and payment terms
                have been verified by our team.
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {user ? (
                <Link to="/dashboard" className="cwa-btn-primary flex-1 py-3 text-sm">
                  Track in My Account
                </Link>
              ) : (
                <Link to="/fleet" className="cwa-btn-primary flex-1 py-3 text-sm">
                  Browse More Vehicles
                </Link>
              )}
              <Link
                to="/"
                className="flex-1 py-3 rounded-lg border border-white/15 text-sm font-semibold text-[#C5C9D0] hover:text-white"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24 bg-[#101114] min-h-screen">
      <div className="cwa-container space-y-10">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
            Reservation Request Workflow
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">
            Book Your Drive
          </h1>
          <p className="text-[#A1A5AD] text-base">
            {user
              ? `Requesting as ${user.full_name} (${user.email}).`
              : 'Submit a guest booking request below or sign in to track booking history in your dashboard.'}
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-wider">
          <span className={step === 'form' ? 'text-[#FF6B35]' : 'text-emerald-400'}>
            1. Trip &amp; Customer Details
          </span>
          <span className="text-white/25">/</span>
          <span className={step === 'summary' ? 'text-[#FF6B35]' : 'text-[#A1A5AD]'}>
            2. Review Summary &amp; Submit
          </span>
          <span className="text-white/25">/</span>
          <span className="text-[#A1A5AD]">3. Request Reference</span>
        </div>

        {step === 'summary' ? (
          <div className="max-w-3xl cwa-card-dark rounded-2xl p-6 sm:p-10 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-2xl font-bold text-white">
                Review Your Booking Request
              </h2>
              <button
                type="button"
                onClick={() => setStep('form')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 text-xs font-semibold text-[#C5C9D0] hover:text-white"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Booking
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wider text-[#A1A5AD]">Customer Details</p>
                <p className="text-white font-semibold">{formValues.customer_name}</p>
                <p className="text-[#C5C9D0]">{formValues.customer_email}</p>
                <p className="text-[#C5C9D0]">{formValues.customer_phone}</p>
                {formValues.driving_licence_number && (
                  <p className="text-[#A1A5AD] text-xs">
                    Licence: {formValues.driving_licence_number}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wider text-[#A1A5AD]">Selected Vehicle</p>
                <p className="text-white font-semibold">{selectedVehicle?.name}</p>
                <p className="text-[#C5C9D0]">
                  {selectedVehicle?.brand} • {selectedVehicle?.category} • {selectedVehicle?.transmission}
                </p>
                <p className="text-[#FF6B35] font-semibold">
                  {selectedVehicle ? formatINR(selectedVehicle.price_per_day) : '—'} / day
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wider text-[#A1A5AD]">Pickup Schedule</p>
                <p className="text-white">{formValues.pickup_location}</p>
                <p className="text-[#C5C9D0]">
                  {formatReadableDate(formValues.pickup_date)} at {formValues.pickup_time}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wider text-[#A1A5AD]">Return Schedule</p>
                <p className="text-white">{formValues.dropoff_location}</p>
                <p className="text-[#C5C9D0]">
                  {formatReadableDate(formValues.return_date)} at {formValues.return_time}
                </p>
              </div>
            </div>

            {formValues.customer_notes && (
              <div className="p-4 rounded-xl bg-[#101114] border border-white/10 text-sm">
                <p className="text-xs uppercase tracking-wider text-[#A1A5AD] mb-1">
                  Additional Requirements
                </p>
                <p className="text-[#C5C9D0]">{formValues.customer_notes}</p>
              </div>
            )}

            <div className="rounded-xl bg-[#101114] border border-white/10 p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#A1A5AD]">
                  Estimated Total ({totalDays} {totalDays === 1 ? 'Day' : 'Days'})
                </p>
                <p className="text-xs text-[#A1A5AD] mt-0.5">
                  Final reservation confirmation happens after team verification.
                </p>
              </div>
              <p className="font-display text-2xl font-bold text-[#FF6B35]">
                {formatINR(estimatedPrice)}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="sm:w-44 py-3.5 rounded-lg border border-white/15 text-sm font-semibold text-[#C5C9D0] hover:text-white"
              >
                Back to Edit
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={onFinalSubmit}
                className="cwa-btn-primary flex-1 py-3.5 text-sm"
              >
                {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Booking Form */}
            <form
              onSubmit={handleSubmit(onReviewSummary)}
              className="lg:col-span-8 cwa-card-dark rounded-2xl p-6 sm:p-8 space-y-8"
              noValidate
            >
              {/* Customer Info */}
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold text-white border-b border-white/10 pb-3">
                  Customer Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="bk-name" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Full Name *
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      {...register('customer_name')}
                      placeholder="Adithya K."
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                    />
                    {errors.customer_name && (
                      <p className="text-xs text-rose-400">{errors.customer_name.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-email" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Email Address *
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      {...register('customer_email')}
                      placeholder="you@example.com"
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                    />
                    {errors.customer_email && (
                      <p className="text-xs text-rose-400">{errors.customer_email.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-phone" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Phone Number *
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      {...register('customer_phone')}
                      placeholder="+91 98765 43210"
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                    />
                    {errors.customer_phone && (
                      <p className="text-xs text-rose-400">{errors.customer_phone.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-dl" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Driving Licence Number (Optional)
                    </label>
                    <input
                      id="bk-dl"
                      type="text"
                      {...register('driving_licence_number')}
                      placeholder="Required only if self-drive verification applies"
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Booking Info */}
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold text-white border-b border-white/10 pb-3">
                  Rental &amp; Schedule Details
                </h2>

                <div className="space-y-1.5">
                  <label htmlFor="bk-vehicle" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                    <Car className="w-3.5 h-3.5 text-[#FF6B35]" /> Selected Vehicle *
                  </label>
                  <select
                    id="bk-vehicle"
                    {...register('vehicle_id')}
                    className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="">Select a vehicle...</option>
                    {vehicles.map((v) => (
                      <option
                        key={v.id}
                        value={v.id}
                        disabled={v.availability_status === 'Maintenance'}
                      >
                        {v.name} ({v.category}) — {formatINR(v.price_per_day)}/day{' '}
                        {v.availability_status === 'Maintenance' ? '[In Maintenance]' : ''}
                      </option>
                    ))}
                  </select>
                  {errors.vehicle_id && (
                    <p className="text-xs text-rose-400">{errors.vehicle_id.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="bk-ploc" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      <MapPin className="w-3.5 h-3.5 text-[#FF6B35]" /> Pickup Location *
                    </label>
                    <select
                      id="bk-ploc"
                      {...register('pickup_location')}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                    >
                      {BUSINESS_CONFIG.pickupLocations.map((loc) => (
                        <option key={loc} value={loc}>{loc}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-dloc" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      <MapPin className="w-3.5 h-3.5 text-[#C5C9D0]" /> Drop-off Location *
                    </label>
                    <select
                      id="bk-dloc"
                      {...register('dropoff_location')}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                    >
                      {BUSINESS_CONFIG.pickupLocations.map((loc) => (
                        <option key={loc} value={loc}>{loc}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="bk-pdate" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      <Calendar className="w-3.5 h-3.5 text-[#FF6B35]" /> Pickup Date *
                    </label>
                    <input
                      id="bk-pdate"
                      type="date"
                      min={getTodayISO()}
                      {...register('pickup_date')}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white [color-scheme:dark]"
                    />
                    {errors.pickup_date && (
                      <p className="text-xs text-rose-400">{errors.pickup_date.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-ptime" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Pickup Time *
                    </label>
                    <input
                      id="bk-ptime"
                      type="time"
                      {...register('pickup_time')}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white [color-scheme:dark]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-rdate" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      <Calendar className="w-3.5 h-3.5 text-[#C5C9D0]" /> Return Date *
                    </label>
                    <input
                      id="bk-rdate"
                      type="date"
                      min={formValues.pickup_date || getTodayISO()}
                      {...register('return_date')}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white [color-scheme:dark]"
                    />
                    {errors.return_date && (
                      <p className="text-xs text-rose-400">{errors.return_date.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-rtime" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Return Time *
                    </label>
                    <input
                      id="bk-rtime"
                      type="time"
                      {...register('return_time')}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white [color-scheme:dark]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bk-notes" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                    Additional Requirements
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={3}
                    {...register('customer_notes')}
                    placeholder="Child seat request, airport terminal details, chauffeur inquiry, or delivery preference..."
                    className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <button type="submit" className="cwa-btn-primary w-full sm:w-auto px-8 py-3.5 text-sm">
                Review Booking Summary
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Live Estimate Sidebar */}
            <aside className="lg:col-span-4 cwa-card-dark rounded-2xl p-6 space-y-5 lg:sticky lg:top-28">
              <h3 className="font-display text-lg font-bold text-white border-b border-white/10 pb-3">
                Estimated Cost Summary
              </h3>

              {selectedVehicle ? (
                <div className="space-y-4">
                  <img
                    src={selectedVehicle.image_url}
                    alt={selectedVehicle.name}
                    className="w-full aspect-[16/10] object-cover rounded-xl"
                  />
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#FF6B35]">
                      {selectedVehicle.brand}
                    </p>
                    <p className="font-display text-xl font-bold text-white">
                      {selectedVehicle.name}
                    </p>
                    <p className="text-xs text-[#A1A5AD]">
                      {selectedVehicle.transmission} • {selectedVehicle.fuel_type} •{' '}
                      {selectedVehicle.seats} Seats
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#101114] border border-white/10 p-4 space-y-2.5 text-sm">
                    <div className="flex justify-between text-[#C5C9D0]">
                      <span>Daily Rate</span>
                      <span className="text-white">{formatINR(selectedVehicle.price_per_day)}</span>
                    </div>
                    <div className="flex justify-between text-[#C5C9D0]">
                      <span>Rental Duration</span>
                      <span className="text-white">
                        {totalDays > 0 ? `${totalDays} ${totalDays === 1 ? 'Day' : 'Days'}` : 'Invalid dates'}
                      </span>
                    </div>
                    <div className="pt-2.5 border-t border-white/10 flex justify-between items-center">
                      <span className="font-semibold text-white">Estimated Total</span>
                      <span className="font-display text-xl font-bold text-[#FF6B35]">
                        {formatINR(estimatedPrice)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#A1A5AD]">
                  Select a vehicle from the form to calculate estimated rental pricing.
                </p>
              )}

              <div className="flex items-start gap-2.5 text-xs text-[#A1A5AD] leading-relaxed pt-2 border-t border-white/10">
                <ShieldCheck className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
                <span>
                  Requests are reviewed by our team to verify live availability and eligibility
                  before final reservation confirmation.
                </span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

