import CIcon from '@coreui/icons-react';
import React from 'react';

interface StyledTagProps {
    text: string;
    href?: string;
    backgroundColor?: "primary" | "success" | "warning" | "danger" | string;
    textColor?: "primary" | "success" | "warning" | "danger" | string;
    width?: string;
    height?: string;
    fontSize?: string;
    borderRadius?: string;
    className?: string;
    padding?: string;
    marginLeft?: string;
    icon?: string | string[];
    iconPosition?: "left" | "right";
    marginBottom?: string
    onClick?: () => void;
}
const baseBgColors = {
    primary: "#e9f6ff",
    success: "#ccecd4",
    warning: "#f7eccf",
    danger: "#ffe4e1",
    purple: '#ffdeff'
};
const baseTextColors = {
    primary: "#2686e9",
    success: "#437a48",
    warning: "#ff8500",
    danger: "#d32f2f",
    purple: '#E021E0'
};

const StyledTag: React.FC<StyledTagProps> = ({
    text,
    href,
    backgroundColor = 'primary',
    textColor = 'primary',
    width = 'auto',
    height = 'auto',
    fontSize = '10px',
    className = '',
    borderRadius = '10px',
    icon,
    iconPosition = "left",
    padding = '2px 5px',
    marginLeft = '7px',
    marginBottom = '5px',
    onClick,
}) => {
    const bgColor = baseBgColors[backgroundColor as keyof typeof baseBgColors] || backgroundColor;
    const txtColor = baseTextColors[textColor as keyof typeof baseTextColors] || textColor;
    return (
        <a 
            href={href}
            onClick={onClick}
            className={className}
            style={{
                display: 'inline-block',
                backgroundColor: bgColor,
                color: txtColor,
                width,
                height,
                lineHeight: height,
                fontSize: fontSize,
                borderRadius,
                fontWeight: 'bold',
                marginLeft: marginLeft,
                padding: padding,
                textDecoration: 'none',
                textAlign: 'center',
                cursor: href || onClick ? 'pointer' : 'default',
                marginBottom: marginBottom
            }}
        >
            {icon && iconPosition === "left" && <span><CIcon icon={icon} size='sm' style={{paddingTop: 3, marginLeft: 2}}/></span>}
            <span>{text}</span>
            {icon && iconPosition === "right" && <span><CIcon icon={icon} size='sm' style={{paddingTop: 3, marginLeft: 2}}/></span>}
        </a>
    );
};

export default StyledTag;
