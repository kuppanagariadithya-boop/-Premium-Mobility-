import { Link } from 'react-router-dom';
import { Target, Compass, Shield, Sparkles, ArrowRight, Info } from 'lucide-react';
import { CTASection } from '../components/CTASection';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const CORE_VALUES = [
  {
    icon: Shield,
    title: 'Safety & Maintenance Discipline',
    description:
      'Every vehicle in the fleet undergoes structured pre-handover inspection and routine servicing schedules.',
  },
  {
    icon: Sparkles,
    title: 'Transparent Tariffs',
    description:
      'Clear daily rates, documented rental conditions, and upfront duration estimates without surprise add-ons.',
  },
  {
    icon: Compass,
    title: 'Customer Commitment',
    description:
      'Responsive assistance from initial booking inquiry through vehicle return across city and outstation drives.',
  },
  {
    icon: Target,
    title: 'Modern Mobility Experience',
    description:
      'Digital booking requests paired with curated personal and executive vehicles for diverse road journeys.',
  },
];

export function About() {
  useDocumentMeta({
    title: 'About Us | Code with Adithya',
    description:
      'Driven by Passion. Focused on Your Journey. Learn about Code with Adithya, our mission, vision, core values, and commitment to quality mobility.',
    canonicalPath: '/about',
  });

  return (
    <div className="pt-28 bg-[#101114]">
      {/* Split Hero Section */}
      <section className="pb-20">
        <div className="cwa-container grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              About Code with Adithya
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight">
              Driven by Passion. Focused on Your Journey.
            </h1>
            <p className="text-[#C5C9D0] text-base sm:text-lg leading-relaxed">
              Code with Adithya is built to deliver a refined, dependable car rental experience—pairing
              clean, thoughtfully maintained vehicles with straightforward digital booking requests.
            </p>
            <p className="text-[#A1A5AD] text-sm sm:text-base leading-relaxed">
              [Brand Story Placeholder: Customize this section with your agency&apos;s founding
              background, city hubs, and operational journey once official company details are
              finalized.]
            </p>

            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#191B20] border border-white/10 text-xs text-[#A1A5AD]">
              <Info className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
              <span>
                Editable business copy placeholders are used where official company milestones or
                operational credentials have not yet been supplied.
              </span>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link to="/fleet" className="cwa-btn-primary px-7 py-3.5 text-sm">
                Explore Our Fleet
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="px-7 py-3.5 rounded-lg border border-white/20 text-sm font-semibold text-white hover:bg-white/5"
              >
                Get in Touch
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-[4/3]">
              <img
                src="/images/about-showroom.jpg"
                alt="Code with Adithya automotive gallery interior"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101114]/60 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision on Light Contrast Section */}
      <section className="py-20 bg-[#F5F5F3] text-[#101114]">
        <div className="cwa-container grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="cwa-card-light rounded-2xl p-8 sm:p-10 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              Our Mission
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101114]">
              Elevating Every Mile With Clarity &amp; Care
            </h2>
            <p className="text-[#4B5058] leading-relaxed">
              To make reliable, comfortable, and well-maintained vehicles accessible through
              transparent pricing, clear communication, and attentive customer support.
            </p>
          </div>

          <div className="cwa-card-light rounded-2xl p-8 sm:p-10 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              Our Vision
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101114]">
              A Trusted Standard in Modern Car Rentals
            </h2>
            <p className="text-[#4B5058] leading-relaxed">
              To set a dependable benchmark for personal, executive, and leisure mobility where
              every vehicle handover inspires confidence on the road.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values & Fleet Quality */}
      <section className="py-20 bg-[#101114]">
        <div className="cwa-container space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
              Our Principles
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Core Values &amp; Service Quality
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORE_VALUES.map((val) => (
              <div key={val.title} className="cwa-card-dark rounded-xl p-6 space-y-4">
                <div className="h-11 w-11 rounded-lg bg-[#FF6B35]/15 text-[#FF6B35] flex items-center justify-center">
                  <val.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-white">{val.title}</h3>
                <p className="text-sm text-[#A1A5AD] leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </div>
  );
}

