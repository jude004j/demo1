import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import { PROPERTIES as FALLBACK_PROPERTIES, PROPERTY_TYPES } from '../data/properties';
import { apiFetch } from '../services/api';

const BUY_PRICES = [
  { label: 'Any Price', value: '' },
  { label: 'Up to ₹ 3 Cr', value: '0-30000000' },
  { label: '₹ 3 Cr – ₹ 7 Cr', value: '30000000-70000000' },
  { label: '₹ 7 Cr – ₹ 15 Cr', value: '70000000-150000000' },
  { label: 'Above ₹ 15 Cr', value: '150000000-' },
];

const RENT_PRICES = [
  { label: 'Any Rent', value: '' },
  { label: 'Up to ₹ 1 L / mo', value: '0-100000' },
  { label: '₹ 1 L – ₹ 2 L / mo', value: '100000-200000' },
  { label: 'Above ₹ 2 L / mo', value: '200000-' },
];

const BEDROOM_OPTIONS = [
  { label: 'Any Beds', value: '' },
  { label: '2+ Beds', value: '2' },
  { label: '3+ Beds', value: '3' },
  { label: '4+ Beds', value: '4' },
  { label: '5+ Beds', value: '5' },
];

const SORT_OPTIONS = [
  { label: 'Featured First', value: 'featured' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Area: Largest First', value: 'area-desc' },
];

export default function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const listing = searchParams.get('listing') || 'All';
  const locationQuery = searchParams.get('location') || '';
  const propertyType = searchParams.get('type') || '';
  const priceRange = searchParams.get('price') || '';
  const minBeds = searchParams.get('beds') || '';
  const sortBy = searchParams.get('sort') || 'featured';

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || (key === 'sort' && value === 'featured')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key === 'listing') {
      next.delete('price');
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const priceOptions = useMemo(() => {
    if (listing === 'Rent') return RENT_PRICES;
    if (listing === 'Buy') return BUY_PRICES;
    return [
      { label: 'Any Price', value: '' },
      ...RENT_PRICES.slice(1),
      ...BUY_PRICES.slice(1),
    ];
  }, [listing]);

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = new URLSearchParams();
    if (listing && listing !== 'All') query.set('listing', listing);
    if (locationQuery.trim()) query.set('location', locationQuery.trim());
    if (propertyType) query.set('type', propertyType);
    if (priceRange) query.set('price', priceRange);
    if (minBeds) query.set('beds', minBeds);
    if (sortBy) query.set('sort', sortBy);

    apiFetch(`/api/properties?${query.toString()}`)
      .then((data) => {
        if (active) setProperties(data.properties || []);
      })
      .catch(() => {
        // Fallback client filter only if backend is unreachable
        if (!active) return;
        let minPrice = null;
        let maxPrice = null;
        if (priceRange) {
          const [minStr, maxStr] = priceRange.split('-');
          minPrice = minStr ? Number(minStr) : null;
          maxPrice = maxStr ? Number(maxStr) : null;
        }
        const q = locationQuery.trim().toLowerCase();
        const fallbackFiltered = FALLBACK_PROPERTIES.filter((p) => {
          if (listing !== 'All' && p.listingType !== listing) return false;
          if (q && !`${p.location} ${p.neighborhood} ${p.address} ${p.title}`.toLowerCase().includes(q)) return false;
          if (propertyType && p.propertyType !== propertyType) return false;
          if (minPrice !== null && p.price < minPrice) return false;
          if (maxPrice !== null && p.price > maxPrice) return false;
          if (minBeds && p.bedrooms < Number(minBeds)) return false;
          return true;
        });
        setProperties(fallbackFiltered);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [listing, locationQuery, propertyType, priceRange, minBeds, sortBy]);

  const filteredProperties = properties;

  const hasActiveFilters =
    listing !== 'All' ||
    locationQuery !== '' ||
    propertyType !== '' ||
    priceRange !== '' ||
    minBeds !== '';

  return (
    <div className="bg-white min-h-[75vh]">
      {/* Page Header */}
      <section className="border-b border-[#E5E7EB] bg-[#F7F8F9] py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-2.5">
            Chennai Portfolio
          </p>
          <h1 className="text-[36px] sm:text-[44px] leading-[1.12] text-[#14171A] mb-3">
            {listing === 'Buy'
              ? 'Residences for Sale in Chennai'
              : listing === 'Rent'
              ? 'Residences for Lease in Chennai'
              : 'All Curated Properties'}
          </h1>
          <p className="text-[15.5px] text-[#525860] max-w-2xl">
            Filter verified villas, apartments, penthouses, and independent residences across
            Chennai’s premier residential neighborhoods.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="border-b border-[#E5E7EB] bg-white sticky top-[72px] z-30">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3.5">
            {/* Buy / Rent / All Segmented Filter */}
            <div className="inline-flex border border-[#D1D5DB] shrink-0 self-start">
              {['All', 'Buy', 'Rent'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateFilter('listing', mode)}
                  className={`px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                    listing === mode
                      ? 'bg-[#14171A] text-white'
                      : 'bg-white text-[#4A5058] hover:text-[#14171A]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Search by Location */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#767D86] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => updateFilter('location', e.target.value)}
                placeholder="Search neighborhood (e.g. Adyar, Boat Club, ECR)..."
                aria-label="Search by location"
                className="w-full pl-10 pr-4 py-2 text-[13.5px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none text-[#14171A] placeholder-[#9CA3AF]"
              />
            </div>

            {/* Dropdown Filters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:flex lg:items-center">
              <select
                value={propertyType}
                onChange={(e) => updateFilter('type', e.target.value)}
                aria-label="Filter by property type"
                className="px-3 py-2 text-[13.5px] border border-[#D1D5DB] bg-white text-[#14171A] focus:border-[#2D537E] focus:outline-none cursor-pointer"
              >
                <option value="">All Types</option>
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>

              <select
                value={priceRange}
                onChange={(e) => updateFilter('price', e.target.value)}
                aria-label="Filter by price range"
                className="px-3 py-2 text-[13.5px] border border-[#D1D5DB] bg-white text-[#14171A] focus:border-[#2D537E] focus:outline-none cursor-pointer"
              >
                {priceOptions.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                value={minBeds}
                onChange={(e) => updateFilter('beds', e.target.value)}
                aria-label="Filter by bedrooms"
                className="px-3 py-2 text-[13.5px] border border-[#D1D5DB] bg-white text-[#14171A] focus:border-[#2D537E] focus:outline-none cursor-pointer"
              >
                {BEDROOM_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => updateFilter('sort', e.target.value)}
                aria-label="Sort properties"
                className="px-3 py-2 text-[13.5px] border border-[#D1D5DB] bg-white text-[#14171A] focus:border-[#2D537E] focus:outline-none cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex items-center justify-between gap-4 mb-8">
            <p className="text-[14px] text-[#525860] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#2D537E]" />
              <span>
                Showing <strong className="text-[#14171A]">{filteredProperties.length}</strong>{' '}
                {filteredProperties.length === 1 ? 'residence' : 'residences'}
              </span>
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#2D537E] hover:text-[#213E60] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((n) => (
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
          ) : filteredProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProperties.map((property) => (
                <PropertyCard key={property.id || property._id} property={property} />
              ))}
            </div>
          ) : (
            <div className="border border-[#E5E7EB] bg-[#F7F8F9] py-16 px-6 text-center max-w-xl mx-auto">
              <h2 className="text-[24px] text-[#14171A] mb-2">
                No matching residences found
              </h2>
              <p className="text-[14.5px] text-[#525860] mb-6">
                Try broadening your price range, bedroom requirement, or neighborhood search to view
                more curated Chennai listings.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 bg-[#2D537E] hover:bg-[#213E60] text-white text-[14px] font-medium px-5 py-2.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Show All Properties
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
