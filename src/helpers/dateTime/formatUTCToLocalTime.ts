import moment from 'moment';

export const formatUTCToLocalTime = (utcString: string, formatString: string): string => {
    return moment.utc(utcString).local().format(formatString);
};
