import { encounterItemPrefixKey } from "constants/globalConstants";

export enum UIElementType {
    INPUT,
    SECTION
}

export const previousSelectedUIPrefixSessionKey = "ui-state";

function generateKey(id: string, type: UIElementType): string {
    return `${previousSelectedUIPrefixSessionKey}_${type}_${id}`;
}

function focusElementWhenReady(id: string, maxAttempts = 20, delay = 80) {
    let attempts = 0;

    const interval = setInterval(() => {
        const el = document.getElementById(id);
        if (el) {
            requestAnimationFrame(() => {
                el.scrollIntoView({ behavior: "smooth", block: "center" });
                el.focus();
                if ((el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && el.type !== 'number') {
                    const length = el.value.length;
                    el.setSelectionRange(length, length);
                }
                clearInterval(interval);
            });
        }
        attempts++;

        if (attempts >= maxAttempts) {
            clearInterval(interval);
        }
    }, delay);
}

export const saveSelectedElement = (key: string, elementId: string): void => {
    sessionStorage.setItem(generateKey(key, UIElementType.INPUT), JSON.stringify(elementId));
}

export const saveSelectedSection = (key: string, selectedSection: any): void => {
    sessionStorage.setItem(generateKey(key, UIElementType.SECTION), JSON.stringify(selectedSection));
}

export const getUIState = (key: string, type: UIElementType): any | null => {
    const raw = sessionStorage.getItem(generateKey(key, type));
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export const getPreviousElement = (key: string, type: UIElementType): void => {
    const state = getUIState(key, type);
    if (state == null) return;
    focusElementWhenReady(`input-${state}`);
}

export const getPreviousSection = (key:string): string => {
    return generateKey(key, UIElementType.SECTION);
}

export const removeUIState = (key: string): void => {
    if(key.startsWith(encounterItemPrefixKey))
        key = key.replace(`${encounterItemPrefixKey}-`, "");
    sessionStorage.removeItem(generateKey(key, UIElementType.INPUT));
    sessionStorage.removeItem(generateKey(key, UIElementType.SECTION));
}