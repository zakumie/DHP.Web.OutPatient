import React from 'react';
import { getVariantStyles, IconVariant } from './iconStyles';
import { SvgIcon, SvgIconProps } from '@mui/material';
import { ReactComponent as TeleHealthLinearSvg } from './TeleHealthLinear.svg';
import { ReactComponent as TeleHealthSolidSvg } from './TeleHealthSolid.svg';

type TeleHealthIconVariant = IconVariant;
type TeleHealthIconType = 'linear' | 'solid';

interface TeleHealthIconProps {
    variant?: TeleHealthIconVariant;
    iconType?: TeleHealthIconType;
    color?: string;
    style?: React.CSSProperties;
    title?: string;
    className?: string;
    onClick?: () => void;
}

export const TeleHealthIcon: React.FC<TeleHealthIconProps> = ({
    variant,
    iconType = 'linear',
    color,
    style = {},
    title = 'Tele Health Visit',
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

    const IconComponent = iconType === 'solid' ? TeleHealthSolidSvg : TeleHealthLinearSvg;

    return (
        <SvgIcon {...svgIconProps}>
            <IconComponent />
        </SvgIcon>
    );
};
