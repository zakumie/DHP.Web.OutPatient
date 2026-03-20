import { Severity } from 'components/notifications/GeneralSnackBar';

let alertFn: ((severity: Severity, msg: string) => void) | null = null;

export const registerGlobalAlert = (fn: typeof alertFn) => {
  alertFn = fn;
};

export const triggerGlobalAlert = (severity: Severity, msg: string) => {
  alertFn?.(severity, msg);
};


let removeTabFn: ((key: string) => void) | null = null;

export const registerGlobalRemoveTab = (fn: typeof removeTabFn) => {
  removeTabFn = fn;
};

export const triggerGlobalRemoveTab = (key: string) => {
  removeTabFn?.(key);
};


let changeActiveTabFn: ((key: string) => void) | null = null;

export const registerGlobalChangeActiveTabFn = (fn: typeof changeActiveTabFn) => {
  changeActiveTabFn = fn;
};

export const triggerGlobalChangeActiveTabFn = (key: string) => {
  changeActiveTabFn?.(key);
};