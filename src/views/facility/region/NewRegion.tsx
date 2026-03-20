import { useEffect, FormEvent } from "react";
import { CButton, CCol, CRow, CModal, CModalBody, CForm, CLoadingButton } from "@coreui/react-pro";
import AddIcon from '@mui/icons-material/Add';
import { t } from "i18next";

import FormControl from "../../../components/form/FormControl";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import { useMultiState } from "../../../hooks/useMultiState";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import OrganizationService from "../../../services/OrganizationService";
import { useGlobalContext } from "../../../hooks/useCustomContexts";

interface NewRegionProps {
    orgId: string;
    fetchData: () => void;
}

const NewRegion = ({orgId, fetchData}: NewRegionProps) => {
    const globalInfo = useGlobalContext();
    const handleOpen = () => handleIndividualChange(true, "visible")
    const handleClose = () => handleIndividualChange(false, "visible")

    const initialState = {
        name: "",
        description: "",
        isLoading: false,
        visible: false
    }

    const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState);
    const organizationService = new OrganizationService();

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        if (form.checkValidity()) {
            const result = await organizationService.CreateEmployedByOrgRegion(orgId, componentState.name.trim(), componentState.description.trim());
            if (result.succeeded) {
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('regionmanager.notifications.createsuccess'))
                handleClose();   
                fetchData();
            } else {
                const errMsg = result.errors ? result.errors[0].description : t('regionmanager.notifications.createfailed');
                globalInfo?.setSeverityType(Severity.Error)
                globalInfo?.setNotificationMessage(errMsg)
                handleIndividualChange(false, "isLoading");
                return false;
            }      
        }
        handleIndividualChange(false, "isLoading");
    }

    useEffect(() => {
        if (componentState.visible) {
            handleIndividualChange("", "name");
        }
    }, [componentState.visible]);

    return (
        <>
            <CButton className="btn-main-default align-self-start" type="button" onClick={handleOpen}><AddIcon style={{color: '#1483b3'}} /> {t('regionmanager.labels.new')}</CButton>
            <CModal size="xl" alignment="center" backdrop="static" visible={componentState.visible} onClose={handleClose}>
                <ModalHeader titleCode="regionmanager.modals.newregiontitle" />
                <CForm className="row g-3 needs-validation mx-0" onSubmit={handleSubmit}>
                    <CModalBody className="form-body">
                        <CRow className="mb-3">
                            <CCol md={12}>
                                <FormControl 
                                    inputClassName="app-form-input" 
                                    inputId="inputName" 
                                    inputRequired 
                                    inputLabel={t('regionmanager.labels.name')} 
                                    onChangeEvent={event => handleIndividualChange(event.target.value, 'name')} 
                                    />
                            </CCol>
                        </CRow>
                        <CRow>
                            <CCol md={12}>
                                <FormControl 
                                    inputClassName="app-form-input" 
                                    inputId="inputDescription" 
                                    inputLabel={t('regionmanager.labels.description')} 
                                    onChangeEvent={event => handleIndividualChange(event.target.value, 'description')} 
                                    />
                            </CCol>
                        </CRow>
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <CButton className="app-cancel-btn me-2" onClick={handleClose}>
                                {t('global.buttons.text.close')}
                            </CButton>
                            <CLoadingButton
                                className="btn-main ms-2" 
                                type="submit"
                                disabled={componentState.isLoading}
                                loading={componentState.isLoading}
                            >
                                {t('global.buttons.text.submit')}
                            </CLoadingButton>
                        </>
                    </ModalFooter>
                </CForm>
            </CModal>
        </>
    )
}

export default NewRegion;