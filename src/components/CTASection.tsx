import { Link } from 'react-router-dom';
import { ArrowRight, PhoneCall } from 'lucide-react';

export function CTASection() {
  return (
    <section className="py-20 bg-[#191B20] border-t border-white/10">
      <div className="cwa-container">
        <div className="rounded-2xl bg-gradient-to-br from-[#101114] via-[#15171c] to-[#1f1816] border border-white/10 p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              Code with Adithya Concierge
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Ready to Hit the Road?
            </h2>
            <p className="text-[#A1A5AD] text-base leading-relaxed">
              Your perfect car is waiting. Explore our fleet and book your next journey.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link to="/fleet" className="cwa-btn-primary px-7 py-3.5 text-sm">
              Explore Cars
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg border border-white/20 text-sm font-semibold text-white hover:bg-white/5 hover:border-white/40 transition-colors"
            >
              <PhoneCall className="w-4 h-4 text-[#FF6B35]" />
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

