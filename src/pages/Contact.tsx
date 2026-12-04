import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  Info,
} from 'lucide-react';
import { BUSINESS_CONFIG, getWhatsAppUrl } from '../config/business';
import { bookingService } from '../services/bookingService';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const contactSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().min(7, 'Valid phone number is required'),
  subject: z.string().trim().min(2, 'Subject is required'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function Contact() {
  useDocumentMeta({
    title: 'Contact Us | Code with Adithya',
    description:
      'Get in touch with Code with Adithya for vehicle rental inquiries, corporate packages, and concierge support.',
    canonicalPath: '/contact',
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    setSubmitting(true);
    try {
      const res = await bookingService.submitContact(data);
      toast.success(res.message);
      setSubmitted(true);
      reset();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(
    BUSINESS_CONFIG.mapsQuery
  )}&output=embed`;

  return (
    <div className="pt-28 pb-24 bg-[#101114] min-h-screen">
      <div className="cwa-container space-y-12">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
            Concierge &amp; Inquiries
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">
            Contact Code with Adithya
          </h1>
          <p className="text-[#A1A5AD] text-base sm:text-lg">
            Have questions about vehicle availability, airport pickups, or custom rental durations?
            Reach out directly below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Information */}
          <div className="lg:col-span-5 space-y-6">
            <div className="cwa-card-dark rounded-2xl p-7 space-y-6">
              <h2 className="font-display text-xl font-bold text-white">Direct Channels</h2>

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#FF6B35] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#A1A5AD]">Phone</p>
                    <p className="text-white font-medium mt-0.5">{BUSINESS_CONFIG.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#FF6B35] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#A1A5AD]">Email</p>
                    <a
                      href={`mailto:${BUSINESS_CONFIG.email}`}
                      className="text-white font-medium hover:text-[#FF6B35] mt-0.5 inline-block break-all"
                    >
                      {BUSINESS_CONFIG.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#FF6B35] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#A1A5AD]">
                      Business Address
                    </p>
                    <p className="text-white font-medium mt-0.5">{BUSINESS_CONFIG.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#FF6B35] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#A1A5AD]">
                      Operating Hours
                    </p>
                    <p className="text-white font-medium mt-0.5">{BUSINESS_CONFIG.operatingHours}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-4">
                <a
                  href={getWhatsAppUrl('Hello Code with Adithya, I have a question about renting a vehicle.')}
                  target="_blank"
                  rel="noreferrer"
                  className="cwa-btn-primary w-full py-3 text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp
                </a>

                <div className="flex items-center gap-3 justify-center pt-1">
                  {[
                    { name: 'Instagram', href: BUSINESS_CONFIG.socials.instagram, icon: Instagram },
                    { name: 'Facebook', href: BUSINESS_CONFIG.socials.facebook, icon: Facebook },
                    { name: 'LinkedIn', href: BUSINESS_CONFIG.socials.linkedin, icon: Linkedin },
                    { name: 'YouTube', href: BUSINESS_CONFIG.socials.youtube, icon: Youtube },
                  ].map((s) => (
                    <a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.name}
                      className="h-10 w-10 rounded-lg bg-[#101114] border border-white/10 flex items-center justify-center text-[#C5C9D0] hover:text-white hover:border-[#FF6B35] transition-colors"
                    >
                      <s.icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-[#191B20] border border-white/10 text-xs text-[#A1A5AD]">
              <Info className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
              <span>
                Contact details, WhatsApp target, and Google Maps coordinates are driven by
                environment variables (`VITE_BUSINESS_*` and `VITE_MAPS_QUERY`).
              </span>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 cwa-card-dark rounded-2xl p-6 sm:p-8">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h2 className="font-display text-2xl font-bold text-white">Message Sent</h2>
                <p className="text-sm text-[#A1A5AD] max-w-md mx-auto">
                  Thank you for contacting Code with Adithya. Our team has recorded your inquiry and
                  will respond promptly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="cwa-btn-primary px-6 py-2.5 text-sm"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <h2 className="font-display text-xl font-bold text-white border-b border-white/10 pb-3">
                  Send Us a Message
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="ct-name" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Full Name *
                    </label>
                    <input
                      id="ct-name"
                      type="text"
                      {...register('full_name')}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                    />
                    {errors.full_name && (
                      <p className="text-xs text-rose-400">{errors.full_name.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="ct-email" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Email Address *
                    </label>
                    <input
                      id="ct-email"
                      type="email"
                      {...register('email')}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                    />
                    {errors.email && (
                      <p className="text-xs text-rose-400">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="ct-phone" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Phone Number *
                    </label>
                    <input
                      id="ct-phone"
                      type="tel"
                      {...register('phone')}
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                    />
                    {errors.phone && (
                      <p className="text-xs text-rose-400">{errors.phone.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="ct-subject" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                      Subject *
                    </label>
                    <input
                      id="ct-subject"
                      type="text"
                      {...register('subject')}
                      placeholder="Corporate fleet, airport transfer, tariff..."
                      className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                    />
                    {errors.subject && (
                      <p className="text-xs text-rose-400">{errors.subject.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ct-msg" className="text-xs font-semibold uppercase tracking-wider text-[#A1A5AD]">
                    Message *
                  </label>
                  <textarea
                    id="ct-msg"
                    rows={5}
                    {...register('message')}
                    placeholder="Share your travel dates, preferred vehicle category, or question..."
                    className="w-full bg-[#101114] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white"
                  />
                  {errors.message && (
                    <p className="text-xs text-rose-400">{errors.message.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="cwa-btn-primary px-8 py-3.5 text-sm"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Configurable Google Maps Embed */}
        <div className="cwa-card-dark rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-white">Location Map</h2>
            <span className="text-xs text-[#A1A5AD]">{BUSINESS_CONFIG.address}</span>
          </div>
          <div className="h-80 w-full bg-[#191B20]">
            <iframe
              title="Code with Adithya Business Location Map"
              src={mapSrc}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

