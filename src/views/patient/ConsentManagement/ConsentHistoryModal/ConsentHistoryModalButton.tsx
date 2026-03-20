import { t } from 'i18next';
import React, { useState } from 'react';
import ConsentHistoryModal from './ConsentHistoryModal';

type ConsentHistoryModalButtonProps = {
    onClose: () => void;
    patientId: string;
    patientFirstName: string;
    patientLastName: string;
    providerId: string;
    facilityId: string;
}

const ConsentHistoryModalButton: React.FC<ConsentHistoryModalButtonProps> = (props: ConsentHistoryModalButtonProps) => {
    const [visible, setVisible] = useState(false);

    return (
        <div>
            <div
            className="fw-bold text-start pe-0 active-link"
            onClick={() => setVisible(true)}
            >
                {t('patient.detail.consents.consentbutton')}
            </div>
            {visible && 
                <ConsentHistoryModal
                    showModal={visible}
                    {...props}
                    onClose={() => {
                        setVisible(false);
                        props.onClose();
                    }}
                />            
            }
        </div>
    );
};

export default ConsentHistoryModalButton;