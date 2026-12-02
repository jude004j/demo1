import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import EstateXLogo from '../assets/EstateXLogo';

const NAV_ITEMS = [
  { label: 'Buy', to: '/properties?listing=Buy', matchListing: 'Buy' },
  { label: 'Rent', to: '/properties?listing=Rent', matchListing: 'Rent' },
  { label: 'Sell', to: '/contact?intent=sell', matchIntent: 'sell' },
  { label: 'About', to: '/about', matchPath: '/about' },
  { label: 'Contact', to: '/contact', matchPath: '/contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const currentListing = params.get('listing');
  const currentIntent = params.get('intent');

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const isActive = (item) => {
    if (item.matchListing) {
      return location.pathname === '/properties' && currentListing === item.matchListing;
    }
    if (item.matchIntent) {
      return location.pathname === '/contact' && currentIntent === item.matchIntent;
    }
    if (item.matchPath === '/contact') {
      return location.pathname === '/contact' && currentIntent !== 'sell';
    }
    return location.pathname === item.matchPath;
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-[72px] flex items-center justify-between">
        <Link to="/" aria-label="EstateX Home" className="focus:outline-none">
          <EstateXLogo />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`text-[14px] font-medium tracking-[0.01em] transition-colors duration-200 py-1 border-b-2 ${
                  active
                    ? 'text-[#2D537E] border-[#2D537E]'
                    : 'text-[#14171A] border-transparent hover:text-[#2D537E]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link
            to="/properties"
            className="text-[13px] font-medium text-[#14171A] border border-[#D1D5DB] hover:border-[#14171A] px-4 py-2 transition-colors duration-200"
          >
            All Listings
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 -mr-2 text-[#14171A] hover:text-[#2D537E] transition-colors"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#E5E7EB] px-5 py-6">
          <nav className="flex flex-col space-y-4" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`text-[16px] font-medium py-1.5 transition-colors ${
                    active ? 'text-[#2D537E]' : 'text-[#14171A] hover:text-[#2D537E]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-3 border-t border-[#E5E7EB]">
              <Link
                to="/properties"
                className="block w-full text-center text-[14px] font-medium text-white bg-[#2D537E] hover:bg-[#213E60] py-3 transition-colors"
              >
                Explore All Properties
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
