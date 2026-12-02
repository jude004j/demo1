import { ESTATEX_CONFIG } from '../data/config';

/**
 * Builds a pre-filled WhatsApp enquiry URL using the configured placeholder number.
 * @param {string} message - Prefilled text message for the enquiry.
 * @param {string} [phoneNumber] - Optional override phone number (digits only).
 * @returns {string}
 */
export function buildWhatsAppUrl(
  message,
  phoneNumber = ESTATEX_CONFIG.whatsappNumber
) {
  const sanitized = String(phoneNumber).replace(/[^\d]/g, '');
  const encodedText = encodeURIComponent(message);
  return `https://wa.me/${sanitized}?text=${encodedText}`;
}
