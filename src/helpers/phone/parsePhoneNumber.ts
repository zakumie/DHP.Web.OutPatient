export interface PhoneNumber {
    formatInternational(): string;
    formatNational(): string;
    /** E.164 format for APIs: +15551234567 */
    formatE164(): string;
}

/**
 * Parse and format a US phone number.
 * Accepts various input formats and normalizes them.
 *
 * @param phone - Phone number string in any common format
 * @returns PhoneNumber object or undefined if invalid
 *
 * @example
 * parsePhoneNumber('5551234567')         // Valid 10-digit
 * parsePhoneNumber('15551234567')        // Valid 11-digit with country code
 * parsePhoneNumber('+1 (555) 123-4567')  // Valid formatted
 * parsePhoneNumber('123')                // undefined (invalid)
 */
export function parsePhoneNumber(phone?: string | null): PhoneNumber | undefined {
    if (phone == null)
        return undefined;

    const cleaned = ('' + phone).replace(/\D/g, '');
    
    let areaCode: string;
    let exchangeCode: string;
    let lineNumber: string;
    
    // Handle 11-digit numbers: must start with 1
    if (cleaned.length === 11) {
        if (cleaned[0] !== '1') {
            return undefined;
        }
        areaCode = cleaned.substring(1, 4);
        exchangeCode = cleaned.substring(4, 7);
        lineNumber = cleaned.substring(7, 11);
    } else if (cleaned.length === 10) {
        // Handle 10-digit numbers
        areaCode = cleaned.substring(0, 3);
        exchangeCode = cleaned.substring(3, 6);
        lineNumber = cleaned.substring(6, 10);
    } else {
        return undefined;
    }
    
    return {
        formatInternational(): string {
            return `+1 ${areaCode} ${exchangeCode} ${lineNumber}`;
        },
        formatNational(): string {
            return `(${areaCode}) ${exchangeCode}-${lineNumber}`;
        },
        formatE164(): string {
            return `+1${areaCode}${exchangeCode}${lineNumber}`;
        }
    };
}
