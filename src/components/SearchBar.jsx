import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Home, IndianRupee } from 'lucide-react';
import { CHENNAI_NEIGHBORHOODS, PROPERTY_TYPES } from '../data/properties';

const BUY_PRICE_RANGES = [
  { label: 'Any Price', value: '' },
  { label: 'Up to ₹ 3 Cr', value: '0-30000000' },
  { label: '₹ 3 Cr – ₹ 7 Cr', value: '30000000-70000000' },
  { label: '₹ 7 Cr – ₹ 15 Cr', value: '70000000-150000000' },
  { label: 'Above ₹ 15 Cr', value: '150000000-' },
];

const RENT_PRICE_RANGES = [
  { label: 'Any Rent', value: '' },
  { label: 'Up to ₹ 1 L / mo', value: '0-100000' },
  { label: '₹ 1 L – ₹ 2 L / mo', value: '100000-200000' },
  { label: 'Above ₹ 2 L / mo', value: '200000-' },
];

export default function SearchBar() {
  const navigate = useNavigate();
  const [listingType, setListingType] = useState('Buy');
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [priceRange, setPriceRange] = useState('');

  const priceOptions = listingType === 'Buy' ? BUY_PRICE_RANGES : RENT_PRICE_RANGES;

  const handleListingChange = (type) => {
    setListingType(type);
    setPriceRange('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('listing', listingType);
    if (location.trim()) params.set('location', location.trim());
    if (propertyType) params.set('type', propertyType);
    if (priceRange) params.set('price', priceRange);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-4xl">
      {/* Buy / Rent Tabs */}
      <div className="inline-flex bg-white/95 border-b border-[#E5E7EB]">
        {['Buy', 'Rent'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => handleListingChange(tab)}
            className={`px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
              listingType === tab
                ? 'bg-white text-[#2D537E] border-b-2 border-[#2D537E]'
                : 'bg-[#F3F4F6]/90 text-[#525860] hover:text-[#14171A]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Filter Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E5E7EB] shadow-xl grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB]"
      >
        {/* Location */}
        <div className="md:col-span-4 px-4 py-3.5 flex items-center gap-3">
          <MapPin className="w-4 h-4 text-[#2D537E] shrink-0" />
          <div className="w-full">
            <label
              htmlFor="hero-location"
              className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#767D86]"
            >
              Location
            </label>
            <input
              id="hero-location"
              type="text"
              list="chennai-neighborhoods"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Adyar, Boat Club, ECR..."
              className="w-full text-[14px] text-[#14171A] placeholder-[#9CA3AF] bg-transparent focus:outline-none mt-0.5"
            />
            <datalist id="chennai-neighborhoods">
              {CHENNAI_NEIGHBORHOODS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Property Type */}
        <div className="md:col-span-3 px-4 py-3.5 flex items-center gap-3">
          <Home className="w-4 h-4 text-[#2D537E] shrink-0" />
          <div className="w-full">
            <label
              htmlFor="hero-type"
              className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#767D86]"
            >
              Property Type
            </label>
            <select
              id="hero-type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full text-[14px] text-[#14171A] bg-transparent focus:outline-none mt-0.5 cursor-pointer"
            >
              <option value="">All Types</option>
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Price Range */}
        <div className="md:col-span-3 px-4 py-3.5 flex items-center gap-3">
          <IndianRupee className="w-4 h-4 text-[#2D537E] shrink-0" />
          <div className="w-full">
            <label
              htmlFor="hero-price"
              className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#767D86]"
            >
              Price Range
            </label>
            <select
              id="hero-price"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="w-full text-[14px] text-[#14171A] bg-transparent focus:outline-none mt-0.5 cursor-pointer"
            >
              {priceOptions.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit */}
        <div className="md:col-span-2 p-2 flex items-stretch">
          <button
            type="submit"
            className="w-full bg-[#2D537E] hover:bg-[#213E60] text-white text-[14px] font-medium px-4 py-3 md:py-0 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </div>
      </form>
    </div>
  );
}
