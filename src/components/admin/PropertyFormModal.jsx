import { useState, useEffect } from 'react';
import { X, Upload, Trash2, Star, Plus, AlertCircle } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { CHENNAI_NEIGHBORHOODS, PROPERTY_TYPES } from '../../data/properties';

const EMPTY_FORM = {
  title: '',
  listingType: 'Buy',
  propertyType: 'Apartment',
  status: 'Active',
  price: '',
  bedrooms: '3',
  bathrooms: '3',
  areaSqFt: '',
  location: 'Adyar',
  neighborhood: '',
  address: '',
  badge: '',
  featured: false,
  agent: '',
  descriptionText: '',
  amenitiesText: 'Covered Parking, 24/7 Security, Power Backup, Rainwater Harvesting',
  images: [],
  specifications: {
    possession: 'Ready to Move',
    facing: 'North-East',
    flooring: 'Italian Marble & Engineered Wood',
    parking: '2 Covered Bays',
    furnishing: 'Semi-Furnished',
    yearBuilt: '2024',
    reraId: '',
  },
};

const INPUT_CLASS =
  'w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-[4px] bg-white text-[#14171A] focus:border-[#2D537E] focus:outline-none';
const LABEL_CLASS = 'block text-[12px] font-medium text-[#3C424A] mb-1';

