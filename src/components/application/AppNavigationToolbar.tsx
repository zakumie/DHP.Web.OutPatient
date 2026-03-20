import { Suspense, useMemo, useCallback, useContext } from 'react';
import { CDropdown, CDropdownDivider, CDropdownItem, CDropdownMenu, CDropdownToggle, CImage, CSpinner, CTooltip } from '@coreui/react-pro';
import Home from '../../pages/Home';
import styles from './AppNavigationToolbar.module.scss';
import CancelIcon from '@mui/icons-material/Cancel';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import ReloadHTMLCacheButton from '../cache/ReloadHTMLCacheButton';
import { lazy } from 'react';
import GenericPage from '../../pages/generic/GenericPage';
import ParentNavigationPage from '../../pages/generic/ParentNavigationPage';
import { useSelector } from 'react-redux';
import { RootState } from '../../reducers';
import { IMenuItem } from '../../helpers/MenuHelper';
import { dashboardItemId } from '../../constants/globalConstants';
import { t } from 'i18next';
import { Avatar, styled } from '@mui/material';
import PatientPage from '../../pages/patient/PatientPage';
import dashboard from '../../assets/images/menu-icons/dashboard.png'
import { TeleHealth } from '../../pages/TeleHealth';
import { VideoProvider } from '../../contexts/VideoContext';
import { ChatProvider } from '../../contexts/ChatContext';
import FeedbackButton from '../../views/feedback/components/FeedbackButton';
import { useGlobalContext } from '../../hooks/useCustomContexts';
import VideoRoom from 'components/telehealth/VideoRoom';
import { SignalRConnectionContext } from 'contexts/SignalRConnectionContext';
import { useCacheContext } from 'contexts/CacheContext';
import { CacheManager } from '../cache/CacheManager';

const isUseHTMLCache = (menuItem: IMenuItem) => {
    return CacheManager.isCachingEnabled() && menuItem.item.keepMounted;
}

// Created at module level to ensure stable component identity
// These stay MOUNTED once loaded - CSS visibility toggle prevents re-embedding
const cachingComponents: Record<string, React.LazyExoticComponent<() => JSX.Element>> = {}

const registerCachingComponent = (menuItem: IMenuItem) => {
    if (!cachingComponents[menuItem.item.id]) {
        cachingComponents[menuItem.item.id] = lazy(() =>
            import(`../../pages/${menuItem.item.virtualPath}`).catch((err) => {
                console.error(`[Cache] Failed to load component: ${menuItem.item.virtualPath}`, err)
                return {
                    default: () => (
                        <GenericPage name={menuItem.item.name} />
                    )
                }
            })
        )
    }
}

interface StyledTabProps {
    label: any;
    value: string,
    disabled?: boolean
}

const StyledTab = styled((props: StyledTabProps) => (
    <Tab disableRipple {...props} />
))(() => ({
    textTransform: 'none',
    fontSize: 'var(--cui-nav-link-font-size)',
    fontWeight: 'var(--cui-nav-link-font-weight)',
    marginRight: 0,
    color: '#FFF',
    backgroundColor: '#051923',
    borderLeft: '1px solid #051923',
    borderRadius: '10px 10px 0 0',
    borderRight: '1px solid #051923',
    boxShadow: '3px 0 3px rgba(0,0,0,.25)',
    minWidth: '200px',
    marginTop: '2px',
    height: '38px',
    minHeight: '38px',
    marginLeft: '-2px',
    lineHeight: 'var(--cui-body-line-height)',
    '&.Mui-disabled': {
        color: '#FFF',
    },
    '&.Mui-selected': {          
        backgroundColor: '#F3F4F6',
        borderBottom: 'none',
        color: '#000',
        textDecoration: 'none'
    },
    '&.Mui-focusVisible': {
        backgroundColor: 'rgba(100, 95, 228, 0.32)',
    },
    '&.Mui-selected img': {
        filter: 'brightness(0%)'
    },
    '&::after': {
        content: '""',
        position: 'absolute',
        right: '0',
        top: '9px',
        width: '2px',
        height: '20px',
        backgroundColor: '#D5D8DE',
        display: 'none',
    },
    '&:not(.Mui-selected)': {
        '&::after': {
            display: 'block',
        },
        '&:has(+ .Mui-selected)::after': {
            display: 'none',
        },
    },
}));

// selectors
const tabsSelector = (state: RootState) => state.auth.activeTabs;
const activeTabSelector = (state: RootState) => state.auth.activeTab;
const closedTabsSelector = (state: RootState) => state.auth.closedTabs;

const sideBarReducedSelector = (state: RootState) => state.auth.sideBarReduced


