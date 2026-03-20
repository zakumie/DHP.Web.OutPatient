import { CButton, CTooltip } from "@coreui/react-pro"

interface IconButtonProps {
    tooltipContent: string,
    iconImage?: string,
    icon?: React.ReactNode,
    showTooltip?: boolean,
    disabled?: boolean,
    callback: () => (void | Promise<void>)
}

export const IconButton = ({ tooltipContent, disabled, iconImage, icon, showTooltip = true, callback }: IconButtonProps) => {
    const iconContent = iconImage && <img src={iconImage} alt={tooltipContent} style={{ opacity: `${disabled ? '0.5' : 1}` }} className="patient-icon-image" />;

    return (
        <>{
        disabled ?
            <CButton className={"btn-main-default-disabled"}>
                {icon} {iconContent} {tooltipContent}
            </CButton> :
            showTooltip ?
                <CTooltip content={tooltipContent}>
                    <CButton onClick={callback} className={"btn-main-default"}>
                        {icon} {iconContent} {tooltipContent}
                    </CButton>
                </CTooltip> :
                <CButton 
                    onClick={callback} 
                    className={"btn-main-default"}>
                    {icon} {iconContent} {tooltipContent}
                </CButton>
        }</>
    )
}