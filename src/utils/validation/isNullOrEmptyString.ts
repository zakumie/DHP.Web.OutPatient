export const isNullOrEmptyString = function (value : any): boolean {
    if (!value) {
        return true;
    }

    const stringValue = value.toString();

    return !stringValue || value.toString().trim() === '';
}