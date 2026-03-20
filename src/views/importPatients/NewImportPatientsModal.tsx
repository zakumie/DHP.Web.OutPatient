import { FormEvent, ChangeEvent, useState, useEffect, useRef } from "react";
import { CButton, CCol, CRow, CModal, CModalBody, CForm, CLoadingButton, CFormInput, CFormLabel } from "@coreui/react-pro";
import { t } from "i18next";
import { ModalHeader } from "components/modals/ModalHeader";
import { ModalFooter } from "components/modals/ModalFooter";
import { useMultiState } from "hooks/useMultiState";
import { useGlobalContext } from "hooks/useCustomContexts";
import { ImportPatientsFileModel, ImportPatientsRequest } from "services/ImportPatientsService";
import { Severity } from "components/notifications/GeneralSnackBar";
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import TextField from '@mui/material/TextField';
import saveAs from "file-saver";
import { importPatientsService } from "services/ImportPatientsService";
import React from "react";
import configData from '../../config.json';

interface NewImportPatientProps {
    visible: boolean,
    period: Date,
    onClose: () => void;
    onPeriodChange: (period: Date) => void;
    onProcessImportPatientsFile: (importPatientsFileModel: ImportPatientsFileModel) => void;
}

const NewImportPatientsModal = ({ visible, period, onClose, onPeriodChange, onProcessImportPatientsFile }: NewImportPatientProps) => {
    const globalInfo = useGlobalContext();
    const [file, setFile] = useState<File | null>(null);
    const [isValidFile, setIsValidFile] = useState<boolean>(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const initialComponentState: any = {
        isLoading: false
    }

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialComponentState);

    useEffect(() => {
        setIsValidFile(!file);
    }, [file])

    useEffect(() => {
        handleIndividualChange(period, "period");
    }, [visible])

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        event.preventDefault();
        event.stopPropagation();
        await processImportPatientsFile();
    }

    const handleClose = () => {
        importPatientsService.cancelProcessImportPatientsFile();
        onClose();
        handleMultipleChange(initialComponentState);
        setFile(null);
    }

    const handleChangeAttachments = (event: ChangeEvent<HTMLInputElement>): void => {
        const { target: { files } } = event;
        if (files) {
            if (!files[0].name.endsWith('.xlsx')) {
                globalInfo?.setSeverityType(Severity.Error);
                globalInfo?.setNotificationMessage('Invalid file type. Please upload a Excel file.');
                return;
            }
            setFile(files[0]);
        }
    }

    const processImportPatientsFile = async () => {
        handleIndividualChange(true, "isLoading");
        const request: ImportPatientsRequest = {
            file: file!
        };

        const result = await importPatientsService.processImportPatientsFile(request);

        if (result.succeeded) {
            globalInfo?.setSeverityType(Severity.Success);
            globalInfo?.setNotificationMessage(t('importPatients.messages.processimportpatientsfilessuccess'));
            onProcessImportPatientsFile(result);
            handleClose();
        } else {
            globalInfo?.setSeverityType(Severity.Error);
            globalInfo?.setNotificationMessage(renderMultilineError(result.error?.toString() ?? ''));
            setFile(null);
            if(fileInputRef.current) fileInputRef.current.value = '';
        }
        handleIndividualChange(false, "isLoading");
    }

    const renderMultilineError = (message: string): React.ReactNode => {
        return (
            <div style={{ maxHeight: '50vh', overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
                {message.split(/\r?\n/).map((line, index) => (
                    <React.Fragment key={index}>
                        {line}
                        <br />
                    </React.Fragment>
                ))}
            </div>
        );
    }

    return (
        <>
            <CModal size="xl" alignment="center" backdrop="static" visible={visible} onClose={handleClose}>
                <ModalHeader titleCode="importPatients.labels.uploadimportPatient" />
                <CForm className="row g-3 needs-validation mx-0" onSubmit={handleSubmit}>
                    <CModalBody className="form-body">
                        <CRow>
                            <CCol md={4}>
                                <CFormLabel className="col-sm-6 col-form-label">{t('importPatients.labels.importpatientperiod')}</CFormLabel>
                                <LocalizationProvider dateAdapter={AdapterDateFns}>
                                    <DatePicker
                                        value={componentState.period}
                                        views={['day']}
                                        onChange={(newPeriod) => {
                                            handleIndividualChange(newPeriod, 'period');
                                            onPeriodChange(newPeriod);
                                        }}
                                        renderInput={(params) => <TextField required {...params} inputProps={{ ...params.inputProps, readOnly: true }} />}
                                        disabled={componentState.isLoading}
                                    />
                                </LocalizationProvider>
                            </CCol>
                            <CCol md={8}>
                                <CFormLabel className="col-sm-4 col-form-label">{t('importPatients.labels.browser')}
                                    <a
                                        href={configData.IMPORT_PATIENT_TEMPLATE}
                                        download
                                        style={{ cursor: "pointer", alignItems: "right" }}
                                        className="ms-2"
                                    >{t('importPatients.labels.downloadTemplate')}</a>
                                </CFormLabel>
                                <CFormInput
                                    required
                                    id="formFile"
                                    type="file"
                                    size="lg"
                                    onChange={e => handleChangeAttachments(e)}
                                    accept=".xlsx"
                                    disabled={componentState.isLoading}
                                    ref={fileInputRef}
                                />
                            </CCol>
                        </CRow>
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <CButton className="app-cancel-btn-2 me-2" color="light" onClick={handleClose}>
                                {t('global.buttons.text.close')}
                            </CButton>
                            <CLoadingButton
                                className="btn-main ms-2"
                                type="submit"
                                disabled={componentState.isLoading || isValidFile}
                                loading={componentState.isLoading}
                            >
                                {t('importPatients.labels.upload')}
                            </CLoadingButton>
                        </>
                    </ModalFooter>
                </CForm>
            </CModal>
        </>
    )
}

export default NewImportPatientsModal;