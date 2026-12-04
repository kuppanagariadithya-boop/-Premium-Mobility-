export const BUSINESS_CONFIG = {
  brandName: 'CODE WITH ADITHYA',
  shortName: 'Code with Adithya',
  tagline: 'Drive Your Journey. Experience the Freedom.',
  altTagline: 'Your Journey Deserves a Better Drive.',
  phone: import.meta.env.VITE_BUSINESS_PHONE || '+91 00000 00000 (Configurable)',
  email: import.meta.env.VITE_BUSINESS_EMAIL || 'concierge@codewithadithya.example',
  whatsappNumber: import.meta.env.VITE_BUSINESS_WHATSAPP || '910000000000',
  address:
    import.meta.env.VITE_BUSINESS_ADDRESS ||
    'Configurable Showroom Address, Chennai, Tamil Nadu, India',
  operatingHours:
    import.meta.env.VITE_BUSINESS_HOURS || 'Mon - Sun: 08:00 AM - 09:00 PM',
  mapsQuery: import.meta.env.VITE_MAPS_QUERY || 'Chennai,Tamil Nadu,India',
  socials: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    linkedin: 'https://linkedin.com',
    youtube: 'https://youtube.com',
  },
  pickupLocations: [
    'Chennai International Airport (MAA)',
    'Chennai Central Concierge Hub',
    'OMR IT Corridor Lounge',
    'Bengaluru Kempegowda Airport (BLR)',
    'Coimbatore City Pickup Point',
    'Custom Doorstep Delivery (City Limits)',
  ],
};

export function getWhatsAppUrl(prefillMessage: string): string {
  const cleanDigits = BUSINESS_CONFIG.whatsappNumber.replace(/\D/g, '');
  const encoded = encodeURIComponent(prefillMessage);
  return `https://wa.me/${cleanDigits}?text=${encoded}`;
}

