import { Questionnaire } from 'services/QuestionnaireService';

export enum FieldType {
    ARRAY = 'array',
    NUMBER = 'number',
    BOOLEAN = 'boolean',
    JSON = 'json'
}

export interface Options<D> {
    /** Default value to return if question not found */
    defaultAnswer?: D;
    /** Type to cast the value to (array, number, boolean, json) */
    fieldType?: FieldType;
}

/**
 * Extracts answers from questionnaires based on category and question key
 */
export function extractQuestionAnswer<T extends Record<string, any>, K extends keyof T, D = undefined>(
    category: string,
    questionnaires: Questionnaire[] | null | undefined,
    questionKey: K,
    options: Options<D> = {}
): T[K] | D | undefined {
    const { defaultAnswer, fieldType } = options;

    // Handle null/undefined questionnaires
    if (!questionnaires || questionnaires.length === 0) {
        return defaultAnswer;
    }

    // Find all matching question items
    const questionItems = questionnaires.filter(
        q => q.category === category && q.question === questionKey
    );

    // No matches found
    if (questionItems.length === 0) {
        return defaultAnswer;
    }

    if (fieldType === FieldType.ARRAY) {
        return extractArrayAnswers<T, K>(questionItems);
    }

    // If answer is null, and we're trying to transform it with a fieldType, return the default value
    if (questionItems[0].answer === null && fieldType !== undefined) {
        return defaultAnswer;
    }

    // Handle type casting for the first answer
    return castValue(questionItems[0].answer, fieldType) as unknown as T[K];
}

/**
 * Extracts array-type answers from questionnaire items
 */
function extractArrayAnswers<T extends Record<string, any>, K extends keyof T>(
    questionItems: Questionnaire[]
): T[K] {
    // Map items and cast each one according to fieldType
    // Filter out null values by default
    const answers = questionItems
        .map(item => castValue(item.answer, undefined))
        .filter(value => value !== null);

    // If we end up with an empty array return it as the default value
    if (answers.length === 0) {
        return [] as unknown as T[K];
    }
        
    return answers as unknown as T[K];
}

/**
 * Cast a string value to the specified type
 */
function castValue(value: string | null, fieldType?: FieldType): any {
    if (value === null || value === undefined) {
        return value;
    }

    switch (fieldType) {
        case FieldType.NUMBER:
            return Number(value);
        case FieldType.BOOLEAN:
            return value.toLowerCase() === 'true';
        case FieldType.JSON:
            try {
                return JSON.parse(value);
            } catch (e) {
                console.error('Failed to parse JSON:', e);
                return value;
            }
        default:
            return value;
    }
}
