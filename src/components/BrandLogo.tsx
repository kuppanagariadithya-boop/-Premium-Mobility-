import { Link } from 'react-router-dom';

interface BrandLogoProps {
  compact?: boolean;
  to?: string;
}

export function BrandLogo({ compact = false, to = '/' }: BrandLogoProps) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-3 group focus:outline-none"
      aria-label="Code with Adithya Home"
    >
      <span className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-[#191B20] border border-[#C5C9D0]/20 group-hover:border-[#FF6B35]/60 transition-colors">
        <svg
          width="24"
          height="24"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:scale-105"
        >
          <path
            d="M5 22L12.5 8H19.5L27 22"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 17.5H22.5"
            stroke="#FF6B35"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="16" cy="23.5" r="2" fill="#FF6B35" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-sm sm:text-base font-bold tracking-[0.12em] text-white uppercase">
            Code with Adithya
          </span>
          <span className="text-[10px] tracking-[0.22em] text-[#A1A5AD] uppercase mt-1">
            Automotive Rentals
          </span>
        </span>
      )}
    </Link>
  );
}

