import crypto from 'node:crypto';

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function createSlug(title) {
  const base = String(title || 'property')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60);
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${base || 'residence'}-${suffix}`;
}

export function validatePropertyPayload(body) {
  const errors = {};

  if (!body.title || String(body.title).trim().length < 3) {
    errors.title = 'Title must be at least 3 characters.';
  }
  if (!body.location || String(body.location).trim().length < 2) {
    errors.location = 'Location is required.';
  }
  if (!body.address || String(body.address).trim().length < 5) {
    errors.address = 'Full property address is required.';
  }
  if (!['Buy', 'Rent'].includes(body.listingType)) {
    errors.listingType = 'Listing category must be Buy or Rent.';
  }
  if (!['Villa', 'Apartment', 'Penthouse', 'Independent House'].includes(body.propertyType)) {
    errors.propertyType = 'Select a valid property type.';
  }
  if (body.status && !['Active', 'Sold', 'Rented', 'Draft'].includes(body.status)) {
    errors.status = 'Invalid property status.';
  }

  const price = Number(body.price);
  if (!Number.isFinite(price) || price <= 0) {
    errors.price = 'Price must be a positive number.';
  }
  const bedrooms = Number(body.bedrooms);
  if (!Number.isFinite(bedrooms) || bedrooms < 0) {
    errors.bedrooms = 'Bedrooms must be 0 or greater.';
  }
  const bathrooms = Number(body.bathrooms);
  if (!Number.isFinite(bathrooms) || bathrooms < 0) {
    errors.bathrooms = 'Bathrooms must be 0 or greater.';
  }
  const areaSqFt = Number(body.areaSqFt);
  if (!Number.isFinite(areaSqFt) || areaSqFt < 100) {
    errors.areaSqFt = 'Area must be at least 100 sq. ft.';
  }

  if (!Array.isArray(body.images) || body.images.length === 0) {
    errors.images = 'Upload or provide at least one property image.';
  }

  return errors;
}

export function validateEnquiryPayload(body) {
  const errors = {};

  if (!body.customerName || String(body.customerName).trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  }
  if (!isValidEmail(body.customerEmail)) {
    errors.customerEmail = 'Please enter a valid email address.';
  }
  if (!isValidPhone(body.customerPhone)) {
    errors.customerPhone = 'Please enter a valid 10-digit phone number.';
  }

  return errors;
}

export function validateAgentPayload(body) {
  const errors = {};

  if (!body.name || String(body.name).trim().length < 2) {
    errors.name = 'Agent name is required.';
  }
  if (!isValidEmail(body.email)) {
    errors.email = 'Valid agent email is required.';
  }
  if (!isValidPhone(body.phone)) {
    errors.phone = 'Valid 10-digit agent phone is required.';
  }

  return errors;
}
