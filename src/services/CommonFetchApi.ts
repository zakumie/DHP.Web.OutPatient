import appsettings from '../appsettings';
import { tokenSessionItemKey } from 'constants/globalConstants';

export default class CommonFetchApi {

    init (initialHeaders?: Record<string, string>) {
        const user = sessionStorage.getItem(tokenSessionItemKey);
        const headers: HeadersInit = {
            ...initialHeaders
        }
        if (user) {
            headers.Authorization = `Bearer ${JSON.parse(user).at}`;
        }
        return headers;
    }

    async post<T,> (endpoint: string, body?: T, initialHeaders?: Record<string, string>, signal?: AbortSignal | null) {
        const headers = this.init(initialHeaders)
        const response = await fetch(`${appsettings.API_URL}${endpoint}`, {
            method: "POST",
            headers,
            body: body ? JSON.stringify(body) : undefined,
            signal
        })
        return response;
    }

}