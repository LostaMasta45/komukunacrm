// ============================================
// Phone Number Utilities
// Handles Indonesian phone number formatting
// ============================================

/**
 * Normalize an Indonesian phone number to international format (628xxx)
 */
export function normalizePhoneNumber(phone: string): string {
  if (!phone) return '';
  
  // Extract the first number if multiple numbers are joined by separators like ':::', ',', '/', '|'
  const firstPhone = phone.split(/:::|,|\/|\|/)[0];

  // Remove all non-digit characters
  let cleaned = firstPhone.replace(/[^0-9]/g, '');

  // Remove leading zeros if starting with 08
  if (cleaned.startsWith('08')) {
    cleaned = '628' + cleaned.substring(2);
  }
  // Handle +62 format (already without +)
  else if (cleaned.startsWith('628')) {
    // Already correct format
  }
  // Handle 8xxx format (without country code)
  else if (cleaned.startsWith('8') && cleaned.length >= 9) {
    cleaned = '62' + cleaned;
  }
  // Handle 62 format without 8
  else if (cleaned.startsWith('62') && !cleaned.startsWith('628')) {
    // Keep as is, might be valid
  }

  return cleaned;
}

/**
 * Validate if a phone number is valid Indonesian format
 */
export function isValidPhoneNumber(phone: string): boolean {
  const normalized = normalizePhoneNumber(phone);
  // Indonesian mobile: 628xx (10-13 digits after 62)
  return /^628[0-9]{8,12}$/.test(normalized);
}

/**
 * Format phone number for display: +62 812-3456-7890
 */
export function formatPhoneDisplay(phone: string): string {
  const normalized = normalizePhoneNumber(phone);
  if (normalized.length < 10) return phone;

  const countryCode = normalized.substring(0, 2);
  const rest = normalized.substring(2);

  if (rest.length <= 4) return `+${countryCode} ${rest}`;
  if (rest.length <= 8) return `+${countryCode} ${rest.substring(0, 3)}-${rest.substring(3)}`;
  return `+${countryCode} ${rest.substring(0, 3)}-${rest.substring(3, 7)}-${rest.substring(7)}`;
}

/**
 * Format phone for WhatsApp link (just digits, no +)
 */
export function formatPhoneForWA(phone: string): string {
  return normalizePhoneNumber(phone);
}
