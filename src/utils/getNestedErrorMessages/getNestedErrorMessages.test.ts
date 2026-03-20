import { getNestedErrorMessages } from './getNestedErrorMessages';

describe('getNestedErrorMessages', () => {
    it('should return the message of a single error', () => {
        const error = new Error('Single error message');
        const result = getNestedErrorMessages(error);
        expect(result).toBe('Single error message');
    });

    it('should concatenate messages of nested errors', () => {
        const nestedError = new Error('Nested error message');
        const error = new Error('Root error message', { cause: nestedError });
        const result = getNestedErrorMessages(error);
        expect(result).toBe('Root error message; Nested error message');
    });

    it('should handle multiple levels of nested errors', () => {
        const level3Error = new Error('Level 3 error message');
        const level2Error = new Error('Level 2 error message', { cause: level3Error });
        const level1Error = new Error('Level 1 error message', { cause: level2Error });
        const result = getNestedErrorMessages(level1Error);
        expect(result).toBe('Level 1 error message; Level 2 error message; Level 3 error message');
    });

    it('should handle errors without a cause property', () => {
        const error = new Error('Error without cause');
        const result = getNestedErrorMessages(error);
        expect(result).toBe('Error without cause');
    });

    it('should handle errors only from Error instance cause', () => {
        const error = new Error('Root error message');
        (error as any).cause = { message: 'Non-Error instance cause' };
        const result = getNestedErrorMessages(error);
        expect(result).toBe('Root error message');
    });
});