import { LabelValuePair } from "types/common.types";

export const timeRangeOptions = (startMinutes = 0, stopMinutes = 24 * 60, intervalMinutes = 30): LabelValuePair<string>[] => {
    const times: LabelValuePair<string>[] = [];
    for (let minutes = startMinutes; minutes < stopMinutes; minutes += intervalMinutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        const period = hours < 12 ? "AM" : "PM";
        const displayHour = hours % 12 === 0 ? 12 : hours % 12;
        const value = `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:00`;
        const label = `${displayHour.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")} ${period}`;
        times.push({
            value,
            label
        });
    }
    return times;
}