import moment, { MomentInput } from 'moment'
import { KeyValuePair } from 'services/AdministrationService';
import configData from 'config.json';
import { useCurrentUser } from 'modules/current-user';

export function useUserFormat() {
  const user = useCurrentUser();
  const claims = user?.claims;
  const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
  const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;
  return [dateFormat, timeFormat];
}

export function useFormatDateTime() {
  return (value: MomentInput, format?: string) => moment.utc(value).local().format(format);
}

export function useUTCFormatDateTime() {
  return (value: MomentInput, format?: string) => moment(value).utc().format(format)
}

export function useUserFormatUTCDate() {
  const [dateFormat] = useUserFormat();
  const formatDateTime = useUTCFormatDateTime();
  return (value: MomentInput, format = dateFormat) => formatDateTime(value, format)
}

export function useUserFormatDate() {
  const [dateFormat] = useUserFormat();
  const formatDateTime = useFormatDateTime();
  return (value: MomentInput, format = dateFormat) => formatDateTime(value, format)
}

export function useUserFormatTime() {
  const [, timeFormat] = useUserFormat();
  const formatDateTime = useFormatDateTime();
  return (value: MomentInput, format = timeFormat) => formatDateTime(value, format)
}

export function useUserFormatDateTime() {
  const [dateFormat, timeFormat] = useUserFormat();
  const formatDateTime = useFormatDateTime();
  return (value: MomentInput, { join = ' ', format = `${dateFormat}${join}${timeFormat}` }: { join?: string; format?: string } = {}) => formatDateTime(value, format)
}