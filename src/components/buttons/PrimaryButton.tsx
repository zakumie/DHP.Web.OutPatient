import { CLoadingButton } from "@coreui/react-pro"
import { CLoadingButtonProps } from "@coreui/react-pro/dist/components/loading-button/CLoadingButton"
import { ButtonHTMLAttributes, DetailedHTMLProps, forwardRef, ReactNode } from "react"

interface PrimaryLoadingButtonProps extends CLoadingButtonProps {};
interface PrimaryButtonProps extends DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement> {
    icon?: ReactNode
};

export const PrimaryLoadingButton = forwardRef<HTMLButtonElement, PrimaryLoadingButtonProps>(({...props}, ref) => {

    return (
        <CLoadingButton
            {...props}
            ref={ref}
            className={`primary-button${props.className ? ` ${props.className}` : ""}`}
        />
    )

})

export const PrimaryButton = ({icon, ...props}: PrimaryButtonProps) => {

    return (
        <button
            {...props}
            className={`primary-button${props.className ? ` ${props.className}` : ""}`}
        >
            {icon}
            {props.children}
        </button>
    )

}