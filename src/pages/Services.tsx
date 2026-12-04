import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  KeyRound,
  Crown,
  Mountain,
  Building2,
  Plane,
  CalendarRange,
  Sun,
  ArrowRight,
  X,
  Info,
} from 'lucide-react';
import { CTASection } from '../components/CTASection';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface ServiceItem {
  id: string;
  title: string;
  categoryFilter?: string;
  offeringType: 'Core Service' | 'Configurable Offering';
  icon: typeof KeyRound;
  description: string;
  details: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: 'self-drive',
    title: 'Self-Drive Car Rentals',
    offeringType: 'Core Service',
    icon: KeyRound,
    description:
      'Flexible self-drive access across hatchbacks, sedans, and SUVs with transparent daily terms.',
    details:
      'Enjoy full autonomy over your route and schedule. Requires valid driving licence verification and standard security terms confirmed prior to pickup.',
  },
  {
    id: 'luxury',
    title: 'Luxury Car Rentals',
    categoryFilter: 'Luxury',
    offeringType: 'Configurable Offering',
    icon: Crown,
    description:
      'Executive German saloons and flagship grand tourers curated for special occasions and VIP travel.',
    details:
      'Configurable service tier featuring BMW, Mercedes-Benz, and Audi options subject to regional fleet availability and enhanced eligibility verification.',
  },
  {
    id: 'suv',
    title: 'SUV Rentals',
    categoryFilter: 'SUV',
    offeringType: 'Core Service',
    icon: Mountain,
    description:
      'Spacious 5- and 7-seater SUVs and MPVs built for family vacations, luggage, and highway comfort.',
    details:
      'Ideal for intercity travel and group journeys with balanced ground clearance and multi-row seating.',
  },
  {
    id: 'corporate',
    title: 'Corporate Car Rentals',
    offeringType: 'Configurable Offering',
    icon: Building2,
    description:
      'Structured executive mobility for client visits, leadership travel, and business delegations.',
    details:
      'Configurable corporate billing and dedicated fleet coordination options tailored to your organization’s travel policy.',
  },
  {
    id: 'airport',
    title: 'Airport Pickup and Drop-off',
    offeringType: 'Configurable Offering',
    icon: Plane,
    description:
      'Coordinated terminal handovers timed around your flight arrival or departure window.',
    details:
      'Configurable airport curbside or concierge lounge handover service subject to local airport hub availability.',
  },
  {
    id: 'long-term',
    title: 'Long-Term Rentals',
    offeringType: 'Configurable Offering',
    icon: CalendarRange,
    description:
      'Extended multi-week or monthly vehicle access without long-term ownership commitments.',
    details:
      'Configurable monthly tariff plans with scheduled maintenance support. Contact our team for custom multi-week quotes.',
  },
  {
    id: 'weekend',
    title: 'Weekend Rentals',
    offeringType: 'Core Service',
    icon: Sun,
    description:
      'Convenient Friday-to-Monday packages designed for coastal drives and hill-station escapes.',
    details:
      'Streamlined weekend pickup and return scheduling so you maximize your time on the road.',
  },
];

export function Services() {
  useDocumentMeta({
    title: 'Our Services | Code with Adithya',
    description:
      'Explore Self-Drive, Luxury, SUV, Corporate, Airport Transfer, Long-Term, and Weekend car rental services with Code with Adithya.',
    canonicalPath: '/services',
  });

  const [activeService, setActiveService] = useState<ServiceItem | null>(null);

  return (
    <div className="pt-28 bg-[#101114] min-h-screen">
      <section className="pb-20">
        <div className="cwa-container space-y-10">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              Mobility Solutions
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">
              Tailored Rental Services
            </h1>
            <p className="text-[#A1A5AD] text-base sm:text-lg">
              Flexible rental options engineered around city commutes, executive travel, and
              long-distance exploration.
            </p>
          </div>

          <div className="flex items-start sm:items-center gap-3 px-4 py-3 rounded-xl bg-[#191B20] border border-white/10 text-xs text-[#A1A5AD]">
            <Info className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              Services marked <strong className="text-white">Configurable Offering</strong> can be
              enabled or customized based on your active city coverage and agency operations.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service) => (
              <article
                id={service.id}
                key={service.id}
                className="cwa-card-dark rounded-2xl p-7 flex flex-col justify-between space-y-6 hover:border-[#FF6B35]/45 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-12 w-12 rounded-xl bg-[#FF6B35]/15 text-[#FF6B35] flex items-center justify-center">
                      <service.icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                        service.offeringType === 'Core Service'
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-400/25'
                          : 'bg-white/5 text-[#C5C9D0] border-white/10'
                      }`}
                    >
                      {service.offeringType}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-white">{service.title}</h2>
                  <p className="text-sm text-[#A1A5AD] leading-relaxed">{service.description}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setActiveService(service)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF6B35] hover:text-white transition-colors"
                  >
                    Learn More
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <Link
                    to={
                      service.categoryFilter
                        ? `/fleet?category=${service.categoryFilter}`
                        : '/booking'
                    }
                    className="text-xs font-medium text-[#C5C9D0] hover:text-white"
                  >
                    Request Now
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Learn More Modal */}
      {activeService && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
        >
          <div className="max-w-lg w-full cwa-card-dark rounded-2xl p-7 space-y-5 relative">
            <button
              type="button"
              onClick={() => setActiveService(null)}
              aria-label="Close modal"
              className="absolute top-5 right-5 p-2 rounded-lg text-[#A1A5AD] hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="h-12 w-12 rounded-xl bg-[#FF6B35]/15 text-[#FF6B35] flex items-center justify-center">
              <activeService.icon className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6B35]">
                {activeService.offeringType}
              </span>
              <h3 id="service-modal-title" className="font-display text-2xl font-bold text-white">
                {activeService.title}
              </h3>
              <p className="text-sm text-[#C5C9D0] leading-relaxed pt-1">
                {activeService.details}
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <Link
                to={
                  activeService.categoryFilter
                    ? `/fleet?category=${activeService.categoryFilter}`
                    : '/booking'
                }
                className="cwa-btn-primary flex-1 py-3 text-sm"
              >
                {activeService.categoryFilter ? 'View Matching Vehicles' : 'Submit Booking Inquiry'}
              </Link>
              <Link
                to="/contact"
                className="px-5 py-3 rounded-lg border border-white/15 text-sm font-semibold text-[#C5C9D0] hover:text-white"
              >
                Contact Team
              </Link>
            </div>
          </div>
        </div>
      )}

      <CTASection />
    </div>
  );
}