export default function AppNavigationToolbar() {
    const tabs: IMenuItem[] = useSelector(tabsSelector);
    const activeTab: string = useSelector(activeTabSelector) ?? dashboardItemId;
    const closedTabs: IMenuItem[] = useSelector(closedTabsSelector);
    const sideBarReduced: boolean = useSelector(sideBarReducedSelector);

    const globalInfo = useGlobalContext();
    const { 
        cacheKey, 
        clearCacheTime, 
        getHTMLCacheReloadKey,
        ensureHTMLCacheReloadKey,
        clearHTMLCacheReloadKey
    } = useCacheContext();
    const { getConnectionStatusByConnectionId } = useContext(SignalRConnectionContext)

    const ellipsisImg = require(`../../assets/images/menu-icons/ellipsisvertical.png`)

    function removeSingleTab(event: React.MouseEvent<HTMLElement | SVGSVGElement, MouseEvent>, menuItem?: IMenuItem | undefined) {
        event.preventDefault();
        event.stopPropagation();
        if (menuItem) {
            globalInfo?.removeTab(menuItem.item.id);

            if (CacheManager.isCachingEnabled() && menuItem.item.useApiCache) {
                clearCacheTime(menuItem.item.id);
            }
            
            if (CacheManager.isCachingEnabled() && menuItem.item.keepMounted) {
                clearHTMLCacheReloadKey(menuItem.item.id);
            }
        } else {
            globalInfo?.closeAllTabs();
        }
    }

    function renderTabLabel(item: IMenuItem) {
        const content = <table className='align-content-center w-100'>
            <tbody>
                <tr>
                    {getConnectionStatusByConnectionId(item.item.id) ? <CSpinner style={{ width: "20px", height: "20px" }} /> : (item.item.badgeText) ? 
                    <td style={{ width: '20px' }}>
                        <Avatar sx={{ width: 24, height: 24, color: 'black', backgroundColor: '#D5D8DE', fontSize: 11 }}>{item.item.badgeText}</Avatar>
                    </td>
                        : (item.item.iconPath || item.item.menuIconPath) ? <td style={{ width: '20px' }}>
                            <img style={{ width: 24, height: 24 }} src={require(`../../assets/images/${item.item.iconPath || item.item.menuIconPath}`)} />
                        </td>
                            : null}
                    <td className="text-center">
                        {(t('features.' + item.item.id) === 'features.' + item.item.id) ? item.item.name : t('features.' + item.item.id) ?? item.item.name}
                    </td>
                    <td style={{ width: '10px' }}>
                        <CancelIcon data-test-id="close-tab-btn" sx={{ width: 20, height: 20, color: "#b1b1b1" }} onClick={(event) => { removeSingleTab(event, item) }} />
                    </td>
                </tr>
            </tbody>
        </table>;
        return ((item.item.tooltipText ?? '').length > 0)
            ? <CTooltip placement='bottom' content={item.item.tooltipText}>{content}</CTooltip>
            : content
    }

    interface TabComponentProps {
        menuItem: IMenuItem
        children: any
    }

    const TabComponent = ({ menuItem, children }: TabComponentProps) => {
        return activeTab === menuItem.item.id
            ? <TabPanel role="tabpanel" className="primary-tab" aria-labelledby="permissions-tab" value={menuItem.item.id}>
                <Suspense fallback={<CSpinner color="primary" variant="grow" />}>
                    {children}
                </Suspense>
            </TabPanel>
            : <></>
    }
    const renderTabContent = (menuItem: IMenuItem, index: number) => {
        if (CacheManager.isCachingEnabled() && menuItem.item.keepMounted) {
            return null;
        }

        switch (menuItem.item.type) {
            case 'PatientChart':
                return (
                    <TabComponent key={index} menuItem={menuItem}>
                        <PatientPage patientId={menuItem.item.props.patientId} orgId={menuItem.item.props.orgId} openedTab={1} />
                    </TabComponent>
                )
            case 'PatientDetail':
                return (
                    <TabComponent key={index} menuItem={menuItem}>
                        <PatientPage patientId={menuItem.item.props.patientId} orgId={menuItem.item.props.orgId} openedTab={2} />
                    </TabComponent>
                )
            case 'TeleHealth':
                return (
                    <TabComponent key={index} menuItem={menuItem}>
                        <VideoProvider>
                            <ChatProvider>
                                <TeleHealth roomName={menuItem.item.props.roomName} />
                            </ChatProvider>
                        </VideoProvider>
                    </TabComponent>
                )
            case 'TeleHealthSection':
                return (
                    <TabComponent key={index} menuItem={menuItem}>
                        <VideoRoom section={menuItem.item.props.section} encounterId={menuItem.item.props.encounterId} orgId={menuItem.item.props.orgId} patientId={menuItem.item.props.patientId} />
                    </TabComponent>
                )

            default:
                if (isUseHTMLCache(menuItem)) {
                    return null;
                }

                let Element: any = (lazy(() => import(`../../pages/${menuItem.item.virtualPath ?? "Home"}`).catch((err) => {
                    return {
                        default: () => (menuItem.children.length > 0) ? <ParentNavigationPage parentItem={menuItem} />
                            : <GenericPage name={t('features.' + menuItem.item.id) ?? menuItem.item.name} />
                    }
                })));

                return Element && (
                    <TabComponent key={index} menuItem={menuItem}>
                        <Element {...menuItem.item.props} />
                    </TabComponent>
                )
        }
    };    

    const tabContent = useMemo(() => {
        return <>
            {
                (activeTab === dashboardItemId)
                    ? <TabPanel className='primary-tab' role="tabpanel" aria-labelledby="features-tab" value={dashboardItemId}>
                        <Home />
                    </TabPanel>
                    : <></>
            }

            {tabs?.map(renderTabContent) ?? null}
        </>
    }, [activeTab, cacheKey])

    const onChangeTabHandler = useCallback((_: React.SyntheticEvent, newValue: string) => {
       
        globalInfo?.changeActiveTab(newValue)
    }, [globalInfo]);

    return (
        <TabContext value={activeTab}>
            <span className={`main-navigation-tabs ${sideBarReduced ? 'side-bar-collapsed' : 'side-bar-expanded'}`}>
                <TabList
                    onChange={onChangeTabHandler}
                    variant="scrollable"
                    scrollButtons="auto"
                    style={{ display: 'inline-flex' }}
                    aria-label="permissions-tab"
                >
                    <StyledTab data-test-id="dashboard-tab" value={dashboardItemId} label={<table style={{ alignContent: 'center', width: '100%' }}>
                        <tbody>
                            <tr>
                                <td style={{ width: '20px' }}>
                                    <CImage alt="dashboard-icon" src={dashboard} width={20} height={20} />
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    {t('features.' + dashboardItemId) ?? "Dashboard"}
                                </td>
                            </tr>
                        </tbody>
                    </table>} />
                    {
                        (tabs)
                            ? tabs.map((item: IMenuItem, index: number) => {
                                return <StyledTab data-test-id={`${item.item.name}-${item.item.virtualPath}-tab`} key={index} value={item.item.id} label={renderTabLabel(item)} />
                            })
                            : null
                    }
                </TabList>
                <span style={{ display: 'inline-block', verticalAlign: 'top', alignContent: 'center' }}>
                    <CTooltip content={t('global.toolbar.tooltips.viewmoreactions')} placement="right">
                        <CDropdown variant="btn-group">
                            <CDropdownToggle caret={false} className={"more-actions"} color="secondary" aria-label="button" data-test-id="view-more-actions-button">
                                <img src={ellipsisImg} className="menu-icon" />
                            </CDropdownToggle>
                            <CDropdownMenu>
                                <CDropdownItem disabled={!(tabs && tabs.length > 0)} onClick={(event) => !(tabs && tabs.length > 0) ? {} : removeSingleTab(event)} href="#">{t('global.toolbar.items.closealltabs')}</CDropdownItem>
                                <CDropdownDivider />
                                {
                                    (closedTabs.length > 0) ? null : <CDropdownItem disabled>{t('global.toolbar.items.norecentclosedtabs')}</CDropdownItem>
                                }
                                {
                                    closedTabs.map((item: IMenuItem, index: number) => {
                                        return <CDropdownItem onClick={() => { globalInfo?.addTab(item) }} key={index}>{(t('features.' + item.item.id) === 'features.' + item.item.id) ? item.item.name : t('features.' + item.item.id) ?? item.item.name}</CDropdownItem>
                                    })
                                }
                            </CDropdownMenu>
                        </CDropdown>
                    </CTooltip>
                </span>
                <FeedbackButton />
            </span>
            {tabContent}

            {/* Render page allow HTML caching - Rendered with CSS visibility toggle to prevent iframe re-embedding */}
            {/* NOTE: MUI v7+ has keepMounted prop on TabPanel, this provides equivalent for MUI v5 */}
            {CacheManager.isCachingEnabled() && (
                <div className={styles.htmlCacheContainer}>
                    {tabs?.filter(isUseHTMLCache).map(menuItem => {
                        if (!cachingComponents[menuItem.item.id]) {
                            registerCachingComponent(menuItem)
                        }

                        const DashboardComponent = cachingComponents[menuItem.item.id]
                        if (!DashboardComponent) return null

                        const isActive = activeTab === menuItem.item.id
                        // Use reload key to force remount when reload button is clicked
                        ensureHTMLCacheReloadKey(menuItem.item.id);
                        const reloadKey = getHTMLCacheReloadKey(menuItem.item.id);
                        const key = `${menuItem.item.id}-${reloadKey}`;

                        return (
                            <div
                                key={key}
                                role="tabpanel"
                                className={styles.htmlCachePanel}
                                style={{ display: isActive ? 'flex' : 'none' }}
                                aria-labelledby={`${menuItem.item.id}-tab`}
                                aria-hidden={!isActive}
                            >
                                <ReloadHTMLCacheButton tabId={menuItem.item.id} />
                                <Suspense fallback={<CSpinner color="primary" variant="grow" />}>
                                    <DashboardComponent {...menuItem.item.props} />
                                </Suspense>
                            </div>
                        )
                    })}
                </div>
            )}
        </TabContext>
    );
}