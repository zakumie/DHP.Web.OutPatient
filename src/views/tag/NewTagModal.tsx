import { FormEvent, useContext } from "react";
import { CButton, CCol, CRow, CModal, CModalBody, CForm, CLoadingButton} from "@coreui/react-pro";
import { t } from "i18next";
import { ModalHeader } from "components/modals/ModalHeader";
import { ModalFooter } from "components/modals/ModalFooter";
import { useMultiState } from "hooks/useMultiState";
import FormControl from "../../components/form/FormControl";
import moment from "moment";
import { tagService } from "services/TagService";
import { IdentityError } from "helpers/ErrorsHelper";
import ErrorAlertsContainer from "components/containers/ErrorAlertsContainer";
import { GlobalContext } from "../../contexts/GlobalContext";
import { Severity } from "components/notifications/GeneralSnackBar";

interface NewTagProps {
    visible: boolean,
    physicianGroupId: string | null;
    onClose: (isFetchDate: boolean) => void;
}

const NewTagModal = ({ visible, physicianGroupId, onClose }: NewTagProps) => {
    const globalInfo = useContext(GlobalContext)
    const date:Date|null = moment(new Date()).toDate();
    const initialState = {
        date: date,
        physicianGroupId: physicianGroupId,
        isSaving: false,
        tagName: '',
        errors: [] as IdentityError[],
        backgroundColor: '#0a1822',
        textColor: '#fdfdfd'
    }

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);
    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isSaving");
        event.preventDefault()
        event.stopPropagation()
        const data = {
            tagName: componentState.tagName,
            physicianGroupId: componentState.physicianGroupId,
            startDate: componentState.date.toISOString(),
            backgroundColor: componentState.backgroundColor,
            textColor: componentState.textColor
        }
        const response = await tagService.createTag(data);
        if(response.succeeded){
            handleIndividualChange([], 'errors');
            handleClose(true);
            globalInfo?.setSeverityType(Severity.Success)
            globalInfo?.setNotificationMessage(t('tagmanager.notifications.confirmcreation'))
        }else{
            handleIndividualChange(response.errors, 'errors');
        }
        handleIndividualChange(false, "isSaving");
    }

    const handleClose = (isFectchData: boolean) => {
        onClose(isFectchData);
        handleMultipleChange(initialState)
    }

    const handleTagNameChange = (value: string) =>{
        handleIndividualChange(value, "tagName")
        handleIndividualChange([], 'errors');
    }

    return (
        <>
            <CModal size="xl" alignment="center" backdrop="static" visible={visible} onClose={() => handleClose(false)}>
                <ModalHeader titleCode="tagmanager.labels.addtag" />
                <CForm className="row g-3 needs-validation mx-0" onSubmit={handleSubmit}>
                    <CModalBody className="form-body">
                        <CRow>
                            <CCol md={8}>
                                <FormControl inputClassName="app-form-input" maxLength={50} inputId="inputTagName" inputRequired inputLabel={t('tagmanager.labels.tagname')} onChangeEvent={event => handleTagNameChange(event.target.value)} />
                            </CCol>
                            <CCol md={2}>
                                <FormControl defaultValue={componentState.backgroundColor} 
                                    inputClassName="app-form-input tag-color-input" maxLength={50} 
                                    inputId="inputBackgroundColor" 
                                    inputType="color"
                                    inputRequired
                                    inputLabel={t('tagmanager.labels.backgroundColor')} 
                                    onChangeEvent={event => handleIndividualChange(event.target.value, "backgroundColor")} />
                            </CCol>
                            <CCol md={2}>
                                <FormControl defaultValue={componentState.textColor} 
                                    inputClassName="app-form-input tag-color-input" maxLength={50} 
                                    inputId="inputTextColor" 
                                    inputType="color"
                                    inputRequired
                                    inputLabel={t('tagmanager.labels.textColor')} 
                                    onChangeEvent={event => handleIndividualChange(event.target.value, "textColor")} />
                            </CCol>
                        </CRow>
                        <ErrorAlertsContainer errors={componentState.errors} />
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <CButton className="app-cancel-btn-2 me-2" onClick={() => handleClose(false)}>
                                {t('global.buttons.text.close')}
                            </CButton>
                            <CLoadingButton
                                className="btn-main ms-2"
                                type="submit"
                                disabled={componentState.isSaving}
                                loading={componentState.isSaving}
                            >
                                {t('global.buttons.text.add')}
                            </CLoadingButton>
                        </>
                    </ModalFooter>
                </CForm>
            </CModal>
        </>
    )
}

export default NewTagModal;