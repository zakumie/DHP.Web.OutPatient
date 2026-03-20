import {
  STORE_USER,
  USER_SIGNED_OUT,
  USER_EXPIRED,
  STORE_USER_ERROR,
  LOADING_USER,
  SET_MENU_STRUCTURE,
  UPDATE_TAB,
  SET_ACTIVE_TAB,
  SET_SIDEBAR_REDUCED,
  STORE_TOKENS,
  CHANGE_COMPONENT_STATE,
  PUSH_ACTIVE_TAB_TO_STACK,
  REMOVE_ACTIVE_TAB_FROM_STACK,
  RESET_ACTIVE_TAB_STACK,
  REPLACE_ACTIVE_TAB_IN_STACK,
  INIT_MACRO_LIBRARY,
  SET_HAS_RCOPIA_ACCOUNT,
  SET_HAS_HG_ACCESS
} from '../constants/actionTypes'
import { TokenInfo } from '../helpers/GlobalHelper'
import { IMenuItem } from '../helpers/MenuHelper'
import { setAuthHeader } from '../utils/axiosHeaders'

export interface ActiveTabPayload {
  tabKey: string,
}

export function storeUser(user: any) {  
  return {
    type: STORE_USER,
    payload: user
  }
}

export function loadingUser() {
  return {
    type: LOADING_USER
  }
}

export function storeUserError() {
  return {
    type: STORE_USER_ERROR
  }
}

export function userExpired() {
  return {
    type: USER_EXPIRED
  }
}

export function userSignedOut() {
  return {
    type: USER_SIGNED_OUT
  }
}

export function setMenuStructure(structure: any) {
  return {
    type: SET_MENU_STRUCTURE,
    payload: structure
  }
}

export function updateTabs(activeTabs: IMenuItem[],closedTabs: IMenuItem[]) {
  return {
    type: UPDATE_TAB,
    payload: {
      activeTabs: activeTabs,
      closedTabs: closedTabs
    }
  }
}

export function changeComponentState(modified: boolean) {
  return {
    type: CHANGE_COMPONENT_STATE,
    payload: modified
  }
}

export function setActiveTab(tabKey: string) {
  return {
    type: SET_ACTIVE_TAB,
    payload: {
      tabKey,
    } as ActiveTabPayload
  }
}

export function pushTabToStack(tabKey: string) {
  return {
    type: PUSH_ACTIVE_TAB_TO_STACK,
    payload: tabKey
  }
}

export function removeTabFromStack(tabKey: string) {
  return {
    type: REMOVE_ACTIVE_TAB_FROM_STACK,
    payload: tabKey
  }
}

export function resetTabsStack() {
  return {
    type: RESET_ACTIVE_TAB_STACK,
  }
}

export function replaceTabInStack(fromKey: string, toKey: string) {
  return {
    type: REPLACE_ACTIVE_TAB_IN_STACK,
    payload: { fromKey, toKey }
  }
}

export function setSideBarReducred(sidebarreduced: boolean){
  return {
    type: SET_SIDEBAR_REDUCED,
    payload: sidebarreduced
  }
}

export function storeTokens(tokens: TokenInfo){
  setAuthHeader(tokens.accessToken!)
  return {
    type: STORE_TOKENS,
    payload: {accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, signalRToken: tokens.signalRToken }
  }
}

export function initMacroLibrary(macro: Record<string, string>){
  return {
    type: INIT_MACRO_LIBRARY,
    payload: macro
  }
}

export function setHasRcopiaAccount(payload: boolean){
  return {
    type: SET_HAS_RCOPIA_ACCOUNT,
    payload: payload
  }
}

export function setHasHGAccess(payload: boolean){
  return {
    type: SET_HAS_HG_ACCESS,
    payload: payload
  }
}