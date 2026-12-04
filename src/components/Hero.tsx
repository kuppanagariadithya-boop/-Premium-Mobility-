import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { BookingSearch } from './BookingSearch';

export function Hero() {
  const scrollToFleet = () => {
    const el = document.getElementById('featured-fleet');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[92vh] lg:min-h-screen flex flex-col justify-between pt-28 pb-10 overflow-hidden bg-[#101114]">
      {/* Background Automotive Photography */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-car.jpg"
          alt="Luxury metallic sports coupe parked outside modern architectural pavilion at twilight"
          className="w-full h-full object-cover object-center scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101114] via-[#101114]/80 to-[#101114]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101114] via-transparent to-[#101114]/65" />
      </div>

      {/* Hero Editorial Copy */}
      <div className="relative z-10 cwa-container flex-1 flex flex-col justify-center py-10 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="max-w-2xl space-y-6"
        >
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#FF6B35]" />
            <span className="text-xs font-medium tracking-[0.18em] uppercase text-[#C5C9D0]">
              Code with Adithya • Premium Mobility
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-white">
            Drive Your Journey.
            <br />
            <span className="text-[#C5C9D0]">Experience the Freedom.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#C5C9D0] leading-relaxed max-w-xl">
            Discover premium vehicles, flexible rental options, and exceptional driving experiences
            with Code with Adithya.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link to="/fleet" className="cwa-btn-primary px-7 py-3.5 text-sm">
              Explore Our Fleet
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/booking"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-lg border border-white/25 bg-white/5 backdrop-blur-sm text-sm font-semibold text-white hover:bg-white/10 hover:border-white/40 transition-colors"
            >
              Book Your Ride
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Floating Search Bar & Scroll Indicator */}
      <div className="relative z-10 cwa-container space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15 }}
        >
          <BookingSearch />
        </motion.div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={scrollToFleet}
            aria-label="Scroll to Featured Fleet"
            className="inline-flex flex-col items-center gap-1 text-xs uppercase tracking-[0.2em] text-[#A1A5AD] hover:text-white transition-colors"
          >
            <span>Scroll</span>
            <ChevronDown className="w-4 h-4 animate-bounce text-[#FF6B35]" />
          </button>
        </div>
      </div>
    </section>
  );
}

