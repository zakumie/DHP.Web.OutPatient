import type { PhoneDisplayFormat } from '../types';
import { parsePhoneNumber } from 'helpers/phone/parsePhoneNumber';

export interface FormattedPhoneNumber {
  /** E.164 format for Twilio API: +15551234567 */
  e164: string;
  /** National format for display: (555) 123-4567 */
  national: string;
  /** International format for display: +1 555 123 4567 */
  international: string;
}

/**
 * Parse and format a US phone number.
 * Accepts various input formats and normalizes them.
 *
 * @param phone - Phone number string in any common format
 * @returns FormattedPhoneNumber object or null if invalid
 *
 * @example
 * formatPhoneNumber('5551234567')      // Valid 10-digit
 * formatPhoneNumber('15551234567')     // Valid 11-digit with country code
 * formatPhoneNumber('+1 (555) 123-4567') // Valid formatted
 * formatPhoneNumber('123')             // null (invalid)
 */
export function formatPhoneNumber(phone: string | null | undefined): FormattedPhoneNumber | null {
  const parsed = parsePhoneNumber(phone);
  if (!parsed) {
    return null;
  }

  return {
    e164: parsed.formatE164(),
    national: parsed.formatNational(),
    international: parsed.formatInternational(),
  };
}

/**
 * Extract E.164 format from phone number for Twilio API.
 * Returns null if phone number is invalid.
 */
export function toE164(phone: string | null | undefined): string | null {
  const formatted = formatPhoneNumber(phone);
  return formatted?.e164 ?? null;
}

/**
 * Format phone number for display.
 * Returns original string if parsing fails.
 * 
 * @param phone - Phone number string
 * @param format - Display format: 'national', 'international', or 'e164'
 */
export function toDisplayFormat(
  phone: string | null | undefined,
  format: PhoneDisplayFormat = 'national'
): string {
  if (phone == null) {
    return '';
  }
  const formatted = formatPhoneNumber(phone);
  if (!formatted) {
    return phone;
  }
  
  switch (format) {
    case 'e164':
      return formatted.e164;
    case 'international':
      return formatted.international;
    case 'national':
    default:
      return formatted.national;
  }
}
