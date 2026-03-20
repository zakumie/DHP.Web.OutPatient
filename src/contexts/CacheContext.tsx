import { encounterItemPrefixKey } from "constants/globalConstants";
import { generateUUID, HasUserPermission } from "helpers/GlobalHelper";
import React, { createContext, useEffect, useState } from "react";
import { RemoveFromSessionStorageCurrentTab } from '../helpers/CacheHelper'
import configData from 'config.json';
import moment from "moment";
import ReferenceService from "services/ReferenceService";
import { CacheManager } from "../components/cache/CacheManager";
import { useGlobalContext } from "hooks/useCustomContexts";

type CacheContextType = {
  cacheKey: string;
  cleanCache: () => void;
  ensureCacheTime: (tabId: string) => moment.Moment;
  getCacheTime: (tabId: string) => moment.Moment;
  clearCacheTime: (tabId: string) => void;
  // HTML cache management
  reloadHTMLCache: (tabId: string) => void;
  getHTMLCacheReloadKey: (tabId: string) => number;
  clearHTMLCacheReloadKey: (tabId: string) => void;
  ensureHTMLCacheReloadKey: (tabId: string) => void;
};

export const CacheContext = createContext<CacheContextType>(null!);

export const useCacheContext = () => {
  const context = React.useContext(CacheContext);
  if (!context) {
    throw new Error('useCacheContext must be used within a CacheProvider');
  }
  return context;
};

export const CacheProvider: React.FC = ({ children }) => {
  const [cacheKey, setCacheKey] = useState(generateUUID());
  const [tabCacheTimer, setTabCacheTimer] = useState(new Map<string, moment.Moment>());
  const [htmlCacheReloadKeys, setHTMLCacheReloadKeys] = useState(new Map<string, number>());
  const referenceService = new ReferenceService();
  const globalInfo = useGlobalContext();

  useEffect(() => {
    const getCacheReferences = async (): Promise<void> => {
      try {
        const cacheRef = await referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.CACHE);
        const hasEnable = cacheRef && cacheRef.length > 0 ? cacheRef[0].value === "1" : false;
        CacheManager.setCacheState(hasEnable);
        CacheManager.setCachePermission(HasUserPermission(configData.PERMISSIONS.ALLOW_CACHE_TAB, globalInfo?.Permissions));
      } catch (error) {
        console.error("Error when fetching cache reference:", error);
        CacheManager.setCacheState(false);
        CacheManager.setCachePermission(false);      
      }
    };
    getCacheReferences();
  }, []);  

  const cleanCache = React.useCallback(() => {
    RemoveFromSessionStorageCurrentTab(clearCacheTime);
    setCacheKey(generateUUID());
  }, []);

  const setCacheTime = (tabId: string, forceUpdate: boolean = false) => {
    tabId = removePrefix(tabId);

    setTabCacheTimer(prev => {
      const next = new Map(prev);
      if (!next.has(tabId) || forceUpdate) {
        next.set(tabId, moment().local());
      }
      return next;
    });
  };
  
  const getCacheTime = (tabId: string): moment.Moment => {
    tabId = removePrefix(tabId);
    return tabCacheTimer.get(tabId)!;
  };

  const ensureCacheTime = (tabId: string): moment.Moment => {
    tabId = removePrefix(tabId);
    if(!tabCacheTimer.has(tabId)){
      setCacheTime(tabId)
    }
    return tabCacheTimer.get(tabId)!;
  }
  
  const clearCacheTime = (tabId: string) => {
    tabId = removePrefix(tabId);
    setTabCacheTimer(prev => {
      const next = new Map(prev);
      if (tabId && next.has(tabId)) {
        next.delete(tabId);
      }
      return next;
    });
  }

  const removePrefix = (tabId: string): string => {
    if (tabId.startsWith(encounterItemPrefixKey)) {
      tabId = tabId.replace(`${encounterItemPrefixKey}-`, "");
    }
    return tabId;
  }

  // HTML cache methods
  const ensureHTMLCacheReloadKey = (tabId: string): void => {
    if (!htmlCacheReloadKeys.has(tabId)) {
      htmlCacheReloadKeys.set(tabId, 0);
      setHTMLCacheReloadKeys(new Map(htmlCacheReloadKeys));
    }
  };

  const reloadHTMLCache = (tabId: string) => {
    const currentKey = htmlCacheReloadKeys.get(tabId) || 0;
    htmlCacheReloadKeys.set(tabId, currentKey + 1);
    setHTMLCacheReloadKeys(new Map(htmlCacheReloadKeys));
    
    // Update timestamp - force update to current time
    setCacheTime(tabId, true);
  };

  const getHTMLCacheReloadKey = (tabId: string): number => {
    return htmlCacheReloadKeys.get(tabId) ?? 0;
  };

  const clearHTMLCacheReloadKey = (tabId: string) => {
    if (htmlCacheReloadKeys.has(tabId)) {
      htmlCacheReloadKeys.delete(tabId);
      setHTMLCacheReloadKeys(new Map(htmlCacheReloadKeys));
    }
    clearCacheTime(tabId);
  };

  const contextValue = React.useMemo(() => ({ 
    cacheKey, 
    cleanCache, 
    clearCacheTime, 
    ensureCacheTime,
    getCacheTime,
    reloadHTMLCache,
    getHTMLCacheReloadKey,
    clearHTMLCacheReloadKey,
    ensureHTMLCacheReloadKey
  }), [cacheKey, cleanCache, clearCacheTime, ensureCacheTime, getCacheTime]);

  return (
    <CacheContext.Provider value={contextValue}>
      {children}
    </CacheContext.Provider>
  );
};
