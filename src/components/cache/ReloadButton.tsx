import { memo, useEffect, useState } from 'react';
import { useCacheContext } from 'contexts/CacheContext';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';
import { dashboardItemId } from 'constants/globalConstants';
import { IMenuItem, IsSPAModeEnabled } from 'helpers/MenuHelper';
import store from 'store';
import { useUserFormatDateTime } from 'modules/format-datetime';
import ReloadButtonBase from './ReloadButtonBase';
import { CacheManager } from './CacheManager';

interface ReloadButtonProps {
    className?: string
}

const ReloadButton = ({
    className = ''
}: ReloadButtonProps) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const claims = user?.claims;
    const { cleanCache, ensureCacheTime, getCacheTime } = useCacheContext();
    const formatDateTime = useUserFormatDateTime();
    const activeTabSelector = (state: RootState) => state.auth.activeTab;
    const activeTabs: IMenuItem[] = store.getState().auth.activeTabs;
    const activeTabId = useSelector(activeTabSelector) ?? dashboardItemId;
    const activeTab = activeTabs.find((item: IMenuItem) => item.item.id === activeTabId)
    const enabledCache = IsSPAModeEnabled(claims)
        && CacheManager.isCachingEnabled()
        && activeTab
        && activeTab.item.useApiCache
    const [formattedTime, setFormattedTime] = useState(() => {
        const currentDateTime = getCacheTime(activeTabId);
        return currentDateTime ? formatDateTime(currentDateTime) : '';
    });

    useEffect(() => {
        const currentDateTime = getCacheTime(activeTabId);

        if (!currentDateTime) {
            const newTime = ensureCacheTime(activeTabId);
            setFormattedTime(formatDateTime(newTime));
        } else {
            setFormattedTime(formatDateTime(currentDateTime));
        }
    }, [activeTabId, ensureCacheTime]);
    
    return (
        <ReloadButtonBase
            onClick={cleanCache}
            lastRefreshed={formattedTime}
            className={className}
            show={enabledCache}
        />
    );
};

export default memo(ReloadButton);