import { DayOfWeek } from "constants/enums"
import { getWeekdayOfSameWeek } from "."

describe("getWeekdayOfSameWeek", () => {
    describe("Standard behavior for asking for date of same weekday as the targetDate", () => {
        it("should return the same date", () => {
            const newWeekday1 = getWeekdayOfSameWeek(new Date('1995-12-17T03:24:00'), DayOfWeek.Sunday)
            expect(newWeekday1).toEqual(new Date('1995-12-17T03:24:00'))
            const newWeekday2 = getWeekdayOfSameWeek(new Date('2025-02-07T03:24:00'), DayOfWeek.Friday)
            expect(newWeekday2).toEqual(new Date('2025-02-07T03:24:00'))
        })
    })
    describe("Standard behavior for asking for date of different weekday as the targetDate", () => {
        it("should return the correct date for a weekday after the target date's weekday.", () => {
            const newWeekday1 = getWeekdayOfSameWeek(new Date('2025-02-03T03:24:00'), DayOfWeek.Wednesday)
            expect(newWeekday1).toEqual(new Date('2025-02-05T03:24:00'))
        })
    })
})