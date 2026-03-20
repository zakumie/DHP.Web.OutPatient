import React from 'react';
import { CRow, CCol } from "@coreui/react-pro";
import { EncounterVisitTypeIcon } from '../icons/EncounterVisitTypeIcon';

interface EncounterNameProps {
    isSignedEncounter: boolean;
    visitType?: string;
    children: React.ReactNode;
    onClick?: () => void;
    style?: React.CSSProperties;
    className?: string;
    variant?: 'notification' | 'table';
    isEncounterExists?: boolean;
}

export const EncounterName: React.FC<EncounterNameProps> = ({
    isSignedEncounter,
    visitType,
    children,
    onClick,
    style = {},
    className = '',
    variant = 'notification',
    isEncounterExists = false,
}) => {
    let iconColor = '#6B7A99';

    if (isSignedEncounter) {
        iconColor = '#279500';
    } else if (isEncounterExists) {
        iconColor = '#FF0000';
    }

    const defaultStyle: React.CSSProperties = {
        cursor: 'pointer',
        fontWeight: 'bold',
        display: 'flex',
        ...style
    };

    const tableStyle: React.CSSProperties = {
        textDecoration: 'underline',
        cursor: 'pointer',
        ...style
    };

    if (variant === 'table') {
        return (
            <CRow>
                <CCol xs={1} md={1} xl={1}>
                    <EncounterVisitTypeIcon
                        isSignedEncounter={isSignedEncounter}
                        visitType={visitType}
                        variant="table"
                        color={iconColor}
                    />
                </CCol>
                <CCol style={{ paddingLeft: "0.5rem" }}>
                    <span 
                        className={className}
                        onClick={onClick}
                        style={tableStyle}
                    >
                        {children}
                    </span>
                </CCol>
            </CRow>
        );
    }

    return (
        <span 
            style={defaultStyle}
            onClick={onClick}
            className={className}
        >
            <EncounterVisitTypeIcon
                isSignedEncounter={isSignedEncounter}
                visitType={visitType}
                variant={variant}
                color={iconColor}
            />
            {children}
        </span>
    );
};
