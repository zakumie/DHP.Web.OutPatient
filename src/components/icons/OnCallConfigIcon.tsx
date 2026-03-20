import React from 'react';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import styles from './OnCallConfigIcon.module.scss';

type OnCallConfigIconSize = 'small' | 'medium';

interface OnCallConfigIconProps {
    isActive?: boolean;
    size?: OnCallConfigIconSize;
    className?: string;
}

export const OnCallConfigIcon: React.FC<OnCallConfigIconProps> = ({
    isActive = false,
    size = 'medium',
    className,
}) => {
    const sizeClass = size === 'small' ? styles.small : styles.medium;
    const stateClass = isActive ? styles.active : styles.inactive;

    return (
        <BuildCircleIcon
            className={`${styles.icon} ${sizeClass} ${stateClass} ${className || ''}`}
        />
    );
};

export default OnCallConfigIcon;
