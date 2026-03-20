export const getOrdinalNumber = (num: number) => {
    const GENERAL_ORDINAL_ENDING = "th";
    const suffixes: Record<number, string> = {
        1: (num % 100 !== 11) ? 'st' : GENERAL_ORDINAL_ENDING,
        2: (num % 100 !== 12) ? 'nd' : GENERAL_ORDINAL_ENDING,
        3: (num % 100 !== 13) ? 'rd' : GENERAL_ORDINAL_ENDING
    };
    const suffix = suffixes[num % 10] || GENERAL_ORDINAL_ENDING;
    return num + suffix;
}