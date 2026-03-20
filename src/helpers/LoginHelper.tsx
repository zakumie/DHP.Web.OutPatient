import store from "store";
import configData from "config.json";
import UserService from "services/UserService";
import { setAuthHeader } from "utils/axiosHeaders";
import { debounce } from "utils/invocationUtils";

export async function logout() {
    const userService = new UserService();
    await userService.logOut(store);
    localStorage.removeItem(lastActivityStorageKey);
    sessionStorage.clear();
    setAuthHeader();
    if (window?.location?.pathname && !window.location.pathname.toLowerCase().startsWith('/login')) {
        window.location.replace("/Login");
    }
}

export function redirectToHomePage() {
    window.location.replace("/");
}

type Timeout = any;

const resetTimer = debounce((getTimeoutId: () => Timeout, setTimeoutId: (timeoutId: Timeout) => void) => {
    clearTimeout(getTimeoutId());
    localStorage.setItem(lastActivityStorageKey, Date.now().toString());
    const time = setTimeout(() => {
        checkActivity(getTimeoutId, setTimeoutId);
    }, idleTimeout);
    setTimeoutId(time);
}, 300);

const lastActivityStorageKey = "__laty";
const idleTimeout = configData.IDLE_TIMEOUT_MINUTES * 60 * 1000;
const events = ['load', 'click', 'keydown', 'mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];

export function idleLogout(getTimeoutId: () => Timeout, setTimeoutId: (timeoutId: Timeout) => void) {
    const listener = () => {
        resetTimer(getTimeoutId, setTimeoutId);
    };
    window.addEventListener('load', listener, true);
    for (const name of events) {
        document.addEventListener(name, listener, true);
    }

    return () => {
        window.removeEventListener('load', listener, true);
        for (const name of events) {
            document.removeEventListener(name, listener, true);
        }
    };
}

function checkActivity(getTimeoutId: () => Timeout, setTimeoutId: (timeoutId: Timeout) => void) {
    const lastActivityValue = localStorage.getItem(lastActivityStorageKey);
    if (lastActivityValue) {
        let lastActivity = parseInt(lastActivityValue, 10);
        let timeToLastActivity = Date.now() - lastActivity;
        if (timeToLastActivity > idleTimeout) {
            logout();
        }
        else {
            clearTimeout(getTimeoutId());
            const time = setTimeout(checkActivity, idleTimeout - timeToLastActivity - 3000);
            setTimeoutId(time);
        }
    } else {
        logout();
    }
}
