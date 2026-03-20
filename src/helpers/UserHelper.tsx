import configData from "config.json"
import { KeyValuePair } from "services/AdministrationService";

function parseValue<T> (val: string): T {
    if (val === "true") return true as unknown as T;
    if (val === "false") return false as unknown as T;
    const num = Number(val);
    if (!isNaN(num) && val.trim() !== "") return num as unknown as T;
    return val as unknown as T;
}

export const getUserClaimValueOrDefault = <T,>(claims: KeyValuePair[], claimType: "spa_mode_enabled" | "minimize_sidebar_by_default" | "disable_automatic_feedback_screen_capture" | "region" | "default-2fa-method"): T => {
  const targetClaim = claims.find(claim => claim.key === claimType)
  if (targetClaim) {
    return parseValue(targetClaim.value);
  }
  const defaultClaim = configData.USER_PREFERENCES.find(claim => claim.ID === claimType)!;
  return parseValue(defaultClaim.DEFAULT_VALUE);
}

export const isCurrentlyDST = () => {
    const today = new Date();
    const januaryDate = new Date(today.getFullYear(), 0, 1);
    const julyDate = new Date(today.getFullYear(), 6, 1);
    const normalOffset = Math.max(januaryDate.getTimezoneOffset(), julyDate.getTimezoneOffset());
    const currentOffset = today.getTimezoneOffset();
    return currentOffset < normalOffset;
}
