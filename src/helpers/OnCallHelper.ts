import moment from "moment";
import { OnCallIncidentsFilters } from "slices/onCallApi";

/**
 * Returns startCallDateTime / endCallDateTime filter values spanning the full calendar day of the given date.
 */
export const buildDayFilters = (date: Date): Pick<OnCallIncidentsFilters, "startCallDateTime" | "endCallDateTime"> => ({
    startCallDateTime: moment(date).startOf("date").toISOString(),
    endCallDateTime: moment(date).add(1, "days").startOf("date").toISOString(),
});
