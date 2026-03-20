import { FormEvent, useEffect } from "react";
import { CForm, CModal, CModalBody } from "@coreui/react-pro";
import AddIcon from '@mui/icons-material/Add';
import { t } from "i18next";

import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import { IdentityError } from "../../../helpers/ErrorsHelper";
import { useMultiState } from "../../../hooks/useMultiState";
import AdministrationService, { IdentityResult, RoleRequest } from "../../../services/AdministrationService";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { useService } from "contexts/ServicesContext";
import { useAlert } from "hooks/useAlert";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";

interface NewRoleProps {
    fetchData: () => Promise<void> 
}

const NewRole = ({ fetchData }: NewRoleProps) => {

    const initialState = {
        visible: false,
        roleName: '',
        validated: false,
        errors: [] as IdentityError[],
        isLoading: false
    }

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)
    const administrationService = useService(AdministrationService)
    const alert = useAlert()

    const handleOpen = () => handleIndividualChange(true, "visible")
    const handleClose = () => handleIndividualChange(false, "visible")

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        if (form.checkValidity()) {
            const roleRequest: RoleRequest = {
                rolename: componentState.roleName,
                rolecategory: "0",
                billable: false,
                roleBillableRefId: null
            }
            const identityResult: IdentityResult = await administrationService.CreateRole(roleRequest);
            if (identityResult.succeeded) {
                alert(Severity.Success, t('rolemanager.notifications.confirmcreation'))
                handleMultipleChange({
                    errors: [],
                    visible: false
                })
                fetchData();
            } else {
                if (identityResult.errors) {
                    handleIndividualChange(identityResult.errors, "errors")
                }
                handleIndividualChange(false, "validated")
                handleIndividualChange(false, "isLoading");
                return false;
            }
            handleIndividualChange(false, "isLoading");
        }
    }

    useEffect(() => {
        handleIndividualChange([], "errors")
    }, [componentState.visible, handleIndividualChange])

    return (
        <>
            <TertiaryButton style={{ fontSize: "12px" }} className="align-self-start" onClick={handleOpen} icon={<AddIcon className="me-1" style={{color: '#0070E4', lineHeight: "inherit", fontSize: "inherit"}}/>}>{t('rolemanager.buttons.text.newrole')}</TertiaryButton>
            <CModal alignment="center" backdrop="static" visible={componentState.visible} onClose={handleClose}>
                <ModalHeader titleCode="rolemanager.modals.newroletitle"/>
                <CForm className="row g-3 needs-validation mx-0" validated={componentState.validated} onSubmit={handleSubmit}>
                    <CModalBody className="form-body">
                        <span>{t('rolemanager.labels.rolename')}</span>
                        <input className="macro-text-area mt-1 p-2" id="inputRoleName" minLength={4} type="text" required value={componentState.roleName} onChange={event => handleIndividualChange(event.target.value, "roleName")}/>
                        <ErrorAlertsContainer errors={componentState.errors} />
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <TertiaryButton type="button" className="me-2" onClick={handleClose}>{t('global.buttons.text.close')}</TertiaryButton>
                            <PrimaryLoadingButton
                                className="ms-2"
                                style={{ height: "100%" }}
                                type="submit"
                                disabled={componentState.isLoading}
                                loading={componentState.isLoading}
                            >
                                {t('global.buttons.text.submit')}
                            </PrimaryLoadingButton>
                        </>
                    </ModalFooter>
                </CForm>
            </CModal>
        </>
    )
}

export default NewRole;