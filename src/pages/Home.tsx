import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  ReceiptIndianRupee,
  CalendarClock,
  Headphones,
  ArrowRight,
  Info,
} from 'lucide-react';
import { Hero } from '../components/Hero';
import { VehicleGrid } from '../components/VehicleGrid';
import { TestimonialSlider } from '../components/TestimonialSlider';
import { CTASection } from '../components/CTASection';
import { vehicleService } from '../services/vehicleService';
import type { Vehicle } from '../types';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const FEATURE_CATEGORIES = ['All', 'Economy', 'Sedan', 'SUV', 'Luxury', 'Sports', 'Premium'];

const WHY_CHOOSE_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Premium Vehicle Collection',
    description: 'Carefully selected vehicles for comfort, performance, and style.',
  },
  {
    icon: ReceiptIndianRupee,
    title: 'Affordable & Transparent Pricing',
    description: 'Clear rental pricing without hidden charges.',
  },
  {
    icon: CalendarClock,
    title: 'Easy Booking Experience',
    description: 'Simple booking process with convenient reservation requests.',
  },
  {
    icon: Headphones,
    title: 'Customer-Focused Support',
    description: 'Assistance throughout the rental experience.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Choose Your Car',
    description: 'Browse our collection and select the vehicle that matches your requirements.',
  },
  {
    step: '02',
    title: 'Submit Your Booking',
    description: 'Select your pickup date, return date, and rental preferences.',
  },
  {
    step: '03',
    title: 'Confirm & Drive',
    description: 'Our team contacts you to confirm the booking and rental details.',
  },
];

export function Home() {
  useDocumentMeta({
    title: 'Code with Adithya | Premium Car Rental Agency',
    description:
      'Drive Your Journey. Experience the Freedom. Explore economy, SUV, luxury, and sports rental vehicles with Code with Adithya.',
    canonicalPath: '/',
  });

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    vehicleService
      .list({
        category: selectedCategory === 'All' ? undefined : selectedCategory,
        limit: 6,
      })
      .then((res) => {
        if (active) {
          setVehicles(res.vehicles);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load vehicles.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  return (
    <div>
      {/* B. Hero Section */}
      <Hero />

      {/* C. Featured Cars Section */}
      <section id="featured-fleet" className="py-20 lg:py-24 bg-[#101114]">
        <div className="cwa-container space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
                Curated Fleet Showcase
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                Find Your Perfect Drive
              </h2>
              <p className="text-[#A1A5AD] text-base">
                Explore our handpicked collection of vehicles designed for every journey.
              </p>
            </div>

            <Link
              to="/fleet"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#FF6B35] hover:text-white transition-colors self-start lg:self-auto"
            >
              View All Vehicles
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Demo Data Disclosure */}
          <div className="flex items-start sm:items-center gap-3 px-4 py-3 rounded-xl bg-[#191B20] border border-white/10 text-xs text-[#A1A5AD]">
            <Info className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong className="text-white">Demonstration Inventory &amp; Pricing:</strong> Sample
              vehicles and Indian daily tariff estimates shown below are configurable demonstration
              data until official agency inventory and final pricing are connected.
            </span>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Filter featured vehicles by category">
            {FEATURE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#FF6B35] text-white'
                      : 'bg-[#191B20] text-[#A1A5AD] border border-white/10 hover:text-white hover:border-white/25'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {error ? (
            <div className="p-6 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-200">
              {error}
            </div>
          ) : (
            <VehicleGrid vehicles={vehicles} loading={loading} />
          )}

          <div className="flex justify-center pt-4">
            <Link to="/fleet" className="cwa-btn-primary px-8 py-3.5 text-sm">
              View All Vehicles
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* D. Why Choose Us Section (Light Editorial Contrast #F5F5F3) */}
      <section className="py-20 lg:py-24 bg-[#F5F5F3] text-[#101114]">
        <div className="cwa-container space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              The Code with Adithya Standard
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101114]">
              Why Drive With Us?
            </h2>
            <p className="text-[#4B5058] text-base">
              Built around clarity, vehicle readiness, and dependable service from reservation
              request to return.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_ITEMS.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="cwa-card-light rounded-xl p-7 space-y-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5 hover:border-[#FF6B35]/40"
              >
                <div className="h-11 w-11 rounded-lg bg-[#101114] text-[#FF6B35] flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#101114]">{item.title}</h3>
                <p className="text-sm text-[#4B5058] leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Promotional Banner */}
      <section className="relative py-24 lg:py-32 overflow-hidden bg-[#101114]">
        <img
          src="/images/promo-banner.jpg"
          alt="Luxury SUV driving along a mountain pass at sunset"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101114]/95 via-[#101114]/75 to-[#101114]/45" />

        <div className="relative z-10 cwa-container">
          <div className="max-w-xl space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              Tailored For Every Road
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
              Your Next Adventure Starts Here.
            </h2>
            <p className="text-base sm:text-lg text-[#C5C9D0] leading-relaxed">
              Choose your perfect vehicle and make every journey memorable.
            </p>
            <div className="pt-2">
              <Link to="/booking" className="cwa-btn-primary px-8 py-4 text-sm">
                Book Your Car Today
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* F. How It Works */}
      <section className="py-20 lg:py-24 bg-[#191B20] border-y border-white/10">
        <div className="cwa-container space-y-12">
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              Three-Step Process
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              How It Works
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Desktop Horizontal Connector */}
            <div className="hidden md:block absolute top-8 left-[16%] right-[16%] h-px bg-gradient-to-r from-[#FF6B35]/60 via-white/20 to-[#FF6B35]/60" />

            {HOW_IT_WORKS_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="relative flex md:flex-col items-start gap-5 md:gap-4"
              >
                <div className="relative z-10 h-16 w-16 shrink-0 rounded-2xl bg-[#101114] border border-[#FF6B35]/50 flex items-center justify-center font-display text-lg font-bold text-[#FF6B35]">
                  {item.step}
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-[#A1A5AD] leading-relaxed">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* G. Customer Testimonials */}
      <section className="py-20 lg:py-24 bg-[#101114]">
        <div className="cwa-container space-y-8">
          <div className="space-y-3 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              Driver Perspectives
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              What Our Customers Say
            </h2>
          </div>

          <TestimonialSlider />
        </div>
      </section>

      {/* H. Final CTA Section */}
      <CTASection />
    </div>
  );
}

