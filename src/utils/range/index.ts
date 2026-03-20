export const range = (start: number, stop: number, step: number, inclusive: boolean = false): number[] => {
    const values: number[] = [];
    for (let i = start; i < stop; i += step) {
        values.push(i);
    }
    if (inclusive && values.length > 0 && values[values.length - 1] !== stop) {
        values.push(stop);
    }
    return values;
}