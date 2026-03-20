import { CHANGE_SIDEBAR_DISPLAY } from "../constants/actionTypes";

export function changeSidebarDisplay(sidebarShow: boolean) {
    return {
        type: CHANGE_SIDEBAR_DISPLAY,
        payload:sidebarShow
    }
  }