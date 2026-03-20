import moment from "moment";

export const getWeekDayAndWeekOfMonthOfDate = (date: Date) => {
    const momentObject = moment(date)
    const dayOfWeek = momentObject.day();
    const startOfMonth = moment(date).startOf("month")
    let firstInstance = startOfMonth.day(dayOfWeek)
    if (firstInstance.month() !== momentObject.month()) {
        firstInstance.add(1, 'week');
    }
    let weekOfMonth = 1;
    while (!momentObject.isSame(firstInstance, "date")) {
        firstInstance = firstInstance.add(1, "week")
        weekOfMonth += 1;
    }
    return {
        dayOfWeek,
        weekOfMonth
    }
}