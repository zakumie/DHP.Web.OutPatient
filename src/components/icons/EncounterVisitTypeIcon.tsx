import React from 'react';
import configData from '../../config.json';
import { InPersonIcon } from './InPersonIcon';
import { TeleHealthIcon } from './TeleHealthIcon';
import { IconVariant } from './iconStyles';

type EncounterVisitTypeIconVariant = IconVariant;

interface EncounterVisitTypeIconProps {
    isSignedEncounter: boolean;
    visitType?: string;
    variant?: EncounterVisitTypeIconVariant;
    color?: string;
    style?: React.CSSProperties;
    title?: string;
    className?: string;
    onClick?: () => void;
}

export const EncounterVisitTypeIcon: React.FC<EncounterVisitTypeIconProps> = ({
    isSignedEncounter,
    visitType = configData.ENCOUNTERS.VISITTYPEID_INPERSON,
    variant,
    color,
    style,
    title,
    className,
    onClick
}) => {
    const iconType = isSignedEncounter ? 'solid' : 'linear';
    
    if (visitType === configData.ENCOUNTERS.TELE_HEALTH) {
        return (
            <TeleHealthIcon
                variant={variant}
                iconType={iconType}
                color={color}
                style={style}
                title={title}
                className={className}
                onClick={onClick}
            />
        );
    }

    // Default to InPersonIcon for all other visit types
    return (
        <InPersonIcon
            variant={variant}
            iconType={iconType}
            color={color}
            style={style}
            title={title}
            className={className}
            onClick={onClick}
        />
    );
};
