import { memo } from 'react';
import { t } from 'i18next';
import RefreshIcon from '@mui/icons-material/Refresh';
import clsx from 'clsx';
import styles from './ReloadButtonBase.module.scss';

interface ReloadButtonBaseProps {
    onClick: () => void;
    lastRefreshed: string;
    className?: string;
    show?: boolean;
}

/**
 * Base presentational component for reload buttons.
 * Handles only the UI rendering - no business logic.
 * Use ReloadButton or ReloadHTMLCacheButton wrappers for cache-specific logic.
 */
const ReloadButtonBase = ({
    onClick,
    lastRefreshed,
    className = '',
    show = true
}: ReloadButtonBaseProps) => {
    if (!show) return null;

    return (
        <span className={clsx(styles.reloadButton, className)}>
            <RefreshIcon
                onClick={onClick}
                className={styles.refreshIcon}
            />
            {t('global.labels.lastrefreshed')}: {lastRefreshed}
        </span>
    );
};

export default memo(ReloadButtonBase);
