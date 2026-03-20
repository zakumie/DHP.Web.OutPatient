import { memo, useCallback, useMemo } from 'react';
import { useCacheContext } from 'contexts/CacheContext';
import { useUserFormatDateTime } from 'modules/format-datetime';
import ReloadButtonBase from './ReloadButtonBase';

interface ReloadHTMLCacheButtonProps {
    tabId: string
}

/**
 * HTML Cache reload button wrapper.
 * Handles the logic for HTML cache management and delegates UI to ReloadButtonBase.
 */
const ReloadHTMLCacheButton = ({
    tabId
}: ReloadHTMLCacheButtonProps) => {
    const { reloadHTMLCache, ensureCacheTime, cleanCache } = useCacheContext();
    const formatDateTime = useUserFormatDateTime();
    const handleReloadClick = useCallback(() => {
        reloadHTMLCache(tabId)
        cleanCache()
    }, [tabId, reloadHTMLCache]);
    const formattedTime = useMemo(() =>  formatDateTime(ensureCacheTime(tabId)), [tabId, ensureCacheTime, formatDateTime]);

    return (
        <ReloadButtonBase
            onClick={handleReloadClick}
            lastRefreshed={formattedTime}
        />
    );
};

export default memo(ReloadHTMLCacheButton);
