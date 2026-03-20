import { isNullOrEmptyString } from './isNullOrEmptyString';

describe('isNullOrEmptyString', () => {
    it('should return true if value is null', () => {
        expect(isNullOrEmptyString(null)).toBe(true);
    });

    it('should return true if value is undefined', () => {
        expect(isNullOrEmptyString(undefined)).toBe(true);
    });

    it('should return true if value is an empty string', () => {
        expect(isNullOrEmptyString('')).toBe(true);
    });

    it('should return true if value is a string with only spaces', () => {
        expect(isNullOrEmptyString('   ')).toBe(true);
    });

    it('should return false if value contains a non-empty string', () => {
        expect(isNullOrEmptyString('hello')).toBe(false);
    });

    it('should return false if value is a number', () => {
        expect(isNullOrEmptyString(123)).toBe(false);
    });
});