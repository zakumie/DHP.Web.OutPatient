import { DayOfWeek } from "constants/enums";
import moment from "moment";

export const getWeekdayOfSameWeek = (date: Date, weekDay: DayOfWeek) => {
    const momentObject = moment(date);
    const dayOfWeek = momentObject.day();
    const daysToTargetWeekDay = (weekDay - dayOfWeek + 7) % 7;
    return momentObject.add(daysToTargetWeekDay, "days").toDate();
}

export const getWeekDayOfSameCurrentWeek = (date: Date, weekDay: DayOfWeek) => {
    const momentObject = moment(date);
    const dayOfWeek = momentObject.day();
    const daysToTargetWeekDay = (weekDay - dayOfWeek);
    return momentObject.add(daysToTargetWeekDay, "days").toDate();
}