export const resolveRequestParamValue = (config: any, key: string) => {
    const params = config.params;
    if (params && params[key] !== undefined) {
        return params[key];
    }

    const body = config.data;
    if (body && body[key] !== undefined) {
        return body[key];
    }

    const url = new URL(config.url, config.baseURL);
    const searchParams = url.searchParams;
    if (searchParams && searchParams.has(key)) {
        return searchParams.get(key);
    }

    const cleanUrl = config.url.split('?')[0];
    const lastParam = cleanUrl.split('/').filter(Boolean).pop()
    return lastParam;
};