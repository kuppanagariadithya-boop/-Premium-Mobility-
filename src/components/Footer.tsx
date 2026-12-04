import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, MessageCircle, Instagram, Facebook, Linkedin, Youtube } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { BUSINESS_CONFIG, getWhatsAppUrl } from '../config/business';

export function Footer() {
  return (
    <footer className="bg-[#0B0C0E] border-t border-white/10 text-[#A1A5AD]">
      <div className="cwa-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand */}
          <div className="space-y-5">
            <BrandLogo />
            <p className="text-sm leading-relaxed text-[#A1A5AD]">
              Premium cars. Memorable journeys. Exceptional experiences.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { name: 'Instagram', href: BUSINESS_CONFIG.socials.instagram, icon: Instagram },
                { name: 'Facebook', href: BUSINESS_CONFIG.socials.facebook, icon: Facebook },
                { name: 'LinkedIn', href: BUSINESS_CONFIG.socials.linkedin, icon: Linkedin },
                { name: 'YouTube', href: BUSINESS_CONFIG.socials.youtube, icon: Youtube },
              ].map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.name}
                  className="h-9 w-9 rounded-lg bg-[#191B20] border border-white/10 flex items-center justify-center text-[#C5C9D0] hover:text-white hover:border-[#FF6B35] transition-colors"
                >
                  <s.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-5">
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm">
              <li><Link to="/" className="hover:text-[#FF6B35] transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#FF6B35] transition-colors">About Us</Link></li>
              <li><Link to="/fleet" className="hover:text-[#FF6B35] transition-colors">Our Fleet</Link></li>
              <li><Link to="/services" className="hover:text-[#FF6B35] transition-colors">Services</Link></li>
              <li><Link to="/contact" className="hover:text-[#FF6B35] transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Column 3: Our Services */}
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-5">
              Our Services
            </h3>
            <ul className="space-y-3 text-sm">
              <li><Link to="/services#self-drive" className="hover:text-[#FF6B35] transition-colors">Self Drive Rentals</Link></li>
              <li><Link to="/services#luxury" className="hover:text-[#FF6B35] transition-colors">Luxury Car Rentals</Link></li>
              <li><Link to="/services#suv" className="hover:text-[#FF6B35] transition-colors">SUV Rentals</Link></li>
              <li><Link to="/services#corporate" className="hover:text-[#FF6B35] transition-colors">Corporate Rentals</Link></li>
              <li><Link to="/services#long-term" className="hover:text-[#FF6B35] transition-colors">Long-Term Rentals</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact Information */}
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-5">
              Contact Information
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#FF6B35] mt-0.5 shrink-0" />
                <span>{BUSINESS_CONFIG.phone}</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#FF6B35] mt-0.5 shrink-0" />
                <a href={`mailto:${BUSINESS_CONFIG.email}`} className="hover:text-white transition-colors break-all">
                  {BUSINESS_CONFIG.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#FF6B35] mt-0.5 shrink-0" />
                <span>{BUSINESS_CONFIG.address}</span>
              </li>
              <li className="pt-1">
                <a
                  href={getWhatsAppUrl('Hello Code with Adithya, I would like to inquire about a car rental.')}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#191B20] border border-white/10 text-xs font-semibold text-white hover:border-[#FF6B35] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#FF6B35]" />
                  WhatsApp Concierge
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="cwa-container py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A1A5AD]">
          <p>Copyright © 2026 Code with Adithya. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

