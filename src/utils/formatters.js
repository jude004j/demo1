/**
 * Formats an INR price cleanly for Indian real estate (Crores / Lakhs for Buy, monthly for Rent).
 * @param {number} amount - Price in INR.
 * @param {'Buy' | 'Rent'} listingType
 * @returns {string}
 */
export function formatINRPrice(amount, listingType = 'Buy') {
  if (!Number.isFinite(amount)) return 'Price on Request';

  if (listingType === 'Rent') {
    return `₹ ${amount.toLocaleString('en-IN')} / mo`;
  }

  if (amount >= 10000000) {
    const crores = amount / 10000000;
    const formatted = Number.isInteger(crores)
      ? crores.toFixed(0)
      : crores.toFixed(2).replace(/\.?0+$/, '');
    return `₹ ${formatted} Cr`;
  }

  if (amount >= 100000) {
    const lakhs = amount / 100000;
    const formatted = Number.isInteger(lakhs)
      ? lakhs.toFixed(0)
      : lakhs.toFixed(1).replace(/\.0$/, '');
    return `₹ ${formatted} L`;
  }

  return `₹ ${amount.toLocaleString('en-IN')}`;
}

/**
 * Formats square footage with Indian/standard comma grouping.
 * @param {number} sqft
 * @returns {string}
 */
export function formatArea(sqft) {
  if (!Number.isFinite(sqft)) return '—';
  return `${sqft.toLocaleString('en-IN')} sq. ft.`;
}

/**
 * Validates basic Indian or international phone numbers (at least 10 digits).
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

/**
 * Validates standard email format.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}
