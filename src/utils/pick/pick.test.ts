import { pick } from './pick';

describe('pick()', () => {
    it('should pick specified keys from the object', () => {
        const obj = { a: 1, b: 2, c: 3 };
        const result = pick(obj, ['a', 'c']);
        expect(result).toEqual({ a: 1, c: 3 });
    });

    it('should return empty object if no object is passed', () => {
        // @ts-ignore
        const result = pick(null, ['a']);
        expect(result).toEqual({});
    });

    it('should return an empty object if no keys are specified', () => {
        const obj = { a: 1, b: 2, c: 3 };
        const result = pick(obj, []);
        expect(result).toEqual({});
    });

    it('should return an empty object if the object is empty', () => {
        const obj = {};
        // @ts-ignore
        const result = pick(obj, ['a', 'b']);
        expect(result).toEqual({});
    });

    it('should ignore keys that are not in the object', () => {
        const obj = { a: 1, b: 2 };
        // @ts-ignore
        const result = pick(obj, ['a', 'c']);
        expect(result).toEqual({ a: 1 });
    });

    it('should work with nested objects', () => {
        const obj = { a: { b: 2 }, c: 3 };
        const result = pick(obj, ['a']);
        expect(result).toEqual({ a: { b: 2 } });
    });
});
