import { ButtonHTMLAttributes, DetailedHTMLProps, ReactNode } from "react"

interface TertiaryButtonProps extends DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement> {
    icon?: ReactNode
};

export const TertiaryButton = ({icon, ...props}: TertiaryButtonProps) => {

    return (
        <button
            {...props}
            className={`tertiary-button${props.className ? ` ${props.className}` : ""}`}
        >
            {icon}
            {props.children}
        </button>
    )

}