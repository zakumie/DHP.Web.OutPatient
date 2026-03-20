import { transformEmptyStringToNull } from './transformEmptyStringToNull';

describe('transformEmptyStringToNull', () => {
    it('should return null when originalValue is an empty string', () => {
        const result = transformEmptyStringToNull('someValue', '');
        expect(result).toBeNull();
    });

    it('should return value when originalValue is not an empty string', () => {
        const result = transformEmptyStringToNull('someValue', 'notEmpty');
        expect(result).toBe('someValue');
    });

    it('should return value when originalValue is null', () => {
        const result = transformEmptyStringToNull('someValue', null);
        expect(result).toBe('someValue');
    });

    it('should return value when originalValue is undefined', () => {
        const result = transformEmptyStringToNull('someValue', undefined);
        expect(result).toBe('someValue');
    });

    it('should return value when originalValue is a number', () => {
        const result = transformEmptyStringToNull('someValue', 123);
        expect(result).toBe('someValue');
    });

    it('should return value when originalValue is an object', () => {
        const result = transformEmptyStringToNull('someValue', { key: 'value' });
        expect(result).toBe('someValue');
    });
});