export default function PropertyFormModal({ isOpen, onClose, initialProperty, agents, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setServerError('');
    setImageUrlInput('');

    if (initialProperty) {
      setForm({
        title: initialProperty.title || '',
        listingType: initialProperty.listingType || 'Buy',
        propertyType: initialProperty.propertyType || 'Apartment',
        status: initialProperty.status || 'Active',
        price: String(initialProperty.price || ''),
        bedrooms: String(initialProperty.bedrooms ?? 3),
        bathrooms: String(initialProperty.bathrooms ?? 3),
        areaSqFt: String(initialProperty.areaSqFt || ''),
        location: initialProperty.location || 'Adyar',
        neighborhood: initialProperty.neighborhood || '',
        address: initialProperty.address || '',
        badge: initialProperty.badge || '',
        featured: Boolean(initialProperty.featured),
        agent: initialProperty.agent?._id || initialProperty.agent || '',
        descriptionText: Array.isArray(initialProperty.description)
          ? initialProperty.description.join('\n\n')
          : '',
        amenitiesText: Array.isArray(initialProperty.amenities)
          ? initialProperty.amenities.join(', ')
          : '',
        images: Array.isArray(initialProperty.images) ? [...initialProperty.images] : [],
        specifications: {
          possession: initialProperty.specifications?.possession || 'Ready to Move',
          facing: initialProperty.specifications?.facing || 'North-East',
          flooring: initialProperty.specifications?.flooring || 'Italian Marble',
          parking: initialProperty.specifications?.parking || '2 Covered Bays',
          furnishing: initialProperty.specifications?.furnishing || 'Semi-Furnished',
          yearBuilt: initialProperty.specifications?.yearBuilt || '2024',
          reraId: initialProperty.specifications?.reraId || '',
        },
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        agent: agents?.[0]?._id || '',
      });
    }
  }, [isOpen, initialProperty, agents]);

  if (!isOpen) return null;

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const setSpecField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      specifications: { ...prev.specifications, [key]: value },
    }));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingImages(true);
    setServerError('');

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append('images', file));
      const data = await apiFetch('/api/admin/uploads?folder=properties', {
        method: 'POST',
        auth: true,
        body: formData,
      });
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...(data.urls || [])],
      }));
      if (errors.images) setErrors((prev) => ({ ...prev, images: '' }));
    } catch (err) {
      setServerError(err.message || 'Image upload failed.');
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setImageUrlInput('');
    if (errors.images) setErrors((prev) => ({ ...prev, images: '' }));
  };

  const removeImage = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const makePrimaryImage = (idx) => {
    if (idx === 0) return;
    setForm((prev) => {
      const copy = [...prev.images];
      const [picked] = copy.splice(idx, 1);
      copy.unshift(picked);
      return { ...prev, images: copy };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!form.title.trim() || form.title.trim().length < 3) {
      nextErrors.title = 'Enter a property title (minimum 3 characters).';
    }
    if (!form.location.trim()) nextErrors.location = 'Location is required.';
    if (!form.address.trim() || form.address.trim().length < 5) {
      nextErrors.address = 'Full address is required.';
    }
    if (!Number(form.price) || Number(form.price) <= 0) {
      nextErrors.price = 'Enter a valid price in INR.';
    }
    if (!Number(form.areaSqFt) || Number(form.areaSqFt) < 100) {
      nextErrors.areaSqFt = 'Area must be at least 100 sq. ft.';
    }
    if (form.images.length === 0) {
      nextErrors.images = 'Upload or link at least one property image.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    setServerError('');

    const payload = {
      title: form.title.trim(),
      listingType: form.listingType,
      propertyType: form.propertyType,
      status: form.status,
      price: Number(form.price),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      areaSqFt: Number(form.areaSqFt),
      location: form.location.trim(),
      neighborhood: form.neighborhood.trim(),
      city: 'Chennai',
      address: form.address.trim(),
      badge: form.badge.trim(),
      featured: form.featured,
      agent: form.agent || null,
      images: form.images,
      description: form.descriptionText
        .split(/\n\n+/)
        .map((p) => p.trim())
        .filter(Boolean),
      amenities: form.amenitiesText
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      specifications: form.specifications,
    };

    try {
      if (initialProperty?._id) {
        await apiFetch(`/api/admin/properties/${initialProperty._id}`, {
          method: 'PUT',
          auth: true,
          body: payload,
        });
      } else {
        await apiFetch('/api/admin/properties', {
          method: 'POST',
          auth: true,
          body: payload,
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setServerError(err.message || 'Unable to save property.');
      if (err.errors) setErrors(err.errors);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#14171A]/40 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_12px_32px_rgba(16,24,40,0.16)] w-full max-w-4xl max-h-[92vh] flex flex-col my-auto">
        {/* Compact Dialog Header */}
        <div className="px-5 py-3.5 border-b border-[#DFE3E8] bg-[#FAFAFB] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[15px] font-semibold text-[#14171A]">
              {initialProperty ? `Edit Listing — ${initialProperty.title}` : 'Create New Property Listing'}
            </h2>
            <p className="text-[12px] text-[#7A828C]">
              Active listings publish immediately to the public EstateX website.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close property modal"
            className="p-1.5 text-[#5E6670] hover:text-[#14171A] rounded-[3px] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-6">
          {serverError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-[#B91C1C] px-3.5 py-2.5 text-[12.5px] rounded-[3px]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Section 1: Listing Identification */}
          <div className="space-y-3.5">
            <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#5E6670] border-b border-[#ECEFF3] pb-1.5">
              1. Listing Classification &amp; Pricing
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="sm:col-span-2 lg:col-span-4">
                <label className={LABEL_CLASS}>Property Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  placeholder="e.g. Boat Club Veranda Villa"
                  className={INPUT_CLASS}
                />
                {errors.title && <p className="text-[11.5px] text-[#B91C1C] mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className={LABEL_CLASS}>Category *</label>
                <select
                  value={form.listingType}
                  onChange={(e) => setField('listingType', e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="Buy">Buy</option>
                  <option value="Rent">Rent</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Property Type *</label>
                <select
                  value={form.propertyType}
                  onChange={(e) => setField('propertyType', e.target.value)}
                  className={INPUT_CLASS}
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Listing Status *</label>
                <select
                  value={form.status}
                  onChange={(e) => setField('status', e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="Active">Active (Public)</option>
                  <option value="Sold">Sold</option>
                  <option value="Rented">Rented</option>
                  <option value="Draft">Draft (Hidden)</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>
                  {form.listingType === 'Rent' ? 'Monthly Rent (INR) *' : 'Sale Price (INR) *'}
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.price}
                  onChange={(e) => setField('price', e.target.value)}
                  placeholder={form.listingType === 'Rent' ? '150000' : '45000000'}
                  className={`${INPUT_CLASS} tabular-nums`}
                />
                {errors.price && <p className="text-[11.5px] text-[#B91C1C] mt-1">{errors.price}</p>}
              </div>
            </div>
          </div>

          {/* Section 2: Location & Configuration */}
          <div className="space-y-3.5">
            <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#5E6670] border-b border-[#ECEFF3] pb-1.5">
              2. Location, Area &amp; Advisor
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className={LABEL_CLASS}>Chennai Enclave *</label>
                <input
                  type="text"
                  list="admin-chennai-locations"
                  value={form.location}
                  onChange={(e) => setField('location', e.target.value)}
                  placeholder="Adyar"
                  className={INPUT_CLASS}
                />
                <datalist id="admin-chennai-locations">
                  {CHENNAI_NEIGHBORHOODS.map((n) => (
                    <option key={n} value={n} />
                  ))}
                </datalist>
                {errors.location && (
                  <p className="text-[11.5px] text-[#B91C1C] mt-1">{errors.location}</p>
                )}
              </div>

              <div>
                <label className={LABEL_CLASS}>Sub-Neighborhood</label>
                <input
                  type="text"
                  value={form.neighborhood}
                  onChange={(e) => setField('neighborhood', e.target.value)}
                  placeholder="e.g. Gandhi Nagar"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Full Street Address *</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setField('address', e.target.value)}
                  placeholder="No. 14, 2nd Crescent Road, Gandhi Nagar, Adyar, Chennai 600020"
                  className={INPUT_CLASS}
                />
                {errors.address && (
                  <p className="text-[11.5px] text-[#B91C1C] mt-1">{errors.address}</p>
                )}
              </div>

              <div>
                <label className={LABEL_CLASS}>Bedrooms *</label>
                <input
                  type="number"
                  min="0"
                  value={form.bedrooms}
                  onChange={(e) => setField('bedrooms', e.target.value)}
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Bathrooms *</label>
                <input
                  type="number"
                  min="0"
                  value={form.bathrooms}
                  onChange={(e) => setField('bathrooms', e.target.value)}
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Area (sq. ft.) *</label>
                <input
                  type="number"
                  min="100"
                  value={form.areaSqFt}
                  onChange={(e) => setField('areaSqFt', e.target.value)}
                  placeholder="2650"
                  className={`${INPUT_CLASS} tabular-nums`}
                />
                {errors.areaSqFt && (
                  <p className="text-[11.5px] text-[#B91C1C] mt-1">{errors.areaSqFt}</p>
                )}
              </div>

              <div>
                <label className={LABEL_CLASS}>Assigned Advisor</label>
                <select
                  value={form.agent}
                  onChange={(e) => setField('agent', e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="">Unassigned</option>
                  {agents.map((ag) => (
                    <option key={ag._id} value={ag._id}>
                      {ag.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Badge Tag (Optional)</label>
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setField('badge', e.target.value)}
                  placeholder="e.g. Exclusive"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-3 flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#14171A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setField('featured', e.target.checked)}
                    className="w-4 h-4 accent-[#2D537E]"
                  />
                  Feature this listing in the Home Page curated showcase
                </label>
              </div>
            </div>
          </div>

          {/* Section 3: Media Upload */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ECEFF3] pb-1.5">
              <div>
                <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#5E6670]">
                  3. Property Media *
                </h3>
              </div>
              <label className="inline-flex items-center gap-1.5 bg-[#14171A] hover:bg-[#262B31] text-white text-[12px] font-medium px-3 py-1.5 rounded-[4px] cursor-pointer transition-colors self-start">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingImages ? 'Uploading...' : 'Upload Files'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploadingImages}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Paste external image URL (https://...)"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="inline-flex items-center gap-1 border border-[#D1D5DB] hover:border-[#14171A] bg-white px-3 py-1.5 text-[12.5px] font-medium rounded-[4px] shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add URL
              </button>
            </div>

            {errors.images && <p className="text-[11.5px] text-[#B91C1C]">{errors.images}</p>}

            {form.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {form.images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative border border-[#DFE3E8] rounded-[3px] bg-[#F7F8FA] aspect-[16/10] overflow-hidden"
                  >
                    <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 bg-[#2D537E] text-white text-[9.5px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-[2px]">
                        Primary
                      </span>
                    )}
                    <div className="absolute top-1.5 right-1.5 flex gap-1">
                      {idx !== 0 && (
                        <button
                          type="button"
                          onClick={() => makePrimaryImage(idx)}
                          title="Set as primary image"
                          className="p-1 bg-white/95 text-[#14171A] border border-[#DFE3E8] rounded-[2px] hover:text-[#2D537E] cursor-pointer"
                        >
                          <Star className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        title="Remove image"
                        className="p-1 bg-white/95 text-[#B91C1C] border border-[#DFE3E8] rounded-[2px] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 4: Description, Amenities & Specifications */}
          <div className="space-y-3.5">
            <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#5E6670] border-b border-[#ECEFF3] pb-1.5">
              4. Editorial Copy &amp; Technical Specifications
            </h3>

            <div>
              <label className={LABEL_CLASS}>
                Property Description (separate paragraphs with a blank line)
              </label>
              <textarea
                rows={3}
                value={form.descriptionText}
                onChange={(e) => setField('descriptionText', e.target.value)}
                placeholder="Describe architectural highlights, natural light, and neighborhood access..."
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Amenities (comma-separated)</label>
              <input
                type="text"
                value={form.amenitiesText}
                onChange={(e) => setField('amenitiesText', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {[
                { key: 'possession', label: 'Possession' },
                { key: 'facing', label: 'Orientation' },
                { key: 'flooring', label: 'Flooring' },
                { key: 'parking', label: 'Parking' },
                { key: 'furnishing', label: 'Furnishing' },
                { key: 'yearBuilt', label: 'Year Built' },
                { key: 'reraId', label: 'RERA ID' },
              ].map((spec) => (
                <div key={spec.key}>
                  <label className={LABEL_CLASS}>{spec.label}</label>
                  <input
                    type="text"
                    value={form.specifications[spec.key]}
                    onChange={(e) => setSpecField(spec.key, e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Sticky-style Footer Actions */}
          <div className="pt-4 border-t border-[#DFE3E8] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[13px] font-medium border border-[#D1D5DB] rounded-[4px] text-[#3C424A] hover:border-[#14171A] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImages}
              className="px-5 py-2 text-[13px] font-medium bg-[#2D537E] hover:bg-[#213E60] disabled:opacity-60 text-white rounded-[4px] cursor-pointer"
            >
              {saving ? 'Saving...' : initialProperty ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
