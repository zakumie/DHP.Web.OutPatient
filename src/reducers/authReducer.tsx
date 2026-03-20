import {
  USER_SIGNED_OUT,
  STORE_USER_ERROR,
  USER_EXPIRED,
  STORE_USER,
  LOADING_USER,
  CHANGE_SIDEBAR_DISPLAY,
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
} from '../constants/actionTypes';
import { dashboardItemId } from '../constants/globalConstants';
import { IMenuItem } from '../helpers/MenuHelper';
import { User } from '../services/AdministrationService';

export type ReduxState = {
  accessToken: string | null,
  refreshToken: string | null,
  user: User | null,
  isLoadingUser: boolean,
  sidebarShow: boolean,
  menuStructure: IMenuItem[],
  activeTabs: IMenuItem[],
  closedTabs: IMenuItem[],
  activeTab: string,
  componentStateChanged: boolean,
  sideBarReduced: boolean,
  activeTabsStack: string[],
  macroLibrary: Record<string, string>,
  hasRcopiaAccount: boolean,
  hasHealthGorillaAccess: boolean
}

const initialState: ReduxState = {
  user: null,
  refreshToken: null,
  accessToken: null,
  isLoadingUser: false,
  sidebarShow: true,
  menuStructure: [],
  activeTabs: [],
  closedTabs: [],
  activeTab: dashboardItemId,
  componentStateChanged: false,
  sideBarReduced: false,
  activeTabsStack: [dashboardItemId],
  macroLibrary: {},
  hasRcopiaAccount: true,
  hasHealthGorillaAccess: true
};

export default function authReducerFunc(state = initialState, action: { type: any; payload: any; }) {
  switch (action.type) {
    case STORE_TOKENS: 
      return {
        ...state,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
        signalRToken: action.payload.signalRToken
      }
    case STORE_USER:
      return {
        ...state,
        isLoadingUser: false,
        user: action.payload
      }
    case LOADING_USER:
      return {
        ...state,
        isLoadingUser: true
      }
    case USER_EXPIRED:
    case STORE_USER_ERROR:
    case USER_SIGNED_OUT:
      return initialState
    case CHANGE_SIDEBAR_DISPLAY:
      return {
        ...state,
        sidebarShow: action.payload
      }
    case SET_MENU_STRUCTURE:
      return {
        ...state,
        menuStructure: action.payload
      }
    case UPDATE_TAB:
      return {
        ...state,
        activeTabs: action.payload.activeTabs,
        closedTabs: action.payload.closedTabs
      }
    case SET_ACTIVE_TAB:
      return {
        ...state,
        activeTab: action.payload.tabKey
      }
    case CHANGE_COMPONENT_STATE: 
      return {
        ...state,
        componentStateChanged : action.payload
      }
    case SET_SIDEBAR_REDUCED:
      return {
        ...state,
        sideBarReduced: action.payload
      }
    case PUSH_ACTIVE_TAB_TO_STACK: {
      return {
        ...state,
        activeTabsStack: [...state.activeTabsStack, action.payload]
      }
    }
    case REMOVE_ACTIVE_TAB_FROM_STACK: {
      return {
        ...state,
        activeTabsStack: state.activeTabsStack.filter(key => key !== action.payload)
      }
    }
    case RESET_ACTIVE_TAB_STACK: {
      return {
        ...state,
        activeTabsStack: [dashboardItemId]
      }
    }
    case REPLACE_ACTIVE_TAB_IN_STACK: {
      return {
        ...state,
        activeTabsStack: state.activeTabsStack.map(key => key === action.payload.fromKey ? action.payload.toKey : key)
      }
    }
    case INIT_MACRO_LIBRARY: {
      return {
        ...state,
        macroLibrary: action.payload
      }
    }
    case SET_HAS_RCOPIA_ACCOUNT: {
      return {
        ...state,
        hasRcopiaAccount: action.payload
      }
    }
    case SET_HAS_HG_ACCESS: {
      return {
        ...state,
        hasHealthGorillaAccess: action.payload
      }
    }
    default:
      return state
  }
}
