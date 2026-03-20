import { Dispatch } from "@reduxjs/toolkit";

export interface SignalREventHandler<T = any> {
    eventName: string;
    handler: (payload: T, dispatch: Dispatch<any>) => void;
}

export class SignalRHandlerRegistry {
    private handlers: Map<string, SignalREventHandler[]> = new Map();

    register<T>(handler: SignalREventHandler) {
        if (!this.handlers.has(handler.eventName)) {
            this.handlers.set(handler.eventName, []);
        }
        this.handlers.get(handler.eventName)!.push(handler);
    }

    dispatch<T>(eventName: string, payload: any, dispatch: Dispatch) {
        const eventHandlers = this.handlers.get(eventName);
        if (eventHandlers) {
            eventHandlers.forEach(handler => {
                handler.handler(payload, dispatch);
            });
        }
    }
}
