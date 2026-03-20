import { sortByStringNullable } from ".";

describe('sortByStringNullable()', () => {

    it('should return 0 when both strings are null', () => {
        expect(sortByStringNullable(null, null, 1)).toBe(0);
    });

    it('should sort null before non-null strings', () => {
        expect(sortByStringNullable(null, 'apple', 1)).toBe(-1);
        expect(sortByStringNullable('banana', null, 1)).toBe(1);
    });

    it('should sort non-null strings correctly in ascending order', () => {
        expect(sortByStringNullable('apple', 'banana', 1)).toBeLessThan(0);
        expect(sortByStringNullable('banana', 'apple', 1)).toBeGreaterThan(0);
        expect(sortByStringNullable('cherry', 'cherry', 1)).toBe(0);
    });

    it('should sort non-null strings correctly in descending order', () => {
        expect(sortByStringNullable('apple', 'banana', -1)).toBeGreaterThan(0);
        expect(sortByStringNullable('banana', 'apple', -1)).toBeLessThan(0);
        expect(sortByStringNullable('cherry', 'cherry', -1)).toEqual(0);
    });

});
