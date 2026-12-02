import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react';
import EstateXLogo from '../assets/EstateXLogo';
import { ESTATEX_CONFIG } from '../data/config';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function Footer() {
  const whatsappUrl = buildWhatsAppUrl(
    'Hello EstateX, I would like to connect with an advisor regarding Chennai properties.'
  );

  return (
    <footer className="bg-[#14171A] text-white border-t border-[#262B31]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" aria-label="EstateX Home" className="inline-block">
              <EstateXLogo inverted />
            </Link>
            <p className="text-[14px] leading-relaxed text-[#A1A8B0] max-w-sm">
              A private residential brokerage curating architectural homes, sea-facing
              apartments, and coastal villas across Chennai’s finest neighborhoods.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[13px] font-medium text-white border border-white/25 hover:border-white px-4 py-2.5 transition-colors"
            >
              Chat on WhatsApp
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#8E96A0]">
              Explore
            </h3>
            <ul className="space-y-3 text-[14px] text-[#D1D5DB]">
              <li>
                <Link to="/properties?listing=Buy" className="hover:text-white transition-colors">
                  Buy a Home
                </Link>
              </li>
              <li>
                <Link to="/properties?listing=Rent" className="hover:text-white transition-colors">
                  Rent a Residence
                </Link>
              </li>
              <li>
                <Link to="/contact?intent=sell" className="hover:text-white transition-colors">
                  Sell with EstateX
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors text-[#93B4D8]">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Chennai Neighborhoods */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#8E96A0]">
              Chennai Enclaves
            </h3>
            <ul className="space-y-3 text-[14px] text-[#D1D5DB]">
              {[
                'Boat Club Road',
                'Adyar',
                'Besant Nagar',
                'Nungambakkam',
                'ECR',
                'Anna Nagar',
              ].map((neighborhood) => (
                <li key={neighborhood}>
                  <Link
                    to={`/properties?location=${encodeURIComponent(neighborhood)}`}
                    className="hover:text-white transition-colors"
                  >
                    {neighborhood}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Office Details */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#8E96A0]">
              Chennai Office
            </h3>
            <ul className="space-y-3.5 text-[14px] text-[#D1D5DB]">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-1 shrink-0 text-[#93B4D8]" />
                <span className="leading-relaxed">{ESTATEX_CONFIG.officeAddress}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 shrink-0 text-[#93B4D8]" />
                <a
                  href={`tel:${ESTATEX_CONFIG.phoneDisplay.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors"
                >
                  {ESTATEX_CONFIG.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 shrink-0 text-[#93B4D8]" />
                <a
                  href={`mailto:${ESTATEX_CONFIG.email}`}
                  className="hover:text-white transition-colors"
                >
                  {ESTATEX_CONFIG.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#8E96A0]">
          <p>© {new Date().getFullYear()} EstateX Realty Advisory Pvt. Ltd. All rights reserved.</p>
          <p>Chennai, Tamil Nadu · RERA Registered Advisory</p>
        </div>
      </div>
    </footer>
  );
}
