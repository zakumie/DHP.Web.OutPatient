import { useService } from "contexts/ServicesContext";
import { FC, FormEvent, memo, useRef, useState } from "react";
import TimeEntryService, { TimeEntryModel, TimeEntryServiceInterface, TimeEntryUpdateRequest } from "services/TimeEntryService";
import { t } from "i18next";
import ModalDialog from "views/patient/ConsentManagement/ModalDialog";
import { useAlerts } from "hooks/useAlert";
import TimeEntryEditor from "../TimeEntryEditor";
import { TimeEntryEditorRef } from "../TimeEntryEditor/TimeEntryEditor";
import { Result } from "services/CommonApi.util";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";

type TimeEntryEditorModalProps = {
    patientId: string;
    providerId: string;
    organizationId: string;
    item?: TimeEntryModel;
    onClose: () => void;
}

const MAX_TIME = 4 * 60;

const TimeEntryEditorModal: FC<TimeEntryEditorModalProps> = (props: TimeEntryEditorModalProps) => {
    const timeEntryService = useService(TimeEntryService) as TimeEntryServiceInterface;
    const [isLoading, setIsLoading] = useState(false);
    const [validated,setValidated] = useState(false);
    const alerts = useAlerts();

    const notifyResult = (result: Result<unknown>, succeededText: string, errorText: string) => result.success ?
        alerts.showSuccess(succeededText) :
        alerts.showError(errorText);

    const [canSave, setCanSave] = useState(false);

    const editorRef = useRef<TimeEntryEditorRef>(null);

    const onSubmit = async (e: any) => {
        const event = e as FormEvent<HTMLFormElement>;
        event.preventDefault();
        event.stopPropagation();

        const ref = editorRef.current;
        if(!ref) return;

        const form = event.currentTarget;
        if(!form.checkValidity() || !ref?.validate()) {
            setValidated(true);
            return;
        }

        const item = ref.getValue();
        setIsLoading(true);
        let result: Result<unknown>;
        if(props.item?.id) {
            const req: TimeEntryUpdateRequest = {
                id: props.item.id,
                patientId: props.patientId,
                ...item,
            }
            result = await timeEntryService.updateEntry(req);
        } else {
            const req: TimeEntryUpdateRequest = {
                patientId: props.patientId,
                ...item,
            }
            result = await timeEntryService.addEntry(req);
        }
        notifyResult(result, t('patient.detail.timeentries.saveconfirmation'), t('patient.detail.timeentries.saveerror'));
        props.onClose();
    }

    return (
        <ModalDialog 
            show={true}
            onClose={props.onClose} 
            title={props.item?.id ? t('patient.detail.timeentries.timespenteditdialogtitle') : t('patient.detail.timeentries.timespentadddialogtitle')}
            alignment="center"
            backdrop="static"
            modalClassName="new-consent-modal"
            bodyClassName="form-body"
            onSubmit={onSubmit}
            validated={validated}
            >
            <ModalDialog.Content>
                <TimeEntryEditor 
                    ref={editorRef}
                    patientId={props.patientId} 
                    providerId={props.providerId} 
                    organizationId={props.organizationId} 
                    item={props.item}
                    onClose={props.onClose}
                    onValidation={(v: boolean) => setCanSave(v)}
                />
            </ModalDialog.Content>
            <ModalDialog.FooterContent>
                <TertiaryButton className="me-2" onClick={props.onClose}>
                    {t('global.buttons.text.close')}
                </TertiaryButton>
                <PrimaryLoadingButton className="ms-2" type="submit" disabled={!canSave} loading={isLoading}>
                    {t('global.buttons.text.update')}
                </PrimaryLoadingButton>
            </ModalDialog.FooterContent>
        </ModalDialog>
    );
}

export default memo(TimeEntryEditorModal);
