import { FormEvent, useContext, useEffect } from "react";
import { CButton, CModal, CModalBody, CForm, CCol, CRow, CLoadingButton } from "@coreui/react-pro";
import { t } from "i18next";

import FormControl from "../../../components/form/FormControl";
import OrganizationService, { EmployedByOrgRegion } from "../../../services/OrganizationService";
import { GlobalContext } from "../../../contexts/GlobalContext";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import { useMultiState } from '../../../hooks/useMultiState'
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import { Chip } from "@mui/material";

interface EditRegionProps {
    visible: boolean;
    region: EmployedByOrgRegion | null;
    fetchData: () => Promise<void>;
    handleClose: () => void;
}

const EditRegion = ({ visible, region, fetchData, handleClose }: EditRegionProps) => {
    const initialState = {
        name: region?.regionName ?? "",
        description: region?.description ?? "",
        isLoading: false,
    }

    useEffect(() => {
        handleMultipleChange({
            'name': region?.regionName ?? '',
            'description': region?.description ?? '',
        });
    }, [region]);

    const globalInfo = useContext(GlobalContext)
    const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState) 
    const organizationService = new OrganizationService();

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        if (form.checkValidity() && region) {
            const result = await organizationService.UpdateEmployedByOrgRegion(region.id, region.employedByOrgId, componentState.name.trim(), componentState.description.trim());
            if (result.succeeded) {
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('regionmanager.notifications.updatesuccess'))
                handleClose()
                fetchData();
            } else {
                const errMsg = result.errors ? result.errors[0].description : t('regionmanager.notifications.updatefailed');
                globalInfo?.setSeverityType(Severity.Error)
                globalInfo?.setNotificationMessage(errMsg)
                handleIndividualChange(false, "isLoading");
                return false;
            }
        }
        handleIndividualChange(false, "isLoading");
    }

    return (
        <>
            <CModal size="xl" alignment="center" backdrop="static" visible={visible} onClose={handleClose}>
                <ModalHeader titleCode="regionmanager.modals.editregiontitle" />
                {
                    <CForm className="row g-3 needs-validation mx-0" onSubmit={handleSubmit}>
                        <CModalBody className="form-body">
                            <CRow className="mb-3">
                                <CCol md={12}>
                                    <FormControl 
                                        inputClassName="app-form-input" 
                                        inputId="inputName" 
                                        inputRequired 
                                        inputLabel={t('regionmanager.labels.name')} 
                                        defaultValue={componentState.name} 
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
                                        defaultValue={componentState.description} 
                                        onChangeEvent={event => handleIndividualChange(event.target.value, 'description')} 
                                        />
                                </CCol>
                            </CRow>
                            {
                                region && region.linkedFacilities && region.linkedFacilities.length > 0 &&
                                <>
                                    <CRow className="mt-2">
                                        <CCol md={12}>
                                            <b data-testid="linked-facilities-header">{t("regionmanager.labels.linkedfacilities")}</b>
                                        </CCol>
                                    </CRow>
                                    <CRow className="mt-2">
                                        <CCol md={12}>
                                            {
                                                region.linkedFacilities.map((linkedFacility, i) => (
                                                    <Chip 
                                                        key={`${region.id}-${i}`} 
                                                        label={linkedFacility}
                                                        style={{ marginRight: "5px", marginBottom: "5px" }} 
                                                    />
                                                ))
                                            }
                                        </CCol>
                                    </CRow>
                                </>
                            }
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
                                    {t('global.buttons.text.update')}
                                </CLoadingButton> 
                            </>
                        </ModalFooter>
                    </CForm>
                }
            </CModal>
        </>
    )
}

export default EditRegion;