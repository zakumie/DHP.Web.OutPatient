import { CTooltip, CButton } from "@coreui/react-pro";
import { MouseEventHandler, ReactNode } from "react";

interface ActionButtonProps {
    tooltipText?: ReactNode;
    tooltipPlacement?: 'left' | 'right' | 'top' | 'bottom';
    text?: ReactNode;
    onClick?: MouseEventHandler<HTMLButtonElement>;
    color?: string;
    disabled?: boolean;
    icon?: ReactNode;
    isOutline?: boolean;
    inputClassName?: string;
}

const ActionButton = ({ tooltipText, tooltipPlacement, text, onClick, color, disabled, icon, isOutline, inputClassName }: ActionButtonProps)  => {

    let buttonContent = (
        <CButton className={inputClassName} disabled={disabled} color={color} shape="square" variant={isOutline ? "outline" : undefined} size="sm" onClick={onClick} >
            <table>
                <tbody>
                    <tr>
                        {
                            icon && <td>{icon}</td>
                        }
                        {
                            text && <td>{text}</td>
                        }  
                    </tr>
                </tbody>
            </table>
        </CButton>
    )

    return ( 
        <>
            {
                tooltipText ? 
                <CTooltip content={tooltipText} placement={tooltipPlacement ?? "left"}>
                    {buttonContent}
                </CTooltip> :
                buttonContent
            }
        </> 
    )
}

export default ActionButton;
