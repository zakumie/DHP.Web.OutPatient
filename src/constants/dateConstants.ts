import { DayOfWeek, RecurrenceType } from "./enums";

export const recurrenceTypeOptions = [
    { label: 'Day', value: RecurrenceType.Daily.toString() },
    { label: 'Week', value: RecurrenceType.Weekly.toString() },
    { label: 'Month', value: RecurrenceType.Monthly.toString() },
]

export const daysOfWeek = [
    {
        key: 'S',
        value: DayOfWeek.Sunday 
    },
    {
        key: 'M',
        value: DayOfWeek.Monday
    },
    {
        key: 'T',
        value: DayOfWeek.Tuesday
    },
    {
        key: 'W',
        value: DayOfWeek.Wednesday
    },
    {
        key: 'T',
        value: DayOfWeek.Thursday
    },
    {
        key: 'F',
        value: DayOfWeek.Friday
    },
    {
        key: 'S',
        value: DayOfWeek.Saturday
    }
]