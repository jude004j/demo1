import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import PropertyCard from '../components/PropertyCard';
import WhyEstateX from '../components/WhyEstateX';
import CTASection from '../components/CTASection';
import { PROPERTIES as FALLBACK_PROPERTIES } from '../data/properties';
import { CHENNAI_LOCATIONS } from '../data/locations';
import { apiFetch } from '../services/api';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=85';

export default function HomePage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch('/api/properties')
      .then((data) => {
        if (active) setProperties(data.properties || []);
      })
      .catch(() => {
        if (active) setProperties(FALLBACK_PROPERTIES);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featuredProperties = properties.filter((p) => p.featured).slice(0, 6);
  const displayProperties =
    featuredProperties.length > 0 ? featuredProperties : properties.slice(0, 6);

  const locationCount = (locName) =>
    properties.filter(
      (p) => p.location.toLowerCase() === locName.toLowerCase()
    ).length;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[540px] lg:min-h-[620px] flex items-center bg-[#14171A]">
        <img
          src={HERO_IMAGE}
          alt="Modern sunlit architectural residence with landscaped courtyard"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#14171A]/45" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 py-16 lg:py-24">
          <div className="max-w-3xl mb-10">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/85 mb-4">
              Chennai Residential Brokerage
            </p>
            <h1 className="text-[40px] sm:text-[54px] lg:text-[62px] leading-[1.08] text-white font-normal mb-5">
              Find a place that feels like home.
            </h1>
            <p className="text-[16px] sm:text-[17.5px] leading-relaxed text-white/90 max-w-xl">
              Curated villas, sea-facing residences, and architectural homes across
              Chennai’s most sought-after neighborhoods.
            </p>
          </div>

          <SearchBar />
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-2.5">
                Featured Portfolio
              </p>
              <h2 className="text-[32px] sm:text-[38px] leading-[1.15] text-[#14171A]">
                Curated Chennai Residences
              </h2>
            </div>

            <Link
              to="/properties"
              className="inline-flex items-center gap-2 text-[14px] font-medium text-[#2D537E] hover:text-[#213E60] transition-colors"
            >
              View all listings
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="border border-[#E5E7EB] bg-white animate-pulse">
                  <div className="aspect-[16/10] bg-[#F3F4F6]" />
                  <div className="p-6 space-y-3">
                    <div className="h-5 w-1/3 bg-[#E5E7EB]" />
                    <div className="h-5 w-3/4 bg-[#E5E7EB]" />
                    <div className="h-4 w-1/2 bg-[#F3F4F6]" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayProperties.map((property) => (
                <PropertyCard key={property.id || property._id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Explore Popular Locations */}
      <section className="py-20 lg:py-24 bg-white border-t border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="max-w-xl">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-2.5">
                Neighborhood Guides
              </p>
              <h2 className="text-[32px] sm:text-[38px] leading-[1.15] text-[#14171A]">
                Explore Popular Locations
              </h2>
            </div>
            <p className="text-[14.5px] text-[#525860] max-w-sm">
              From leafy heritage avenues in central Chennai to coastal retreats along East Coast Road.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {CHENNAI_LOCATIONS.map((loc) => {
              const count = locationCount(loc.name);
              return (
                <Link
                  key={loc.name}
                  to={`/properties?location=${encodeURIComponent(loc.name)}`}
                  className="group block border border-[#E5E7EB] hover:border-[#C5CCD4] bg-white transition-colors"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#F3F4F6]">
                    <img
                      src={loc.image}
                      alt={`${loc.name}, Chennai`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5 sm:p-6 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2D537E] mb-1">
                        {loc.area}
                      </p>
                      <h3 className="text-[20px] font-medium text-[#14171A] group-hover:text-[#2D537E] transition-colors mb-1.5">
                        {loc.name}
                      </h3>
                      <p className="text-[13.5px] leading-relaxed text-[#525860] mb-3">
                        {loc.description}
                      </p>
                      <p className="text-[12.5px] font-medium text-[#14171A]">
                        {count} {count === 1 ? 'Residence' : 'Residences'} Available
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#767D86] group-hover:text-[#2D537E] shrink-0 mt-1 transition-colors" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose EstateX */}
      <WhyEstateX />

      {/* Call to Action */}
      <CTASection />
    </div>
  );
}
