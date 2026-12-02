import { Link } from 'react-router-dom';
import { BedDouble, Bath, Maximize2, MapPin } from 'lucide-react';
import { formatArea, formatINRPrice } from '../utils/formatters';

export default function PropertyCard({ property }) {
  return (
    <Link
      to={`/properties/${property.id}`}
      className="group block bg-white border border-[#E5E7EB] hover:border-[#C5CCD4] transition-colors duration-300"
    >
      {/* Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#F3F4F6]">
        <img
          src={property.images[0]}
          alt={`${property.title} in ${property.location}, Chennai`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="bg-white/95 text-[#14171A] text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1">
            {property.listingType}
          </span>
          {property.badge && (
            <span className="bg-[#14171A]/85 text-white text-[11px] font-medium tracking-[0.04em] px-2.5 py-1">
              {property.badge}
            </span>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3 mb-1.5">
          <p className="text-[20px] font-semibold tracking-[-0.01em] text-[#14171A]">
            {formatINRPrice(property.price, property.listingType)}
          </p>
          <span className="text-[12px] font-medium text-[#2D537E] uppercase tracking-[0.06em]">
            {property.propertyType}
          </span>
        </div>

        <h3 className="text-[18px] font-medium text-[#14171A] group-hover:text-[#2D537E] transition-colors line-clamp-1 mb-1.5">
          {property.title}
        </h3>

        <p className="flex items-center gap-1.5 text-[13.5px] text-[#525860] mb-4">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-[#767D86]" />
          <span className="truncate">
            {property.neighborhood}, {property.location}, Chennai
          </span>
        </p>

        <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between text-[13px] text-[#4A5058]">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="w-4 h-4 text-[#767D86]" />
            {property.bedrooms} Beds
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="w-4 h-4 text-[#767D86]" />
            {property.bathrooms} Baths
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Maximize2 className="w-3.5 h-3.5 text-[#767D86]" />
            {formatArea(property.areaSqFt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
