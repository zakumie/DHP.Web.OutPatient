import { formatUTCToLocalTime } from '../formatUTCToLocalTime';

describe('formatUTCToLocalTime', () => {
    const ORIGINAL_TZ = process.env.TZ;

    beforeAll(() => {
        process.env.TZ = 'America/Chicago'; // Houston, Texas timezone
    });

    afterAll(() => {
        process.env.TZ = ORIGINAL_TZ;
    });

    it('formats a UTC ISO string to local time with given format', () => {
        const utcString = '2024-06-01T12:00:00Z';
        const formatString = 'YYYY-MM-DD HH:mm';
        // 12:00 UTC is 07:00 in Houston (CDT) on June 1, 2024
        const expected = '2024-06-01 07:00';
        expect(formatUTCToLocalTime(utcString, formatString)).toBe(expected);
    });

    it('returns "Invalid date" for invalid date', () => {
        const utcString = 'invalid-date';
        const formatString = 'YYYY-MM-DD';
        expect(formatUTCToLocalTime(utcString, formatString)).toBe('Invalid date');
    });

    it('handles different format strings', () => {
        const utcString = '2024-06-01T23:45:00Z';
        // 23:45 UTC is 18:45 in Houston (CDT) on June 1, 2024
        expect(formatUTCToLocalTime(utcString, 'h:mm A')).toBe('6:45 PM');
        expect(formatUTCToLocalTime(utcString, 'MMMM DD, YYYY')).toBe('June 01, 2024');
    });

    it('handles empty string as input', () => {
        const utcString = '';
        const formatString = 'YYYY-MM-DD';
        expect(formatUTCToLocalTime(utcString, formatString)).toBe('Invalid date');
    });
});

