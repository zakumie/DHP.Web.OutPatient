import { CLoadingButton } from "@coreui/react-pro"
import { CLoadingButtonProps } from "@coreui/react-pro/dist/components/loading-button/CLoadingButton"
import { ButtonHTMLAttributes, DetailedHTMLProps } from "react"

interface SecondaryButtonProps extends DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement> {};
interface SecondaryLoadingButtonProps extends CLoadingButtonProps {};

export const SecondaryButton = ({...props}: SecondaryButtonProps) => {

    return (
        <button
            {...props}
            className={`secondary-button${props.className ? ` ${props.className}` : ""}`}
        />
    )

}

export const SecondaryLoadingButton = (props: SecondaryLoadingButtonProps) => {
    return (
        <CLoadingButton
            {...props}
            className={`secondary-button${props.className ? ` ${props.className}` : ""}`}
        />
    )
}