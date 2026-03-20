import { getOrdinalNumber } from "."

describe("getOrdinalNumber", () => {
    describe("Standard behavior for numbers ending in 1, 2, or 3 that are not in the range of 11-13.", () => {
        it("should return number with st attached to the end when the num parameter ends with the digit 1", () => {
            const ordinalNumber = getOrdinalNumber(21);
            expect(ordinalNumber).toEqual("21st")
        });

        it("should return number with nd attached to the end when the num parameter ends with the digit 2", () => {
            const ordinalNumber = getOrdinalNumber(52);
            expect(ordinalNumber).toEqual("52nd")
        });   
        
        it("should return number with rd attached to the end when the num parameter ends with the digit 3", () => {
            const ordinalNumber = getOrdinalNumber(733);
            expect(ordinalNumber).toEqual("733rd")
        });    
    })

    describe("Standard behavior for numbers in the range 11-13.", () => {
        it("should return numbers with th attached to the end when number is in range 11-13", () => {
            const ordinalNumbers = [getOrdinalNumber(11), getOrdinalNumber(12), getOrdinalNumber(13)]
            expect(ordinalNumbers).toEqual(["11th", "12th", "13th"])
        })
    })

    describe("Standard behavior for numbers not ending in 1-3.", () => {
        it("should return number with th attached to the end when the number parameter does not end in digits 1-3.", () => {
            const ordinalNumbers = [getOrdinalNumber(44), getOrdinalNumber(85), getOrdinalNumber(66), getOrdinalNumber(17), getOrdinalNumber(28), getOrdinalNumber(99), getOrdinalNumber(30)]
            expect(ordinalNumbers).toEqual(["44th", "85th", "66th", "17th", "28th", "99th", "30th"])
        })
    })
})