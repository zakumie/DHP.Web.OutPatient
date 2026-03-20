import React from 'react';
import { IdentityError } from '../../helpers/ErrorsHelper';
import AlertsContainer from './AlertsContainer';

interface ErrorAlertsContainerProps {
    errors: IdentityError[],
    display?: boolean,
    title?: string
}

const ErrorAlertsContainer: React.FC<ErrorAlertsContainerProps> = ({errors, title, display = errors?.length > 0}) => {
    return (
        <>
            {Boolean(title && display) && <span style={{ fontWeight: 'bold' }}>{title}:</span>}
            <AlertsContainer errors={errors} type={(display ? 'Error' : undefined)} />
        </>
    );
}

export default ErrorAlertsContainer;