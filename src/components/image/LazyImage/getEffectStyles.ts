import React from 'react';

export enum ImageEffect {
    FADE = 'fade',
    BLUR = 'blur',
    ZOOM = 'zoom',
    NONE = 'none'
}

export const getEffectStyles = (effect: ImageEffect, loaded: boolean): React.CSSProperties => {
    const baseStyles: React.CSSProperties = {
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        position: 'absolute',
        top: 0,
        left: 0,
    };

    switch (effect) {
        case ImageEffect.FADE:
            return {
                ...baseStyles,
                opacity: loaded ? 1 : 0,
                transition: 'opacity 0.6s ease-in-out',
            };
        case ImageEffect.BLUR:
            return {
                ...baseStyles,
                opacity: loaded ? 1 : 0.8,
                filter: loaded ? 'blur(0)' : 'blur(10px)',
                transition: 'filter 0.6s ease-in-out, opacity 0.6s ease-in-out',
            };
        case ImageEffect.ZOOM:
            return {
                ...baseStyles,
                opacity: loaded ? 1 : 0.8,
                transform: loaded ? 'scale(1)' : 'scale(1.1)',
                transition: 'transform 0.6s ease-in-out, opacity 0.6s ease-in-out',
            };
        case ImageEffect.NONE:
            return baseStyles;
        default:
            return baseStyles;
    }
};
