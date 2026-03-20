import { t } from "i18next";
import { FC, memo, useCallback, useState } from "react";
import ModalDialog from "views/patient/ConsentManagement/ModalDialog";
import TimeEntryManager from "../TimeEntryManager";
import { TertiaryButton } from "components/buttons/TertiaryButton";

type TimeEntryDialogProps = {
    show: boolean;
    patientId: string;
    providerId: string;
    facilityId: string;
    from?: Date;
    to?: Date;
    onClose: () => void;
}

const TimeEntryDialog : FC<TimeEntryDialogProps> = (props: TimeEntryDialogProps) => {
    const handleClose = useCallback(() => {
        props.onClose();
    }, []);
    return (
        <ModalDialog 
            show={true}
            onClose={handleClose} 
            title={t('patient.detail.timeentries.timespentdialogtitle')}
            alignment="center"
            backdrop="static"
            modalClassName="new-consent-modal"
            bodyClassName="form-body"
            >
            <ModalDialog.Content>
                <TimeEntryManager 
                    patientId={props.patientId} 
                    providerId={props.providerId}
                    organizationId={props.facilityId}
                />
            </ModalDialog.Content>
            <ModalDialog.FooterContent>
                <TertiaryButton className="me-2" onClick={handleClose}>
                    {t('global.buttons.text.close')}
                </TertiaryButton>
            </ModalDialog.FooterContent>
        </ModalDialog>
    );
}

export default memo(TimeEntryDialog);