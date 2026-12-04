import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Info } from 'lucide-react';

interface SampleTestimonial {
  id: string;
  name: string;
  initials: string;
  rating: number;
  review: string;
  vehicleRented: string;
}

const SAMPLE_TESTIMONIALS: SampleTestimonial[] = [
  {
    id: 'sample-1',
    name: 'Arjun K. (Sample Profile)',
    initials: 'AK',
    rating: 5,
    review:
      'Sample placeholder testimonial illustrating the vehicle handover experience, transparent pricing structure, and responsive pickup scheduling.',
    vehicleRented: 'BMW 3 Series',
  },
  {
    id: 'sample-2',
    name: 'Meera S. (Sample Profile)',
    initials: 'MS',
    rating: 5,
    review:
      'Sample placeholder testimonial demonstrating family SUV booking feedback, cabin cleanliness standards, and highway route support.',
    vehicleRented: 'Toyota Innova Crysta',
  },
  {
    id: 'sample-3',
    name: 'Rohan V. (Sample Profile)',
    initials: 'RV',
    rating: 5,
    review:
      'Sample placeholder testimonial showcasing streamlined airport pickup requests and clear rental duration estimation.',
    vehicleRented: 'Hyundai Creta',
  },
];

export function TestimonialSlider() {
  const [active, setActive] = useState(0);
  const current = SAMPLE_TESTIMONIALS[active];

  const prev = () =>
    setActive((i) => (i === 0 ? SAMPLE_TESTIMONIALS.length - 1 : i - 1));
  const next = () =>
    setActive((i) => (i === SAMPLE_TESTIMONIALS.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-6">
      {/* Clear disclosure banner */}
      <div className="flex items-start sm:items-center gap-3 px-4 py-3 rounded-xl bg-[#191B20] border border-white/10 text-xs text-[#A1A5AD]">
        <Info className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5 sm:mt-0" />
        <span>
          <strong className="text-white">Sample Testimonial Preview:</strong> The entries below are
          demonstration placeholders for layout preview and will be replaced with verified customer
          feedback upon launch.
        </span>
      </div>

      <div className="cwa-card-dark rounded-2xl p-6 sm:p-10 relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-5 max-w-2xl">
            <div className="flex items-center gap-1" aria-label={`Sample rating ${current.rating} out of 5`}>
              {Array.from({ length: current.rating }).map((_, idx) => (
                <Star key={idx} className="w-4 h-4 fill-[#FF6B35] text-[#FF6B35]" />
              ))}
            </div>

            <blockquote className="font-display text-xl sm:text-2xl font-medium text-white leading-relaxed">
              &ldquo;{current.review}&rdquo;
            </blockquote>

            <div className="flex items-center gap-4 pt-2">
              <div className="h-11 w-11 rounded-full bg-[#FF6B35]/15 border border-[#FF6B35]/40 flex items-center justify-center font-display text-sm font-bold text-[#FF6B35]">
                {current.initials}
              </div>
              <div>
                <p className="font-semibold text-white text-sm">{current.name}</p>
                <p className="text-xs text-[#A1A5AD]">Vehicle Rented: {current.vehicleRented}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-center">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous sample testimonial"
              className="h-11 w-11 rounded-full border border-white/15 flex items-center justify-center text-[#C5C9D0] hover:text-white hover:border-[#FF6B35] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next sample testimonial"
              className="h-11 w-11 rounded-full border border-white/15 flex items-center justify-center text-[#C5C9D0] hover:text-white hover:border-[#FF6B35] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-8">
          {SAMPLE_TESTIMONIALS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`View sample testimonial ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === active ? 'w-8 bg-[#FF6B35]' : 'w-2.5 bg-white/20 hover:bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

