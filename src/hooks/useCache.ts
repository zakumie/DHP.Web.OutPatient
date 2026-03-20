import { useState, useCallback} from 'react';

type TDataStatus<T> = {
    loaded: boolean,
    data: null | T[]
}
type TDataToStore<T> = {
    [key: string]: T[];
};
export function useCache<T>() {
    const [ dataCache, setDataCache ] = useState<Record<string, TDataStatus<T>> | null>(null);

    const initCache = useCallback((names: string[]) => {
        let data:Record<string, TDataStatus<T>> = {};
        for(const name of names) {
            data[name] = {loaded: false, data: null}
        }
        setDataCache(data)
    },[])

    const isDataInCache = useCallback((name: string) => {
        if(!dataCache) return false;

        return dataCache[name].loaded
    },[dataCache])

    const updateCacheData = useCallback((data:TDataToStore<T>) => {
        if(!dataCache) return;

        setDataCache(prevCache => {
            const newCache = { ...prevCache };
            for (const [key, value] of Object.entries(data)) {
                newCache[key] = {
                    loaded: true,
                    data: value,
                };
            }
            return newCache;
        });
    },[dataCache])

    const getDataFromCache = useCallback((name: string) => {
        if(!dataCache) return [];

        return dataCache[name].data
    },[dataCache])

    return { initCache, isDataInCache, updateCacheData, getDataFromCache }
}