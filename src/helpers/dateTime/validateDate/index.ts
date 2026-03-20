export const validateDate = (date: Date) => {

    const minDate = new Date('1900-01-01T00:00:00'); // Minimum date allowed
    const userDate = new Date(date); // inputDate from form or API
    userDate.setHours(0, 0, 0, 0);
    return userDate >= minDate;

}