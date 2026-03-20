import React from 'react';
import { IdentityError } from '../../helpers/ErrorsHelper';
import AlertsContainer from './AlertsContainer';

interface WarningAlertsContainerProps {
    warnings: IdentityError[],
    display?: boolean,
    title?: string
}

const WarningAlertsContainer: React.FC<WarningAlertsContainerProps> = ({warnings, title, display = warnings?.length > 0}) => {
    return (
        <>
            {Boolean(title && display) && <span style={{ fontWeight: 'bold' }}>{title}:</span>}
            <AlertsContainer errors={warnings} type={(display ? 'Warning' : undefined)} />
        </>
    );
}

export default WarningAlertsContainer;