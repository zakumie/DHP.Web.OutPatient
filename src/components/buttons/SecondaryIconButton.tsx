import { CTooltip } from "@coreui/react-pro";
import { SecondaryButton } from "./SecondaryButton";

interface IconButtonProps {
    tooltipContent: string,
    iconImage?: string,
    icon?: React.ReactNode,
    showTooltip?: boolean,
    disabled?: boolean,
    callback: () => (void | Promise<void>)
}

export const SecondaryIconButton = ({ tooltipContent, disabled, iconImage, icon, showTooltip = true, callback }: IconButtonProps) => {
    const iconContent = iconImage && <img src={iconImage} alt={tooltipContent} style={{ opacity: `${disabled ? '0.5' : 1}` }} className="patient-icon-image" />;

    return (
        <>{
        disabled ?
            <SecondaryButton disabled>
                {icon} {iconContent} {tooltipContent}
            </SecondaryButton> :
            showTooltip ?
                <CTooltip content={tooltipContent}>
                    <span>
                        <SecondaryButton onClick={callback}>
                            {icon} {iconContent} {tooltipContent}
                        </SecondaryButton>
                    </span>
                </CTooltip> :
                <SecondaryButton
                    onClick={callback}>
                    {icon} {iconContent} {tooltipContent}
                </SecondaryButton>
        }</>
    )
}