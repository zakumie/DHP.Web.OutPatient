import React, { useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { Skeleton } from '@mui/material';
import { ImageEffect, getEffectStyles } from './getEffectStyles';
import defaultPlaceholderImg from './unable-to-load-image-placeholder.jpg';

export { ImageEffect };

interface LazyImageProps {
    src: string;
    alt: string;
    width?: string | number;
    height?: string | number;
    style?: React.CSSProperties;
    effect?: ImageEffect;
    placeholderSrc?: string;
}

export function LazyImage({
    src,
    alt,
    width = '100%',
    height = '100%',
    style = {},
    effect = ImageEffect.FADE,
    placeholderSrc = defaultPlaceholderImg,
}: LazyImageProps): JSX.Element {
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState(false);

    return (
        <div
            ref={ref}
            style={{
                position: 'relative',
                width,
                height,
                overflow: 'hidden',
                ...style,
            }}
        >
            {!loaded && !error && <Skeleton variant="rectangular" width="100%" height="100%"/>}

            {inView && (
                <img
                    src={error ? placeholderSrc : src}
                    alt={alt}
                    onLoad={() => setLoaded(true)}
                    onError={() => {
                        setError(true);
                        setLoaded(true);
                    }}
                    style={getEffectStyles(effect, loaded)}
                />
            )}
        </div>
    );
}
