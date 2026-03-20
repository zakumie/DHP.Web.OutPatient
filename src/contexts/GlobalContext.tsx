import { t } from "i18next";
import { createContext, useEffect, ReactNode } from "react";
import { useSelector } from "react-redux";
import {
    setActiveTab,
    setMenuStructure,
    setSideBarReducred,
    updateTabs,
    pushTabToStack,
    removeTabFromStack,
    resetTabsStack,
    replaceTabInStack,
    setHasHGAccess
} from "../actions/authActions";
import { ConfirmModal } from "../components/modals/ConfirmModal";
import GeneralSnackBar, { Severity } from "../components/notifications/GeneralSnackBar";
import { dashboardItemId, chatProviderItemId, telehealthItemKey, currentPageSessionItemKey, currentTabIdItemKey } from "../constants/globalConstants";
import { addToDeletedTab, IMenuItem, IsSideBarReducedByDefault } from "../helpers/MenuHelper";
import { useMultiState } from "../hooks/useMultiState";
import { RootState } from "../reducers";
import OrganizationService, { Organization } from "services/OrganizationService";
import UserService from "services/UserService";
import store from "../store";
import { useRoomContext } from "contexts/RoomContext";
import { RemoveStorageByKeyIncludesValue } from '../helpers/CacheHelper'
import configData from '../config.json'
import { HasUserPermission } from 'helpers/GlobalHelper';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { registerGlobalAlert, registerGlobalChangeActiveTabFn, registerGlobalRemoveTab } from "helpers/GlobalContextRegistry";
import { removeUIState } from 'helpers/RestoreUIStateHelper';
import { getCacheConfig } from "constants/cacheConfig";

export type GlobalInfo = {
    MenuStructure: IMenuItem[] | undefined,
    Permissions: string[] | undefined,
    setNotificationMessage: (val: string | ReactNode | undefined) => void
    setSeverityType: (val: Severity) => void,
    replaceTab: (tab: IMenuItem) => void,
    addTab: (tab: IMenuItem) => void,
    closeAllTabs: () => void,
    removeTab: (key: string, to?: string) => void,
    changeActiveTab: (key: string) => void,
    isTabOpen: (tabId: string) => boolean,
}

const GlobalContext = createContext<GlobalInfo | undefined>(undefined);

