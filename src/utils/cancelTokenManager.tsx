import axios, { CancelTokenSource } from "axios";

export type CancelKey =
    | 'listChat'
    | 'patientTopicStickyNote'
    | 'patientStickyNote'
    | 'patientTopic'
    | 'chatMessages'
    | 'unreadMessages'
    | 'providerChat'
    | 'existChatGroup'
    | 'searchProvider'
    | 'unreadChatCount';

export class CancelTokenManager {
    private tokens = new Map<CancelKey, CancelTokenSource>();

    create(key: CancelKey): CancelTokenSource {
        this.cancel(key);
        const source = axios.CancelToken.source();
        this.tokens.set(key, source);
        return source;
    }

    cancel(key: CancelKey) {
        const token = this.tokens.get(key);
        if (token) {
            token.cancel('Canceled by new request');
            this.tokens.delete(key);
        }
    }

    cancelAll() {
        this.tokens.forEach(t => t.cancel('Canceled all'));
        this.tokens.clear();
    }
}
