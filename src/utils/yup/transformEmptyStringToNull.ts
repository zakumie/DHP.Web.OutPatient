export const transformEmptyStringToNull = (value: any, originalValue: any) =>
    originalValue === '' ? null : value;