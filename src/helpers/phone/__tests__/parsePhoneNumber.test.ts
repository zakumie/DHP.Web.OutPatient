import { parsePhoneNumber } from '../parsePhoneNumber';

describe('parsePhoneNumber', () => {
    describe('valid phone numbers', () => {
        it('should format 10-digit phone number', () => {
            const phoneNumber = parsePhoneNumber('5551234567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
            expect(phoneNumber?.formatInternational()).toBe('+1 555 123 4567');
        });

        it('should format 11-digit phone number with country code 1', () => {
            const phoneNumber = parsePhoneNumber('15551234567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
            expect(phoneNumber?.formatInternational()).toBe('+1 555 123 4567');
        });

        it('should format phone number with special characters', () => {
            const phoneNumber = parsePhoneNumber('(555) 123-4567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
        });

        it('should format phone number with dots', () => {
            const phoneNumber = parsePhoneNumber('555.123.4567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
        });

        it('should format phone number with spaces', () => {
            const phoneNumber = parsePhoneNumber('555 123 4567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
        });

        it('should format phone number with mixed separators', () => {
            const phoneNumber = parsePhoneNumber('555-123.4567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
        });

        it('should format phone number with leading +1', () => {
            const phoneNumber = parsePhoneNumber('+1 555 123 4567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
            expect(phoneNumber?.formatInternational()).toBe('+1 555 123 4567');
        });

        it('should format phone number with parentheses and dashes', () => {
            const phoneNumber = parsePhoneNumber('1(555)123-4567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
            expect(phoneNumber?.formatInternational()).toBe('+1 555 123 4567');
        });
    });

    describe('invalid phone numbers', () => {
        it('should return undefined for phone number with too few digits', () => {
            expect(parsePhoneNumber('123456')).toBeUndefined();
        });

        it('should return undefined for phone number with too many digits', () => {
            expect(parsePhoneNumber('123456789012')).toBeUndefined();
        });

        it('should return undefined for letters only', () => {
            expect(parsePhoneNumber('abcdefghij')).toBeUndefined();
        });

        it('should return undefined for empty string', () => {
            expect(parsePhoneNumber('')).toBeUndefined();
        });

        it('should return undefined for special characters only', () => {
            expect(parsePhoneNumber('!@#$%^&*()')).toBeUndefined();
        });

        it('should return undefined for 11-digit phone number not starting with 1', () => {
            expect(parsePhoneNumber('25551234567')).toBeUndefined();
        });

        it('should return undefined for 9 digits', () => {
            expect(parsePhoneNumber('123456789')).toBeUndefined();
        });
    });

    describe('edge cases', () => {
        it('should return undefined for null', () => {
            expect(parsePhoneNumber(null as any)).toBeUndefined();
        });

        it('should return undefined for undefined', () => {
            expect(parsePhoneNumber(undefined)).toBeUndefined();
        });

        it('should return undefined for whitespace-only string', () => {
            expect(parsePhoneNumber('   ')).toBeUndefined();
        });

        it('should handle phone number as string with leading spaces', () => {
            const phoneNumber = parsePhoneNumber('  5551234567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
        });

        it('should handle phone number as string with trailing spaces', () => {
            const phoneNumber = parsePhoneNumber('5551234567  ');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
        });

        it('should return undefined for phone number with only 8 digits', () => {
            expect(parsePhoneNumber('12345678')).toBeUndefined();
        });

        it('should handle 11-digit starting with 1 and zeros', () => {
            const phoneNumber = parsePhoneNumber('10001234567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(000) 123-4567');
            expect(phoneNumber?.formatInternational()).toBe('+1 000 123 4567');
        });
    });

    describe('real-world examples', () => {
        it('should format typical US phone number input', () => {
            const phoneNumber = parsePhoneNumber('555-123-4567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
        });

        it('should format phone number from form input', () => {
            const phoneNumber = parsePhoneNumber('(555)1234567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
        });

        it('should format international format with +1', () => {
            const phoneNumber = parsePhoneNumber('+15551234567');
            expect(phoneNumber).toBeDefined();
            expect(phoneNumber?.formatNational()).toBe('(555) 123-4567');
            expect(phoneNumber?.formatInternational()).toBe('+1 555 123 4567');
        });
    });
});
