import { extractQuestionAnswer, FieldType } from '../extractQuestionAnswer';
import { Questionnaire } from 'services/QuestionnaireService';

// Test interfaces
interface TestState {
    singleValue: string | null;
    arrayValue: string[] | null;
    booleanValue: boolean | null;
    numericValue: number | null;
    jsonValue: Record<string, any> | null;
    numArray: number[] | null;
    nullValue: string | null;
}

describe('extractQuestionAnswer', () => {
    const mockQuestionnaires: Questionnaire[] = [
        { id: '1', encounterId: 'enc1', category: 'test-section', question: 'singleValue', answer: 'test value' },
        { id: '2', encounterId: 'enc1', category: 'test-section', question: 'arrayValue', answer: 'value1' },
        { id: '3', encounterId: 'enc1', category: 'test-section', question: 'arrayValue', answer: 'value2' },
        { id: '4', encounterId: 'enc1', category: 'test-section', question: 'booleanValue', answer: 'true' },
        { id: '5', encounterId: 'enc1', category: 'test-section', question: 'numericValue', answer: '42' },
        {
            id: '6',
            encounterId: 'enc1',
            category: 'different-section',
            question: 'singleValue',
            answer: 'wrong section'
        },
        {
            id: '7',
            encounterId: 'enc1',
            category: 'test-section',
            question: 'jsonValue',
            answer: '{"key":"value","array":[1,2,3]}'
        },
        { id: '8', encounterId: 'enc1', category: 'test-section', question: 'numArray', answer: '1' },
        { id: '9', encounterId: 'enc1', category: 'test-section', question: 'numArray', answer: '2' },
        { id: '10', encounterId: 'enc1', category: 'test-section', question: 'numArray', answer: '3' },
        { id: '11', encounterId: 'enc1', category: 'test-section', question: 'nullValue', answer: null },
    ];

    it('should get a single answer value', () => {
        const value = extractQuestionAnswer<TestState, 'singleValue'>(
            'test-section',
            mockQuestionnaires,
            'singleValue'
        );
        expect(value).toBe('test value');
    });

    it('should return an array when fieldType is ARRAY', () => {
        const value = extractQuestionAnswer<TestState, 'singleValue'>(
            'test-section',
            [mockQuestionnaires[0]],
            'singleValue',
            { fieldType: FieldType.ARRAY }
        );
        expect(Array.isArray(value)).toBe(true);
        expect(value).toEqual(['test value']);
    });

    it('should return default value when question not found', () => {
        const value = extractQuestionAnswer<TestState, 'singleValue', string>(
            'test-section',
            mockQuestionnaires,
            'nonExistentKey' as any,
            { defaultAnswer: 'default value' }
        );
        expect(value).toBe('default value');
    });

    it('should return undefined when question not found and no default provided', () => {
        const value = extractQuestionAnswer<TestState, 'singleValue'>(
            'test-section',
            mockQuestionnaires,
            'nonExistentKey' as any
        );
        expect(value).toBeUndefined();
    });

    it('should filter by category', () => {
        const value = extractQuestionAnswer<TestState, 'singleValue', undefined>(
            'different-section',
            mockQuestionnaires,
            'singleValue'
        );
        expect(value).toBe('wrong section');
    });

    it('should handle string representations of boolean values', () => {
        const value = extractQuestionAnswer<TestState, 'booleanValue', undefined>(
            'test-section',
            mockQuestionnaires,
            'booleanValue'
        );
        expect(value).toBe('true');
    });

    it('should handle string representations of numeric values', () => {
        const value = extractQuestionAnswer<TestState, 'numericValue', undefined>(
            'test-section',
            mockQuestionnaires,
            'numericValue'
        );
        expect(value).toBe('42');
    });

    it('should return empty array when isArrayField is true but no data found', () => {
        const value = extractQuestionAnswer<TestState, 'arrayValue', string[]>(
            'test-section',
            mockQuestionnaires,
            'nonExistentKey' as any,
            { defaultAnswer: [], fieldType: FieldType.ARRAY }
        );
        expect(Array.isArray(value)).toBe(true);
        expect(value).toEqual([]);
    });

    it('should work with empty questionnaires array', () => {
        const value = extractQuestionAnswer<TestState, 'singleValue', string>(
            'test-section',
            [],
            'singleValue',
            { defaultAnswer: 'default when empty' }
        );
        expect(value).toBe('default when empty');
    });

    it('should handle null questionnaires safely', () => {
        const value = extractQuestionAnswer<TestState, 'singleValue', string>(
            'test-section',
            null as any,
            'singleValue',
            { defaultAnswer: 'safe default' }
        );
        expect(value).toBe('safe default');
    });

    it('should return an array when fieldType is array', () => {
        const value = extractQuestionAnswer<TestState, 'singleValue'>(
            'test-section',
            [mockQuestionnaires[0]],
            'singleValue',
            { fieldType: FieldType.ARRAY }
        );
        expect(Array.isArray(value)).toBe(true);
        expect(value).toEqual(['test value']);
    });

    it('should convert string to number when fieldType is NUMBER', () => {
        const value = extractQuestionAnswer<TestState, 'numericValue'>(
            'test-section',
            mockQuestionnaires,
            'numericValue',
            { fieldType: FieldType.NUMBER }
        );
        expect(typeof value).toBe('number');
        expect(value).toBe(42);
    });

    it('should convert string to boolean when fieldType is BOOLEAN', () => {
        const value = extractQuestionAnswer<TestState, 'booleanValue'>(
            'test-section',
            mockQuestionnaires,
            'booleanValue',
            { fieldType: FieldType.BOOLEAN }
        );
        expect(typeof value).toBe('boolean');
        expect(value).toBe(true);
    });

    it('should parse JSON when fieldType is JSON', () => {
        const value = extractQuestionAnswer<TestState, 'jsonValue'>(
            'test-section',
            mockQuestionnaires,
            'jsonValue',
            { fieldType: FieldType.JSON }
        );

        expect(typeof value).toBe('object');
        expect(value).toEqual({ key: 'value', array: [1, 2, 3] });
    });

    it('should return a first element value when multiple values exist for the same question', () => {
        const value = extractQuestionAnswer<TestState, 'arrayValue'>(
            'test-section',
            mockQuestionnaires,
            'arrayValue'
        );

        expect(typeof value).toBe('string');
        expect(value).toBe('value1');
    });

    it('should handle an array field as not an array if it is not specified explicitly with the { fieldType: FieldType.ARRAY }', () => {
        const value = extractQuestionAnswer<TestState, 'numArray'>(
            'test-section',
            mockQuestionnaires,
            'numArray',
            { fieldType: FieldType.NUMBER }
        );

        expect(typeof value).toBe('number');
        expect(value).toBe(1);
    });

    it('should handle both default value and fieldType in options', () => {
        const value = extractQuestionAnswer<TestState, 'numericValue', number>(
            'test-section',
            [],
            'numericValue',
            { defaultAnswer: 123, fieldType: FieldType.NUMBER }
        );

        expect(typeof value).toBe('number');
        expect(value).toBe(123);
    });

    it('should handle JSON parsing errors gracefully', () => {
        const badJsonQuestionnaires: Questionnaire[] = [
            { id: '11', encounterId: 'enc1', category: 'test-section', question: 'badJson', answer: '{bad json}' }
        ];

        const value = extractQuestionAnswer<TestState, 'jsonValue', string>(
            'test-section',
            badJsonQuestionnaires,
            'badJson' as any,
            { defaultAnswer: 'default', fieldType: FieldType.JSON }
        );

        // Should return the original string when JSON parsing fails
        expect(value).toBe('{bad json}');
    });

    it('should not automatically treat multiple items as array', () => {
        const value = extractQuestionAnswer<TestState, 'arrayValue'>(
            'test-section',
            mockQuestionnaires,
            'arrayValue'
        );
        // Now we expect just the first value, not an array
        expect(Array.isArray(value)).toBe(false);
        expect(value).toEqual('value1');
    });

    it('should only return an array when fieldType is ARRAY', () => {
        const value = extractQuestionAnswer<TestState, 'arrayValue'>(
            'test-section',
            mockQuestionnaires,
            'arrayValue',
            { fieldType: FieldType.ARRAY }
        );
        expect(Array.isArray(value)).toBe(true);
        expect(value).toEqual(['value1', 'value2']);
    });

    it('should handle multiple entries but only return first one when fieldType is not ARRAY', () => {
        const value = extractQuestionAnswer<TestState, 'numArray'>(
            'test-section',
            mockQuestionnaires,
            'numArray'
        );

        expect(Array.isArray(value)).toBe(false);
        expect(value).toEqual('1');
    });

    it('should handle array of parsed values with explicit array fieldType', () => {
        const value = extractQuestionAnswer<TestState, 'numArray'>(
            'test-section',
            mockQuestionnaires,
            'numArray',
            { fieldType: FieldType.ARRAY }
        );

        expect(Array.isArray(value)).toBe(true);
        expect(value).toEqual(['1', '2', '3']);
    });

    it('should handle null answer values properly', () => {
        const value = extractQuestionAnswer<TestState, 'nullValue'>(
            'test-section',
            mockQuestionnaires,
            'nullValue'
        );

        expect(value).toBeNull();
    });

    it('should handle null answer with fieldType transformation', () => {
        const value = extractQuestionAnswer<TestState, 'nullValue', number>(
            'test-section',
            mockQuestionnaires,
            'nullValue',
            { fieldType: FieldType.NUMBER, defaultAnswer: 0 }
        );

        // Should return default value when answer is null
        expect(value).toBe(0);
    });

    it('should return undefined when fieldType is ARRAY, no entries are found, and no defaultAnswer is specified', () => {
        const value = extractQuestionAnswer<TestState, 'arrayValue'>(
            'non-existent-section',
            mockQuestionnaires,
            'arrayValue',
            { fieldType: FieldType.ARRAY }
        );

        expect(value).toBeUndefined();
    });

    it('should exclude null value from array when fieldType is ARRAY and questionnaire has null answer', () => {
        const questionnairesWithNull: Questionnaire[] = [
            { id: '12', encounterId: 'enc1', category: 'null-section', question: 'nullArrayItem', answer: null }
        ];

        const value = extractQuestionAnswer<TestState, 'nullValue'>(
            'null-section',
            questionnairesWithNull,
            'nullArrayItem' as any,
            { fieldType: FieldType.ARRAY }
        );

        expect(Array.isArray(value)).toBe(true);
        expect(value).toEqual([]);
    });
});
