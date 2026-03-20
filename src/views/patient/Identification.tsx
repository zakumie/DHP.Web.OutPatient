import { useEffect } from "react"
import { CButton, CCard, CCardBody, CCol, CForm, CFormInput, CFormLabel, CImage, CModal, CModalBody, CRow, CLoadingButton } from "@coreui/react-pro"
import { t } from "i18next"

import SelectControl, { SelectOption } from "../../components/form/SelectControl"
import { getReferencesSelectOptionByType, getReferrenceTypeValue, HasUserPermission } from "../../helpers/GlobalHelper"
import { Reference } from "../../services/ReferenceService"
import configData from '../../config.json'
import FormControl from "../../components/form/FormControl";
import PersonService, { PatientIDCard } from "../../services/PersonService"
import endpoints from '../../services/endpoints.json'
import identificationIcon from '../../assets/images/avatars/Identification.png'
import { Severity } from "../../components/notifications/GeneralSnackBar"
import appsettings from "../../appsettings"
import { useMultiState } from "../../hooks/useMultiState"
import { ModalFooter } from "../../components/modals/ModalFooter"
import { ModalHeader } from "../../components/modals/ModalHeader"
import { useGlobalContext } from "../../hooks/useCustomContexts"
import DriverLicenseIcon from '../../assets/images/patient-icons/DriverLicenseIcon.svg'
import PassportIcon from '../../assets/images/patient-icons/PassportIcon.svg'
import AuthorizationIcon from '../../assets/images/patient-icons/AuthorizationIcon.svg'

const documentIcon: Record<number, string> = {
    4: DriverLicenseIcon,
    5: PassportIcon,
    2924: AuthorizationIcon
}

interface IdentificationProps {
    patient: any
    references: Reference[]
}

/**
 * @deprecated This component is deprecated and may be removed after release of new 'Document Manager' feature (DocumentManagerTab component). So if 'Document Manager' is released - remove this.
 */
