import { groupBy } from "./groupBy";

type TestType = {
    a: number,
    b: string
}

describe('groupBy()', () => {
    it('should group list by specific property', () => {
        const arr = [
            {
                a: 3,
                b: "fizz"
            },
            {
                a: 4,
                b: "buzz"
            },
            {
                a: 12,
                b: "buzz"
            },
            {
                a: 10,
                b: "fizz"
            }
        ]
        const result = groupBy<TestType>(arr, "b")
        expect(result).toEqual({
            "fizz": [
                {
                    a: 3,
                    b: "fizz"
                },
                {
                    a: 10,
                    b: "fizz"
                }
            ],
            "buzz": [
                {
                    a: 4,
                    b: "buzz"
                },
                {
                    a: 12,
                    b: "buzz"
                },
            ]
        })
    });

    it('should return empty object if list is empty', () => {
        const result = groupBy<TestType>([], "a")
        expect(result).toEqual({})
    });
});
