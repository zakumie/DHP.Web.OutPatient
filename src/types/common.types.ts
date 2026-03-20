export enum YesNo {
    Yes = 'Yes',
    No = 'No'
}

export type StringKeys<T> = {
    [K in keyof T]: T[K] extends string ? K : never
}[keyof T];

export type KeysOfType<T, MatchType> = {
    [K in keyof T]: NonNullable<T[K]> extends MatchType ? K : never;
}[keyof T];

export type LabelValuePair<T> = {
    label: string;
    value: T;
}