export const Identification = ({patient, references}: IdentificationProps) => {
    const globalInfo = useGlobalContext();
    const initialState = {
        id: "",
        idNumber: "",
        idCardTypeRefId: "4",
        idCardImage: {} as File,
        personId: patient.id,
        editImage: false,
        identificationTypes: undefined as SelectOption[] | undefined,
        showIdentificationModal: false,
        isCreate: true,
        personIdCardModels: [] as PatientIDCard[],
        documentFileUri: null as string | null,
        imageType: undefined as string | undefined,
        isLoading: false
    }

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    
    const view = HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions);
    const edit = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions)    
    const personService = new PersonService()

    const handleOpen = (newCreateState: boolean, model?: PatientIDCard) => {
        handleMultipleChange({
            showIdentificationModal: true,
            isLoading: false,
            isCreate: newCreateState
        })
        if (!newCreateState && model) {
            handleMultipleChange({
                id: model.id,
                idNumber: model.idNumber,
                idCardTypeRefId: model.idCardTypeRefId.toString(),
                idCardImage: {} as File,
                documentFileUri: model.photoUrl,
                imageType: model.imageType
            })
        }
    }

    const handleClose = () => {
        handleMultipleChange({
            ...initialState,
            identificationTypes: componentState.identificationTypes,
            personIdCardModels: componentState.personIdCardModels
        })
    }

    const handleRefreshIdentification = () => {
        getIdentificationCards()
        handleClose()
    }

    const submissionHelper = (notificationCode: string) => {
        globalInfo?.setSeverityType(Severity.Success)
        globalInfo?.setNotificationMessage(t(notificationCode))
        handleRefreshIdentification()
    }

    const handleEdit = (event: React.FormEvent<HTMLFormElement>) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        const formData = new FormData();
        if (componentState.idCardImage.name || componentState.editImage) {
            formData.append("File", componentState.idCardImage)
            formData.append("changeImage", "true")
        }
        else {
            formData.append("changeImage", "false")
        }
        formData.append("IdNumber", componentState.idNumber)
        formData.append("PersonId", componentState.personId)
        formData.append("Id", componentState.id)
        formData.append("IdCardTypeRefId", componentState.idCardTypeRefId)
        if (form.checkValidity()) {
            personService.updateIDCard(formData).then(() => {
                submissionHelper('patient.identification.messages.editsuccess')
            })
        }
    }

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        const formData = new FormData();
        formData.append("File", componentState.idCardImage)
        formData.append("IdNumber", componentState.idNumber)
        formData.append("PersonId", componentState.personId)
        formData.append("IdCardTypeRefId", componentState.idCardTypeRefId)
        if (form.checkValidity()) {
            personService.saveIDCard(formData).then(() => {
                submissionHelper('patient.identification.messages.createsuccess')
            })
        }
    }

    const handleDelete = (model: PatientIDCard) => {
        personService.deleteIDCard(model.id).then(() => {
            globalInfo?.setSeverityType(Severity.Success)
            globalInfo?.setNotificationMessage(t('patient.identification.messages.deletesuccess'))
            getIdentificationCards()
        })
    }

    useEffect(() => {
        handleIndividualChange(getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.PERSONIDCARDTYPE), "identificationTypes")
        getIdentificationCards()
    }, [])

    const getIdentificationCards = async () => {
        personService.getIDCardsByPerson(patient.id).then((response) => {
            handleIndividualChange([...response], "personIdCardModels")
        })
    }

    const downloadFile = async (uri: string, name: string) => {
        const savePhoto = (photo: any) => {
            if (componentState.imageType) {
                var blob = new Blob([photo], {type: componentState.imageType});
                var link = document.createElement('a');
                document.body.appendChild(link);
                link.href = window.URL.createObjectURL(blob);
                var fileName = `${name}.${componentState.imageType.slice(-3)}`;
                link.download = fileName;
                link.click();
                URL.revokeObjectURL(link.href);
                document.body.removeChild(link);
            }
        };
        const photo = await personService.getIDPhoto(uri)
        savePhoto(photo)
    }

    return (
        <CCard className="mh30rem">
            {
                edit &&
                <CRow className="header-add-new mb-3">
                    <CCol>
                        <CButton 
                            className="ml-1 header-add-new btn-main" 
                            size="sm" 
                            color="primary"
                            onClick={() => handleOpen(true)}
                        >
                            {t('global.buttons.text.add')}
                        </CButton>
                    </CCol>
                </CRow>
            }
            <CCardBody className="app-card-body">
                <CRow>
                    {
                        (view || edit) && componentState.personIdCardModels.map((model, index: number) => (
                            <CCol md={4} key={index}>
                                <CCard className="mb-4 grid-item patient-detail-form-input">
                                    <CRow>
                                        <CCol md={4}>
                                            <CImage 
                                                align="center"
                                                className="mt-3 mb-3 ms-3 mw-100" 
                                                src={model.photoUrl ? `${appsettings.API_URL}${endpoints.GET_IDPHOTO}/${model.id}?${Math.random()}` : documentIcon[model.idCardTypeRefId]} 
                                                rounded 
                                                height={100}
                                                onError={({ currentTarget }) => {
                                                    currentTarget.onerror = null; // prevents looping
                                                    (currentTarget as HTMLImageElement).src = documentIcon[model.idCardTypeRefId];
                                                }}
                                            />
                                        </CCol>
                                        <CCol md={8}>
                                            <CCardBody>
                                                <div className="d-grid gap-2 d-md-flex justify-content-md-end mb-3">
                                                    {
                                                        edit && 
                                                        <CButton 
                                                            color="primary" 
                                                            variant="outline" 
                                                            shape="square" 
                                                            className="app-edit-btn"
                                                            size="sm" 
                                                            onClick={() => handleOpen(false, model)}
                                                        >
                                                            {t('global.buttons.text.edit')}
                                                        </CButton>
                                                    }
                                                    {
                                                        edit &&
                                                        <CButton 
                                                            size="sm" 
                                                            color="danger" 
                                                            className="ml-1 app-delete-btn" 
                                                            onClick={() => handleDelete(model)}
                                                        >
                                                            {t('global.buttons.text.delete')}
                                                        </CButton> 
                                                    }
                                                </div>
                                                <CRow>
                                                    <CCol md={6}>
                                                        <CFormLabel>{t('patient.identification.type')}:</CFormLabel>
                                                    </CCol>
                                                    <CCol md={6}>
                                                        <span className="form-text">{getReferrenceTypeValue(references, model.idCardTypeRefId)}</span>
                                                    </CCol>
                                                </CRow>
                                                <CRow>
                                                    <CCol md={6}>
                                                        <CFormLabel>{t('patient.identification.number')}:</CFormLabel>
                                                    </CCol>
                                                    <CCol md={6}>
                                                        <span className="form-text">{model.idNumber}</span>
                                                    </CCol>
                                                </CRow>
                                            </CCardBody>  
                                        </CCol>
                                    </CRow>
                                </CCard>
                            </CCol>
                        ))
                    }
                </CRow>
                <CRow>
                    <CModal alignment="center" size="lg" backdrop="static" visible={componentState.showIdentificationModal} onClose={handleClose}>
                        <ModalHeader titleCode={componentState.isCreate ? t('patient.identification.headers.create') : t('patient.identification.headers.edit')}/>
                        <CForm className="row g-3 mx-0" onSubmit={e => componentState.isCreate ? handleSubmit(e) : handleEdit(e)}>     
                            <CModalBody className="form-body">
                                <CRow className="mt-3">
                                    <CCol md={6}>
                                        <SelectControl 
                                            inputId="idCardTypeRefId" 
                                            options={componentState.identificationTypes} 
                                            defaultValue={componentState.idCardTypeRefId}
                                            inputClassName="patient-detail-form-input"
                                            inputRequired 
                                            inputLabel={t('patient.identification.type')}
                                            onChangeEvent={(e) => handleIndividualChange(e.target.value, 'idCardTypeRefId')}
                                        />
                                    </CCol> 
                                    <CCol md={6}>
                                        <FormControl 
                                            inputId="idNumber" 
                                            inputClassName="patient-detail-form-input"
                                            inputRequired 
                                            inputLabel={t('patient.identification.number')}
                                            defaultValue={componentState.idNumber} 
                                            onChangeEvent={(e) => handleIndividualChange(e.target.value, 'idNumber')}
                                        />
                                    </CCol>    
                                </CRow>
                                <CRow>
                                    {
                                        !componentState.editImage && !componentState.isCreate && 
                                        <CCol md={6}>
                                            <CButton 
                                                color="primary" 
                                                className="app-edit-btn"
                                                variant="outline" 
                                                shape="square" 
                                                size="sm" 
                                                onClick={() => handleIndividualChange(true, 'editImage')}
                                            >
                                                {t('patient.identification.editimage')}
                                            </CButton>
                                        </CCol>
                                    }
                                    {
                                        !componentState.editImage && !componentState.isCreate && componentState.documentFileUri && componentState.imageType &&
                                        <CCol md={6}>
                                            <CButton 
                                                color="primary" 
                                                className="app-edit-btn"
                                                variant="outline" 
                                                shape="square" 
                                                size="sm" 
                                                style={{ float: "right" }}
                                                onClick={() => downloadFile(componentState.id, `${componentState.idCardTypeRefId}_${componentState.id}`)}
                                            >
                                                {t('patient.identification.downloaddocument')}
                                            </CButton>
                                        </CCol>
                                    }
                                    {
                                        (componentState.isCreate || (componentState.editImage && !componentState.isCreate)) &&
                                        <CCol md={12}>
                                            <CFormInput 
                                                type="file" 
                                                id="formFile"
                                                label={t('patient.identification.image')}
                                                onChange={(e) => e.target.files && handleIndividualChange(e.target.files[0], 'idCardImage')} 
                                            />
                                        </CCol>
                                    }
                                </CRow>
                            </CModalBody>
                            <ModalFooter>
                                <>
                                    <CButton className="app-cancel-btn me-2" onClick={handleClose}>{t('global.buttons.text.close')}</CButton>
                                    <CLoadingButton 
                                        type="submit" 
                                        className="btn-main ms-2"
                                        disabled={componentState.isLoading}
                                        loading={componentState.isLoading}
                                    >
                                        {t('global.buttons.text.update')}
                                    </CLoadingButton>
                                </>
                            </ModalFooter>  
                        </CForm>
                    </CModal>
                </CRow>
            </CCardBody>
        </CCard>
    )

}