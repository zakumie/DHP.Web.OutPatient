export function getInitialDateTime(): Date {
    const dateTime: Date = new Date();
    dateTime.setSeconds(0);
    dateTime.setMilliseconds(0);
    return dateTime;
}