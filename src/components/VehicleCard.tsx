import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Fuel, Settings2, Snowflake, ArrowUpRight } from 'lucide-react';
import type { Vehicle } from '../types';
import { formatINR } from '../utils/format';

interface VehicleCardProps {
  vehicle: Vehicle;
  index?: number;
}

const STATUS_BADGE_MAP: Record<Vehicle['availability_status'], string> = {
  Available: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Limited: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  Booked: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
  Maintenance: 'bg-zinc-500/20 text-zinc-300 border-zinc-400/30',
};

export function VehicleCard({ vehicle, index = 0 }: VehicleCardProps) {
  const unavailable = vehicle.availability_status === 'Maintenance';

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      className="group cwa-card-dark rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-[#FF6B35]/50 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/50"
    >
      <div>
        {/* Image Frame */}
        <Link to={`/vehicles/${vehicle.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-[#101114]">
          <img
            src={vehicle.image_url}
            alt={`${vehicle.brand} ${vehicle.name} ${vehicle.year}`}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#191B20] via-transparent to-black/30 opacity-85" />

          {/* Top Pills */}
          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase tracking-wider bg-[#101114]/85 text-[#C5C9D0] border border-white/10 backdrop-blur-sm">
              {vehicle.category}
            </span>
            <span
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border backdrop-blur-sm ${
                STATUS_BADGE_MAP[vehicle.availability_status]
              }`}
            >
              {vehicle.availability_status}
            </span>
          </div>

          {/* Year & Demo Sample Pill */}
          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs">
            <span className="text-[#C5C9D0] font-medium">{vehicle.year} Edition</span>
            {vehicle.is_sample_data && (
              <span className="px-2 py-0.5 rounded bg-black/70 text-[10px] tracking-wide uppercase text-[#A1A5AD] border border-white/10">
                Sample Rate
              </span>
            )}
          </div>
        </Link>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#A1A5AD]">
                {vehicle.brand}
              </p>
              <Link
                to={`/vehicles/${vehicle.slug}`}
                className="font-display text-xl font-bold text-white group-hover:text-[#FF6B35] transition-colors line-clamp-1"
              >
                {vehicle.name}
              </Link>
              <p className="text-xs text-[#A1A5AD] mt-0.5">{vehicle.model}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-display text-xl font-bold text-white">
                {formatINR(vehicle.price_per_day)}
              </p>
              <p className="text-[11px] text-[#A1A5AD]">per day</p>
            </div>
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 gap-y-2.5 gap-x-3 pt-3 border-t border-white/10 text-xs text-[#C5C9D0]">
            <div className="flex items-center gap-2">
              <Settings2 className="w-3.5 h-3.5 text-[#FF6B35] shrink-0" />
              <span>{vehicle.transmission}</span>
            </div>
            <div className="flex items-center gap-2">
              <Fuel className="w-3.5 h-3.5 text-[#FF6B35] shrink-0" />
              <span>{vehicle.fuel_type}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-[#FF6B35] shrink-0" />
              <span>{vehicle.seats} Seats</span>
            </div>
            <div className="flex items-center gap-2">
              <Snowflake className="w-3.5 h-3.5 text-[#FF6B35] shrink-0" />
              <span>{vehicle.ac_available ? 'Climate AC' : 'Standard'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 pb-5 pt-1 flex items-center gap-3">
        <Link
          to={`/vehicles/${vehicle.slug}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-white/15 text-xs font-semibold text-[#C5C9D0] hover:text-white hover:border-white/35 transition-colors"
        >
          View Details
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          to={unavailable ? `/vehicles/${vehicle.slug}` : `/booking?vehicle=${vehicle.slug}`}
          className={`flex-1 py-2.5 px-3 text-xs ${
            unavailable
              ? 'inline-flex items-center justify-center rounded-lg bg-white/10 text-[#A1A5AD] cursor-not-allowed'
              : 'cwa-btn-primary'
          }`}
        >
          {unavailable ? 'In Service' : 'Book Now'}
        </Link>
      </div>
    </motion.article>
  );
}