const GlobalContextProvider = (props: { children: ReactNode }) => {
    
    const initialGlobalContextProviderState = {
        globalInfo: undefined as GlobalInfo | undefined,
        message: undefined as string | ReactNode | undefined,
        severityType: Severity.Success,
        confirmationVisible: false,
        processAction: undefined as any | undefined
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialGlobalContextProviderState)
    const menuStructureSelector = useSelector((state: RootState) => state.auth.menuStructure);

    const replaceTab = (tab: IMenuItem) => {
        tab = enrichTabWithCache(tab);
        const action = () => {
            let activeTabs: IMenuItem[] = store.getState().auth.activeTabs;
            let closedTabs: IMenuItem[] = store.getState().auth.closedTabs;
            if (activeTabs.filter((item: IMenuItem) => item.item.id === tab.item.id).length === 0 && tab.item.id !== dashboardItemId) {
                let replaceIndex = activeTabs.map((item: IMenuItem) => item.item.entityid).indexOf(tab.item.entityid);
                if(replaceIndex !== -1){
                    const item: IMenuItem = activeTabs[replaceIndex];
                    closedTabs = addToDeletedTab(item, closedTabs);
                    store.dispatch(replaceTabInStack(activeTabs[replaceIndex].item.id, tab.item.id));
                    activeTabs[replaceIndex] = tab;
                    RemoveStorageByKeyIncludesValue(sessionStorage.getItem(currentTabIdItemKey)!);
                    removeUIState(item.item?.id);
                }
                else{
                    activeTabs.push(tab);
                    store.dispatch(pushTabToStack(tab.item.id));
                }      
            }

            if(tab.item.id === chatProviderItemId){
                let replaceIndex = activeTabs.map((item: IMenuItem) => item.item.entityid).indexOf(tab.item.entityid);
                activeTabs[replaceIndex] = tab;
            }

            store.dispatch(updateTabs(activeTabs, closedTabs));
            _changeActiveTab(tab.item.id);
        }
        allowChangeTab(action);
    }

    const addTab = (tab: IMenuItem) => {
        tab = enrichTabWithCache(tab);
        const action = () => {
            let activeTabs: IMenuItem[] = store.getState().auth.activeTabs;
            let closedTabs: IMenuItem[] = store.getState().auth.closedTabs;
            if (activeTabs.filter((item: IMenuItem) => item.item.id === tab.item.id).length === 0 && tab.item.id !== dashboardItemId) {
                activeTabs.push(tab);      
                store.dispatch(updateTabs(activeTabs, closedTabs));
            } else {
                RemoveStorageByKeyIncludesValue(sessionStorage.getItem(currentTabIdItemKey)!);
            }  
            store.dispatch(pushTabToStack(tab.item.id));
            _changeActiveTab(tab.item.id);
        }
        allowChangeTab(action);
    }

    const closeAllTabs = () => {
        const action = () => {
            let activeTabs: IMenuItem[] = store.getState().auth.activeTabs;
            let closedTabs: IMenuItem[] = store.getState().auth.closedTabs;
            activeTabs.forEach(element => {
            closedTabs = addToDeletedTab(element,closedTabs);
            });
            activeTabs.splice(0, activeTabs.length);
            store.dispatch(updateTabs(activeTabs, closedTabs));
            store.dispatch(resetTabsStack());
            _changeActiveTab(store.getState().auth.activeTabsStack.at(0))
        }
        allowChangeTab(action);
    }

    const { handleEndcall } = useRoomContext();

    const removeTab = (key: string) => {
        if(key.includes(telehealthItemKey)){
            handleEndcall(key.replace(telehealthItemKey, ''));
        }
        const action = () => {
            let activeTabs: IMenuItem[] = [...(store.getState().auth.activeTabs ?? [])];
            let closedTabs: IMenuItem[] = [...(store.getState().auth.closedTabs ?? [])];
            const currentActiveTab = store.getState().auth.activeTab;
            const removeIndex = activeTabs.map((item: IMenuItem) => item.item.id).indexOf(key);
            if(removeIndex > -1){
                const item: IMenuItem = activeTabs[removeIndex];
                closedTabs = addToDeletedTab(item, closedTabs);
                activeTabs.splice(removeIndex, 1);
            }  
            store.dispatch(updateTabs(activeTabs, closedTabs));
            store.dispatch(removeTabFromStack(key))
            const newActiveTab = store.getState().auth.activeTabsStack.at(-1);

            // If you're on Tab A and close Tab B, there's no need to "change" to Tab A again
            if (newActiveTab !== currentActiveTab) {
                _changeActiveTab(newActiveTab, currentActiveTab === key);
            }

            RemoveStorageByKeyIncludesValue(key);
            removeUIState(key);
        }
        allowChangeTab(action);
    }

    const changeActiveTab = (key: string) => {
        store.dispatch(pushTabToStack(key));
        _changeActiveTab(key)
    }

    const _changeActiveTab = (key: string, forceRefresh: boolean = false) => {
        const action = () => {
            if(forceRefresh){
                store.dispatch(setActiveTab(''));
            }
            saveTabIdForCaching(key);
            store.dispatch(setActiveTab(key));
        }
        allowChangeTab(action);        
    }

    const allowChangeTab = (action: any) => {
        const componentStateChanged: boolean = store.getState().auth.componentStateChanged;
        if(componentStateChanged){
            handleMultipleChange({
                confirmationVisible:true,
                processAction: action
            })
        }
        else {            
            action();
        }
    }

    const isTabOpen = (tabId: string): boolean => {
        const activeTabs: IMenuItem[] = store.getState().auth.activeTabs;
        return activeTabs.some((tab: IMenuItem) => tab.item.id === tabId);
    }


    const saveTabIdForCaching = (key: string) => {
        const activeTabs: IMenuItem[] = store.getState().auth.activeTabs;
        const activeTab = activeTabs.find((item: IMenuItem) => item.item.id === key)
        if (activeTab) {
            sessionStorage.setItem(currentPageSessionItemKey, activeTab.item.virtualPath ?? '');
            sessionStorage.setItem(currentTabIdItemKey, activeTab.item.id ?? '');
        } else {
            sessionStorage.setItem(currentPageSessionItemKey, '');
            sessionStorage.setItem(currentTabIdItemKey, dashboardItemId);
        }
    }

    const enrichTabWithCache = (tab: IMenuItem): IMenuItem => {
        const config = getCacheConfig(tab.item.virtualPath);

        return {
            ...tab,
            item: {
                ...tab.item,
                keepMounted: config.keepMounted,
                useApiCache: config.apiCache
            }
        };
    }

    useEffect(() => {
        const GetInformation = async () => {
            const userService = new UserService();
            const organizationService = new OrganizationService();
            let menuResponse = [];
            if (menuStructureSelector.length > 0) {
                menuResponse = menuStructureSelector;
            }
            else {
                menuResponse = await userService.GetMenu();
                store.dispatch(setMenuStructure(menuResponse));
            }
            const [permissionResponse, user] = await Promise.all([
                userService.GetUserPermissions(),
                userService.getUser(store)
            ])
            if(user && user.claims){
                store.dispatch(setSideBarReducred(IsSideBarReducedByDefault(user.claims)));
            }
            handleIndividualChange({
                MenuStructure: menuResponse,
                Permissions: permissionResponse,
                setNotificationMessage: (val: string | ReactNode | undefined) => handleIndividualChange(val, "message"),
                setSeverityType: (val: Severity) => handleIndividualChange(val, "severityType"),
                addTab: addTab,
                changeActiveTab: changeActiveTab,
                closeAllTabs: closeAllTabs,
                removeTab: removeTab,
                replaceTab: replaceTab,
                isTabOpen: isTabOpen
            }, "globalInfo");
        }
        GetInformation();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        registerGlobalAlert((severity, msg) => {
            handleIndividualChange(severity, "severityType");
            handleIndividualChange(msg, "message");
        });

        registerGlobalRemoveTab((key: string) => {
            removeTab(key)
        })

        registerGlobalChangeActiveTabFn((key: string) => {
            changeActiveTab(key)
        })
    }, []);

    return (
        // the Provider gives access to the context to its children
        <GlobalContext.Provider value={componentState.globalInfo}>
            <ConfirmModal confirmMessage={t('global.modals.confirmleavepage')}
                confirmTitle={t('global.modals.confirmunsavedtitle')}
                handleVisible={(visible) => {handleIndividualChange(visible,"confirmationVisible")}}            
                visible={componentState.confirmationVisible}
                confirmFunction={componentState.processAction}
                />
            <GeneralSnackBar message={componentState.message} setMessage={(val: string | undefined) => handleIndividualChange(val, "message")} severityType={componentState.severityType} />                
            {props.children}
        </GlobalContext.Provider>
    );
};

export { GlobalContext, GlobalContextProvider };
