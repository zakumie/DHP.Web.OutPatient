import { currentTabIdItemKey, encounterItemPrefixKey } from "constants/globalConstants";
import { cacheStorage } from "services/cache/MemoryStorage";

export const RemoveFromSessionStorageCurrentTab = (clearCacheTime?: (id: string) => void) => {
  const currentTabId = sessionStorage.getItem(currentTabIdItemKey) ?? "";
  cacheStorage.removeItemIncludesKey([currentTabId]);
  if (clearCacheTime)
    clearCacheTime(currentTabId);
};

export const RemoveStorageByKeyIncludesValue = (value: string) => {
  cacheStorage.removeItemIncludesKey([value]);
  if (value.startsWith(encounterItemPrefixKey))
    cacheStorage.removeItemIncludesKey([value.replace(`${encounterItemPrefixKey}-`, "")]);
};

export const GetControllerFromUrl = (url: string): string => {
  return url ? url.split("/")[1] : "";
};