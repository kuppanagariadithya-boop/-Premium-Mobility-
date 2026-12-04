import type { Vehicle } from '../types';
import { VehicleCard } from './VehicleCard';

interface VehicleGridProps {
  vehicles: Vehicle[];
  loading?: boolean;
  emptyMessage?: string;
}

export function VehicleGrid({
  vehicles,
  loading = false,
  emptyMessage = 'No vehicles matched your selected filters.',
}: VehicleGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="cwa-card-dark rounded-xl overflow-hidden animate-pulse"
          >
            <div className="aspect-[16/10] bg-white/5" />
            <div className="p-5 space-y-3">
              <div className="h-4 w-24 bg-white/10 rounded" />
              <div className="h-6 w-48 bg-white/10 rounded" />
              <div className="h-16 bg-white/5 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="cwa-card-dark rounded-xl p-12 text-center space-y-3">
        <p className="font-display text-lg font-semibold text-white">{emptyMessage}</p>
        <p className="text-sm text-[#A1A5AD]">
          Try clearing filters or selecting another vehicle category.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {vehicles.map((vehicle, index) => (
        <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} />
      ))}
    </div>
  );
}

