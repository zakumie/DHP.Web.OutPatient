import React from 'react';

export type IconVariant = 'header' | 'header-standard' | 'notification' | 'table';

export const getVariantStyles = (variant?: IconVariant): React.CSSProperties => {
    switch (variant) {
        case 'header':
            return {
                width: '1.25rem',
                height: '1.25rem',
                fontSize: '1rem',
                color: '#6B7A99',
                cursor: 'pointer'
            };
        case 'header-standard':
            return {
                width: '1rem',
                height: '1rem',
                fontSize: '1rem',
                color: '#6B7A99',
                cursor: 'pointer'
            };
        case 'notification':
            return {
                width: '0.875rem',
                height: '0.875rem',
                fontSize: 'inherit',
                marginRight: '0.125rem',
            };
        case 'table':
        default:
            return {
                width: '1rem',
                height: '1rem',
                fontSize: '1rem',
            };
    }
};
