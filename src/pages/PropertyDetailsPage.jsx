import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BedDouble,
  Bath,
  Maximize2,
  MapPin,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Phone,
  Mail,
  CalendarCheck,
  X,
} from 'lucide-react';
import { PROPERTIES as FALLBACK_PROPERTIES } from '../data/properties';
import { formatArea, formatINRPrice, isValidEmail, isValidPhone } from '../utils/formatters';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { apiFetch } from '../services/api';
import PropertyCard from '../components/PropertyCard';

const INITIAL_VISIT_FORM = {
  name: '',
  email: '',
  phone: '',
  date: '',
  timeSlot: '11:00 AM – 12:30 PM',
  notes: '',
};

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [similarProperties, setSimilarProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const viewedSlugRef = useRef(null);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [visitForm, setVisitForm] = useState(INITIAL_VISIT_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [visitSubmitted, setVisitSubmitted] = useState(false);

  useEffect(() => {
    setActiveImageIndex(0);
    setLightboxOpen(false);
    setVisitForm(INITIAL_VISIT_FORM);
    setFormErrors({});
    setSubmitError('');
    setVisitSubmitted(false);

    let active = true;
    setLoading(true);

    apiFetch(`/api/properties/${encodeURIComponent(id)}`)
      .then((data) => {
        if (!active) return;
        setProperty(data.property);
        setSimilarProperties(data.similarProperties || []);

        if (viewedSlugRef.current !== id) {
          viewedSlugRef.current = id;
          apiFetch(`/api/properties/${encodeURIComponent(id)}/view`, { method: 'POST' }).catch(
            () => {}
          );
        }
      })
      .catch(() => {
        if (!active) return;
        const fallback = FALLBACK_PROPERTIES.find((p) => p.id === id) || null;
        setProperty(fallback);
        setSimilarProperties(
          fallback
            ? FALLBACK_PROPERTIES.filter(
                (p) =>
                  p.id !== fallback.id &&
                  (p.listingType === fallback.listingType ||
                    p.propertyType === fallback.propertyType)
              ).slice(0, 3)
            : []
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14 animate-pulse space-y-8">
        <div className="aspect-[16/9] max-h-[480px] bg-[#F3F4F6] w-full" />
        <div className="h-8 w-1/2 bg-[#E5E7EB]" />
        <div className="h-5 w-1/3 bg-[#F3F4F6]" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-28 text-center">
        <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-3">
          Listing Unavailable
        </p>
        <h1 className="text-[36px] text-[#14171A] mb-4">Property not found</h1>
        <p className="text-[15.5px] text-[#525860] mb-8">
          The residence you are looking for may have been leased, sold, or moved.
        </p>
        <Link
          to="/properties"
          className="inline-flex items-center gap-2 bg-[#2D537E] hover:bg-[#213E60] text-white text-[14px] font-medium px-6 py-3 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Properties
        </Link>
      </div>
    );
  }

  const images = property.images;

  const whatsappLink = buildWhatsAppUrl(
    `Hello EstateX, I am interested in "${property.title}" (${property.location}, Chennai) listed at ${formatINRPrice(
      property.price,
      property.listingType
    )}. Could you share availability for a private viewing?`
  );

  const todayISO = new Date().toISOString().split('T')[0];

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleFieldChange = (field, value) => {
    setVisitForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleVisitSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!visitForm.name.trim() || visitForm.name.trim().length < 2) {
      errors.name = 'Please enter your full name.';
    }
    if (!isValidEmail(visitForm.email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!isValidPhone(visitForm.phone)) {
      errors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (!visitForm.date) {
      errors.date = 'Please select a preferred visit date.';
    } else if (visitForm.date < todayISO) {
      errors.date = 'Please select today or a future date.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setSubmitError('');
    setSubmitting(true);

    try {
      await apiFetch('/api/enquiries', {
        method: 'POST',
        body: {
          customerName: visitForm.name.trim(),
          customerEmail: visitForm.email.trim(),
          customerPhone: visitForm.phone.trim(),
          source: 'property_visit',
          inquiryType: `${property.listingType} Viewing Request`,
          propertyId: property._id || property.id,
          propertyTitle: property.title,
          preferredDate: visitForm.date,
          preferredTimeSlot: visitForm.timeSlot,
          preferredLocation: property.location,
          message: visitForm.notes.trim(),
        },
      });
      setVisitSubmitted(true);
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit visit request right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const specRows = [
    { label: 'Listing Type', value: property.listingType === 'Buy' ? 'For Sale' : 'For Lease' },
    { label: 'Property Type', value: property.propertyType },
    { label: 'Possession', value: property.specifications.possession },
    { label: 'Orientation / Facing', value: property.specifications.facing },
    { label: 'Flooring', value: property.specifications.flooring },
    { label: 'Parking', value: property.specifications.parking },
    { label: 'Furnishing', value: property.specifications.furnishing },
    { label: 'Year Built', value: property.specifications.yearBuilt },
    { label: 'RERA Reference', value: property.specifications.reraId },
  ];

  return (
    <div className="bg-white">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#E5E7EB] bg-[#F7F8F9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-3.5 flex items-center justify-between gap-4 text-[13px] text-[#525860]">
          <div className="flex items-center gap-2 overflow-hidden">
            <Link to="/properties" className="hover:text-[#14171A] inline-flex items-center gap-1.5 shrink-0">
              <ArrowLeft className="w-3.5 h-3.5" />
              Properties
            </Link>
            <span>/</span>
            <Link
              to={`/properties?location=${encodeURIComponent(property.location)}`}
              className="hover:text-[#14171A] shrink-0"
            >
              {property.location}
            </Link>
            <span>/</span>
            <span className="text-[#14171A] font-medium truncate">{property.title}</span>
          </div>
          <span className="hidden sm:inline-block text-[12px] uppercase tracking-[0.08em] font-semibold text-[#2D537E]">
            {property.listingType === 'Buy' ? 'For Sale' : 'For Lease'}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 lg:py-14">
        {/* Image Gallery */}
        <div className="mb-10 lg:mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Primary Image */}
            <div className="lg:col-span-9 relative aspect-[16/10] bg-[#F3F4F6] overflow-hidden group">
              <img
                src={images[activeImageIndex]}
                alt={`${property.title} — photo ${activeImageIndex + 1}`}
                onClick={() => setLightboxOpen(true)}
                className="w-full h-full object-cover cursor-zoom-in"
              />
              <button
                type="button"
                onClick={handlePrevImage}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-[#14171A] flex items-center justify-center border border-[#E5E7EB] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNextImage}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-[#14171A] flex items-center justify-center border border-[#E5E7EB] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3.5 right-3.5 bg-[#14171A]/80 text-white text-[12px] font-medium px-3 py-1">
                {activeImageIndex + 1} / {images.length}
              </div>
            </div>

            {/* Thumbnails */}
            <div className="lg:col-span-3 grid grid-cols-4 lg:grid-cols-1 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`relative aspect-[16/10] lg:aspect-[16/9] overflow-hidden border-2 transition-all cursor-pointer ${
                    idx === activeImageIndex
                      ? 'border-[#2D537E] opacity-100'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${property.title} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Two Column Details + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Core Info, Description, Amenities, Specifications */}
          <div className="lg:col-span-8 space-y-12">
            {/* Title & Key Metrics */}
            <div className="pb-8 border-b border-[#E5E7EB]">
              <div className="flex flex-wrap items-center gap-2.5 mb-3">
                <span className="bg-[#14171A] text-white text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1">
                  {property.listingType}
                </span>
                <span className="bg-[#F7F8F9] border border-[#E5E7EB] text-[#2D537E] text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1">
                  {property.propertyType}
                </span>
                {property.badge && (
                  <span className="text-[12px] font-medium text-[#525860]">
                    · {property.badge}
                  </span>
                )}
              </div>

              <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-4 mb-3">
                <h1 className="text-[32px] sm:text-[40px] leading-[1.15] text-[#14171A]">
                  {property.title}
                </h1>
                <p className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] text-[#14171A] shrink-0">
                  {formatINRPrice(property.price, property.listingType)}
                </p>
              </div>

              <p className="flex items-start gap-2 text-[15px] text-[#525860] mb-6">
                <MapPin className="w-4 h-4 text-[#2D537E] mt-1 shrink-0" />
                <span>{property.address}</span>
              </p>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E5E7EB]">
                <div>
                  <p className="text-[12px] uppercase tracking-[0.06em] text-[#767D86] mb-1">
                    Bedrooms
                  </p>
                  <p className="text-[18px] font-semibold text-[#14171A] inline-flex items-center gap-2">
                    <BedDouble className="w-5 h-5 text-[#2D537E]" />
                    {property.bedrooms}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] uppercase tracking-[0.06em] text-[#767D86] mb-1">
                    Bathrooms
                  </p>
                  <p className="text-[18px] font-semibold text-[#14171A] inline-flex items-center gap-2">
                    <Bath className="w-5 h-5 text-[#2D537E]" />
                    {property.bathrooms}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] uppercase tracking-[0.06em] text-[#767D86] mb-1">
                    Super Built-Up Area
                  </p>
                  <p className="text-[18px] font-semibold text-[#14171A] inline-flex items-center gap-2">
                    <Maximize2 className="w-4 h-4 text-[#2D537E]" />
                    {formatArea(property.areaSqFt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Editorial Description */}
            <div>
              <h2 className="text-[24px] text-[#14171A] mb-4">About This Residence</h2>
              <div className="space-y-4 text-[15.5px] leading-[1.75] text-[#4A5058]">
                {property.description.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Amenities */}
            <div className="pt-8 border-t border-[#E5E7EB]">
              <h2 className="text-[24px] text-[#14171A] mb-5">Key Amenities</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3.5 gap-x-8">
                {property.amenities.map((amenity) => (
                  <div key={amenity} className="flex items-center gap-3 text-[15px] text-[#14171A]">
                    <span className="w-5 h-5 bg-[#2D537E]/10 text-[#2D537E] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                    </span>
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Property Specifications */}
            <div className="pt-8 border-t border-[#E5E7EB]">
              <h2 className="text-[24px] text-[#14171A] mb-5">Property Specifications</h2>
              <div className="border border-[#E5E7EB] divide-y divide-[#E5E7EB]">
                {specRows.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-1 sm:grid-cols-12 px-5 py-3.5 text-[14.5px]"
                  >
                    <span className="sm:col-span-5 text-[#525860] font-medium">
                      {spec.label}
                    </span>
                    <span className="sm:col-span-7 text-[#14171A] font-medium mt-0.5 sm:mt-0">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Agent Card + WhatsApp + Schedule Visit Form */}
          <aside className="lg:col-span-4 space-y-8">
            {/* Agent Card */}
            <div className="border border-[#E5E7EB] bg-[#F7F8F9] p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#2D537E] mb-4">
                Listing Advisor
              </p>
              <div className="flex items-center gap-4 mb-5">
                <img
                  src={property.agent.avatar}
                  alt={property.agent.name}
                  className="w-14 h-14 object-cover border border-[#E5E7EB]"
                />
                <div>
                  <h3 className="text-[17px] font-semibold text-[#14171A]">
                    {property.agent.name}
                  </h3>
                  <p className="text-[13px] text-[#525860]">{property.agent.role}</p>
                </div>
              </div>

              <div className="space-y-2.5 text-[13.5px] text-[#4A5058] mb-6 pb-5 border-b border-[#E5E7EB]">
                <a
                  href={`tel:${property.agent.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2.5 hover:text-[#14171A] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#2D537E]" />
                  {property.agent.phone}
                </a>
                <a
                  href={`mailto:${property.agent.email}`}
                  className="flex items-center gap-2.5 hover:text-[#14171A] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#2D537E]" />
                  {property.agent.email}
                </a>
              </div>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#14171A] hover:bg-[#262B31] text-white text-[14px] font-medium py-3 px-4 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Enquire on WhatsApp
              </a>
            </div>

            {/* Schedule a Visit Form */}
            <div className="border border-[#E5E7EB] bg-white p-6">
              <h3 className="text-[21px] font-editorial text-[#14171A] mb-1.5">
                Schedule a Private Visit
              </h3>
              <p className="text-[13.5px] text-[#525860] mb-5">
                Select a convenient date and our advisor will coordinate your viewing.
              </p>

              {visitSubmitted ? (
                <div className="bg-[#F7F8F9] border border-[#2D537E]/30 p-5 space-y-3">
                  <div className="inline-flex items-center gap-2 text-[#2D537E] font-semibold text-[14px]">
                    <CalendarCheck className="w-5 h-5" />
                    Visit Request Confirmed
                  </div>
                  <p className="text-[13.5px] leading-relaxed text-[#4A5058]">
                    Thank you, <strong>{visitForm.name}</strong>. Your request to tour{' '}
                    <strong>{property.title}</strong> on{' '}
                    <strong>{visitForm.date}</strong> ({visitForm.timeSlot}) has been logged.{' '}
                    {property.agent.name} will reach out shortly on {visitForm.phone}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setVisitSubmitted(false);
                      setVisitForm(INITIAL_VISIT_FORM);
                    }}
                    className="text-[13px] font-medium text-[#2D537E] hover:underline cursor-pointer"
                  >
                    Schedule another time
                  </button>
                </div>
              ) : (
                <form onSubmit={handleVisitSubmit} noValidate className="space-y-4">
                  <div>
                    <label htmlFor="visit-name" className="block text-[12.5px] font-medium text-[#14171A] mb-1">
                      Full Name *
                    </label>
                    <input
                      id="visit-name"
                      type="text"
                      value={visitForm.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="Karthik Subramanian"
                      className="w-full px-3.5 py-2.5 text-[14px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none"
                    />
                    {formErrors.name && (
                      <p className="text-[12px] text-[#B91C1C] mt-1">{formErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="visit-email" className="block text-[12.5px] font-medium text-[#14171A] mb-1">
                      Email Address *
                    </label>
                    <input
                      id="visit-email"
                      type="email"
                      value={visitForm.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-[14px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none"
                    />
                    {formErrors.email && (
                      <p className="text-[12px] text-[#B91C1C] mt-1">{formErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="visit-phone" className="block text-[12.5px] font-medium text-[#14171A] mb-1">
                      Phone Number *
                    </label>
                    <input
                      id="visit-phone"
                      type="tel"
                      value={visitForm.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      placeholder="+91 98400 00000"
                      className="w-full px-3.5 py-2.5 text-[14px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none"
                    />
                    {formErrors.phone && (
                      <p className="text-[12px] text-[#B91C1C] mt-1">{formErrors.phone}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="visit-date" className="block text-[12.5px] font-medium text-[#14171A] mb-1">
                        Preferred Date *
                      </label>
                      <input
                        id="visit-date"
                        type="date"
                        min={todayISO}
                        value={visitForm.date}
                        onChange={(e) => handleFieldChange('date', e.target.value)}
                        className="w-full px-3 py-2.5 text-[13.5px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none"
                      />
                      {formErrors.date && (
                        <p className="text-[12px] text-[#B91C1C] mt-1">{formErrors.date}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="visit-slot" className="block text-[12.5px] font-medium text-[#14171A] mb-1">
                        Time Slot
                      </label>
                      <select
                        id="visit-slot"
                        value={visitForm.timeSlot}
                        onChange={(e) => handleFieldChange('timeSlot', e.target.value)}
                        className="w-full px-3 py-2.5 text-[13.5px] border border-[#D1D5DB] bg-white focus:border-[#2D537E] focus:outline-none"
                      >
                        <option>10:00 AM – 11:30 AM</option>
                        <option>11:00 AM – 12:30 PM</option>
                        <option>3:00 PM – 4:30 PM</option>
                        <option>5:00 PM – 6:30 PM</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="visit-notes" className="block text-[12.5px] font-medium text-[#14171A] mb-1">
                      Notes (Optional)
                    </label>
                    <textarea
                      id="visit-notes"
                      rows={2}
                      value={visitForm.notes}
                      onChange={(e) => handleFieldChange('notes', e.target.value)}
                      placeholder="Any specific questions or floor plan requests..."
                      className="w-full px-3.5 py-2 text-[14px] border border-[#D1D5DB] focus:border-[#2D537E] focus:outline-none resize-none"
                    />
                  </div>

                  {submitError && (
                    <p className="text-[12.5px] text-[#B91C1C] bg-red-50 border border-red-200 px-3 py-2">
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#2D537E] hover:bg-[#213E60] disabled:opacity-60 text-white text-[14px] font-medium py-3 px-4 transition-colors cursor-pointer"
                  >
                    {submitting ? 'Submitting Request...' : 'Request Private Viewing'}
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#E5E7EB]">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-2">
                  Continue Exploring
                </p>
                <h2 className="text-[30px] sm:text-[34px] text-[#14171A]">
                  Similar Residences in Chennai
                </h2>
              </div>
              <Link
                to="/properties"
                className="text-[14px] font-medium text-[#2D537E] hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {similarProperties.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#14171A]/95 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Property image gallery lightbox"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close gallery"
            className="absolute top-5 right-5 text-white/80 hover:text-white p-2 cursor-pointer"
          >
            <X className="w-7 h-7" />
          </button>

          <button
            type="button"
            onClick={handlePrevImage}
            aria-label="Previous image"
            className="absolute left-4 sm:left-8 text-white/80 hover:text-white p-2 cursor-pointer"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>

          <img
            src={images[activeImageIndex]}
            alt={`${property.title} full view ${activeImageIndex + 1}`}
            className="max-h-[85vh] max-w-[90vw] object-contain"
          />

          <button
            type="button"
            onClick={handleNextImage}
            aria-label="Next image"
            className="absolute right-4 sm:right-8 text-white/80 hover:text-white p-2 cursor-pointer"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>
      )}
    </div>
  );
}
