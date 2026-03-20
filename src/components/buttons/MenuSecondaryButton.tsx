import * as React from 'react';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { CTooltip } from '@coreui/react-pro';
import { KeyValuePair } from 'services/AdministrationService';
import { SecondaryButton } from 'components/buttons/SecondaryButton';

interface MenuButtonProps {
    id: string,
    tooltipContent: string,
    iconImage?: string,
    icon?: React.ReactNode,
    showTooltip?: boolean,
    disabled?: boolean,
    items: KeyValuePair[],
    callback: (value: KeyValuePair) => (void),
}

export default function MenuSecondaryButton({ id, tooltipContent, disabled, iconImage, icon, items, showTooltip = true, callback }: MenuButtonProps) {
    const iconContent = iconImage && <img src={iconImage} alt={tooltipContent} style={{ opacity: `${disabled ? '0.5' : 1}` }} className="patient-icon-image" />;
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = (value?: KeyValuePair | null) => {
        setAnchorEl(null);
        if(value != null){
            callback(value);
        }        
    };

    return (
        <>
            <>{ disabled ?
                <SecondaryButton disabled>
                    {icon} {iconContent} {tooltipContent}
                </SecondaryButton> :
                    showTooltip ?
                        <CTooltip content={tooltipContent}>
                            <span>
                                <SecondaryButton id={`menu-button-${id}`}
                                    aria-controls={open ? 'basic-menu' : undefined}
                                    aria-haspopup="true"
                                    aria-expanded={open ? 'true' : undefined}
                                    onClick={handleClick}
                                >
                                    {icon} {iconContent} {tooltipContent}
                                </SecondaryButton>
                            </span>
                        </CTooltip> :
                        <SecondaryButton id={`menu-button-${id}`}
                            aria-controls={open ? 'basic-menu' : undefined}
                            aria-haspopup="true"
                            aria-expanded={open ? 'true' : undefined}
                            onClick={handleClick}
                        >
                            {icon} {iconContent} {tooltipContent}
                        </SecondaryButton>
            }</>
            <Menu
                id="basic-menu"
                anchorEl={anchorEl}
                open={open}                
                onClose={() => handleClose()}
                MenuListProps={{
                    'aria-labelledby': `menu-button-${id}`,
                }}
            >
                {
                    items.map((keyValuePair, index) => (
                        <MenuItem key={`menu-button-${id}-item-${index}`} style={{fontSize: '14px'}} onClick={() => handleClose(keyValuePair)}>{keyValuePair.value}</MenuItem>
                    ))
                }
            </Menu>
        </>
    );
}