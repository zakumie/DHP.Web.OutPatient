import React from 'react';
import { getVariantStyles, IconVariant } from './iconStyles';
import { SvgIcon, SvgIconProps } from '@mui/material';
import { ReactComponent as InPersonLinearSvg } from './InPersonLinear.svg';
import { ReactComponent as InPersonSolidSvg } from './InPersonSolid.svg';

type InPersonIconVariant = IconVariant;
type InPersonIconType = 'linear' | 'solid';

interface InPersonIconProps {
    variant?: InPersonIconVariant;
    iconType?: InPersonIconType;
    color?: string;
    style?: React.CSSProperties;
    title?: string;
    className?: string;
    onClick?: () => void;
}

export const InPersonIcon: React.FC<InPersonIconProps> = ({
    variant,
    iconType = 'linear',
    color,
    style = {},
    title = 'In Person Visit',
    className = '',
    onClick
}) => {
    const variantStyles = getVariantStyles(variant);
    const defaultStyle: React.CSSProperties = {
        ...variantStyles,
        ...(color && { color }),
        ...style
    };

    const svgIconProps: Partial<SvgIconProps> = {
        style: defaultStyle,
        titleAccess: title,
        className,
        onClick,
        inheritViewBox: true, // This preserves the original viewBox
        ...(color && { htmlColor: color }) // Use htmlColor for custom colors
    };

    const IconComponent = iconType === 'solid' ? InPersonSolidSvg : InPersonLinearSvg;

    return (
        <SvgIcon {...svgIconProps}>
            <IconComponent />
        </SvgIcon>
    );
};
