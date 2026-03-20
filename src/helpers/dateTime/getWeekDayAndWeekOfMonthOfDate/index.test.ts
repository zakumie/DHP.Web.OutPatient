import { getWeekDayAndWeekOfMonthOfDate } from "."

describe("getWeekDayAndWeekOfMonthOfDate", () => {
    describe("Standard behavior for getting information about the first of a month.", () => {
        it("Should return the proper day of week and week of month.", () => {
            const { dayOfWeek, weekOfMonth } = getWeekDayAndWeekOfMonthOfDate(new Date("2025-02-01T03:24:00"))
            expect(dayOfWeek).toEqual(6)
            expect(weekOfMonth).toEqual(1)
        })
    })
    describe("Standard behavior for getting information about any day in the middle of a month.", () => {
        it("Should return the proper day of week and week of month.", () => {
            const { dayOfWeek, weekOfMonth } = getWeekDayAndWeekOfMonthOfDate(new Date("2025-02-16T03:24:00"))
            expect(dayOfWeek).toEqual(0)
            expect(weekOfMonth).toEqual(3)
        })    
    })
})

// import moment from "moment";

// export const getWeekDayAndWeekOfMonthOfDate = (date: Date) => {
    // const momentObject = moment(date)
    // const dayOfWeek = momentObject.day();
    // const startOfMonth = moment(date).startOf("month")
    // let firstInstance = startOfMonth.day(dayOfWeek)
    // if (firstInstance.month() !== momentObject.month()) {
    //     firstInstance.add(1, 'week');
    // }
    // let weekOfMonth = 1;
    // while (!momentObject.isSame(firstInstance, "date")) {
    //     firstInstance = firstInstance.add(1, "week")
    //     weekOfMonth += 1;
    // }
    // return {
    //     dayOfWeek,
    //     weekOfMonth
    // }
// }