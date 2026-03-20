import { CancelToken } from 'axios';
import appsettings from '../appsettings';
import configData from '../config.json'
import { tokenSessionItemKey, currentPageSessionItemKey, currentTabIdItemKey } from 'constants/globalConstants';
import { setupCache, buildWebStorage } from 'axios-cache-interceptor';
import { GetControllerFromUrl, RemoveFromSessionStorageCurrentTab, RemoveStorageByKeyIncludesValue } from '../helpers/CacheHelper'
import qs from 'qs';
import { cacheStorage } from './cache/MemoryStorage';
import { resolveRequestParamValue } from 'helpers/AxiosHelper';
import { CacheManager } from 'components/cache/CacheManager';
import { getCacheConfig } from "constants/cacheConfig";

export default class CommonApi {
    static getAuthHeaders = (includeContentType: boolean = false) => {
        const user = sessionStorage.getItem(tokenSessionItemKey);
        const headers: any = {
            Accept: 'application/json',
        };

        if (includeContentType) {
            headers['Content-Type'] = 'application/json';
        }

        if (user) {
            headers.Authorization = `Bearer ${JSON.parse(user).at}`;
        }

        return headers;
    };

    static createClient = (options?: { withBlob?: boolean; includeContentType?: boolean }) => {
        const { withBlob = false, includeContentType = false } = options || {};
        const headers = CommonApi.getAuthHeaders(includeContentType);

        var axios = require('axios').default;
        return axios.create({
            baseURL: appsettings.API_URL,
            timeout: configData.API_TIMEOUT,
            headers: headers,
            withCredentials: true,
            ...(withBlob && { responseType: 'arraybuffer' })
        });
    };

    init = (withBlob?: boolean) => {
        const client = CommonApi.createClient({ withBlob });

        const cacheInvalidationMethods = ['post', 'put', 'patch', 'delete'];
        const sessionClearingExceptEndpoints = [
            { method: 'post', url: '/person/patients' },
            { method: 'post', url: '/operations/comprehensive-census' },
            { method: 'post', url: '/scheduler/provider-get-schedulers' },
            { method: 'post', url: '/providers/providers' }
        ];

        if(CacheManager.isCachingEnabled()) {
            client.interceptors.request.use((config: any) => {
                    const method = config.method;
                    const url = config.url;
                const shouldClear = cacheInvalidationMethods.includes(method?.toLowerCase())
                    && !sessionClearingExceptEndpoints.some(rule =>
                        rule.method === method?.toLowerCase() &&
                        rule.url === url.toLowerCase());
                    if (shouldClear) {
                        const cleanValue = resolveRequestParamValue(config, 'encounterId')
                            cleanValue && RemoveStorageByKeyIncludesValue(cleanValue);
                        RemoveFromSessionStorageCurrentTab();
                    }
                    return config;
            }, (error: any) => {
                    return Promise.reject(error);
            });
        }

        return client
    }

    get = async (url: string, params: any | undefined = undefined, ignoreCache: boolean = false) => {
        const finalParams: any = this.buildGetParams(undefined, params, ignoreCache);
        const client = await this.buildClientWithCache(false, url);
        return client.get(url, finalParams);
    };

    getWithOptions = async (url: string, options?: { params?: any; ignoreCache?: boolean }) => {
        const finalParams: any = this.buildGetParams(undefined, options?.params, options?.ignoreCache ?? false);
        const client = await this.buildClientWithCache(false, url);
        return client.get(url, finalParams);
    };

    getWithCancellationToken = async (url: string, cancelToken: CancelToken, params: any | undefined = undefined, ignoreCache: boolean = false) => {
        if (ignoreCache) cacheStorage.removeItemIncludesKey([`${GetControllerFromUrl(url)}_${sessionStorage.getItem(currentTabIdItemKey)}`]);
        const finalParams: any = this.buildGetParams(cancelToken, params, false);
        const client = await this.buildClientWithCache(false, url);
        return client.get(url, finalParams);
    };

    getWithBlob = async (url: string, params: any | undefined = undefined) => {
        const finalParams: any = this.buildGetParams(undefined, params, true);
        const client = await this.buildClientWithCache(true, url);
        return client.get(url, finalParams);
    };
    postWithBlob = async (url: string, data: any | undefined = undefined) => {
        return await this.init(true).post(url, data, { responseType: 'blob' });
    }

    postWithCache = async (url: string, data: any | undefined = undefined) => {
        if (!CacheManager.isCachingEnabled()) {
            return await this.post(url, data);
        }
        const client = await this.buildClientWithCache(false, url);
        return client.post(url, data ?? {}, {
            cache: {},
        });
    };

    post = async (url: string, data: any  | undefined = undefined) => {
        return await this.init().post(url, data ?? {})
    }

    postWithCancellationToken = async (url: string, cancelToken: CancelToken, data: any  | undefined = undefined) => {
        return await this.init().post(url, data ?? {}, {cancelToken: cancelToken});
    }

    put = async (url: string, data: any  | undefined = undefined) => {
        return await this.init().put(url, data ?? {})
    }

    patch = async (url: string, data: any  | undefined = undefined) => {
        return await this.init().patch(url, data ?? {})
    }

    delete = async (url: string, data: any | undefined = undefined) => {
        return await this.init().delete(url, data ?? {})
    }

    async buildClientWithCache(withBlob: boolean = false, requestUrl: string = "") {
        // HACK: break it out of main thread, so that it does not block the main thread when reading data from cache
        await new Promise((r) => setTimeout(r, 0));
        return setupCache(this.init(withBlob), {
            storage: buildWebStorage(
                cacheStorage,
                `${GetControllerFromUrl(requestUrl)}_${sessionStorage.getItem(currentTabIdItemKey)}`
            ),
            ttl: configData.CACHE_DURATION,
            methods: ['get', 'post']
        });
    }


    buildGetParams(cancelToken: CancelToken | undefined, params: any, ignoreCache: boolean) {
        const currentTabPath = sessionStorage.getItem(currentPageSessionItemKey) ?? '';
        const cacheConfig = getCacheConfig(currentTabPath);

        let finalParams: any = {
            cancelToken,
            params,
            paramsSerializer: (params: any) => qs.stringify(params, { indices: false })
        };
        if (!CacheManager.isCachingEnabled() || ignoreCache || !cacheConfig.apiCache) {
            finalParams = {
                ...finalParams,
                cache: false
            };
        }
        return finalParams;
    }
}