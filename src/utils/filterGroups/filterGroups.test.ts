import { filterGroups } from "./filterGroups";

type TestType = {
    a: number,
    b: string
}

const testGroups = {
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
        }
    ]
} 

describe('filterGroups()', () => {
    it('should filter groups by specific filter', () => {
        const result = filterGroups<TestType>(testGroups, group => group.a % 2 === 0)
        expect(result).toEqual({
            "fizz": [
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
                }
            ]
        })
    });

    it('should return empty object if list is empty', () => {
        const result = filterGroups<TestType>({} as Record<string, TestType[]>, group => group.a % 2 === 0)
        expect(result).toEqual({})
    });

    it('should return delete groups where lists are empty after filter', () => {
        const result = filterGroups<TestType>(testGroups, group => group.a % 2 === 1)
        expect(result).toEqual({
            "fizz": [
                {
                    a: 3,
                    b: "fizz"
                }
            ]
        })
    })

    it('should return empty object if all groups are deleted after filtering', () => {
        const result = filterGroups<TestType>(testGroups, group => group.a === 16)
        expect(result).toEqual({})
    })
});
