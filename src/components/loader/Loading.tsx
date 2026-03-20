import { CSpinner } from '@coreui/react-pro';
import React from 'react';

interface LoadingProps {
    color?: string;
    className?: string;
    minHeight?: string;
    variant?: string | null;
}
const Loading: React.FC<LoadingProps> = ({ color = 'primary', className = 'pb-5 pt-5', minHeight = 'auto', variant }) => {
    return (
        <div className={`d-flex justify-content-center align-content-center align-items-center w-100 ${className || ''}`} style={{ minHeight: minHeight }}>
           {
                !variant ? (
                    <CSpinner color={color} />
                ) : (
                    <>
                        <CSpinner color="primary" variant="grow" />
                        <CSpinner color="secondary" variant="grow" />
                        <CSpinner color="success" variant="grow" />
                        <CSpinner color="danger" variant="grow" />
                        <CSpinner color="warning" variant="grow" />
                        <CSpinner color="info" variant="grow" />
                        <CSpinner color="light" variant="grow" />
                        <CSpinner color="dark" variant="grow" />
                    </>
                )
           }
        </div>
       
    );
};

export default Loading;