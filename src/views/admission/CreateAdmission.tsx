import { CLoadingButton } from "@coreui/react-pro";
import admission from '../../assets/images/patient-icons/NewAdmission.svg'
import { Person } from "../../services/PersonService";
import { IconButton } from "../../components/buttons/IconButton";
import '../../scss/_patient.scss'
import { t } from "i18next";
import { useMultiState } from "../../hooks/useMultiState";
import { CreateAdmissionModal } from "./CreateAdmissionModal";
import { AdmissionDisplayType } from "../../constants/enums";
import { Admission } from "../../services/AdmissionService";

export interface CreateAdmissionProps {
    admissionData: Admission
    patient: Person
    orgId: string | undefined
    fetchData: () => Promise<void> | undefined
    typeOfDisplay?: AdmissionDisplayType
    showModalOnLoad?: boolean
    handleShowOnLoad?: () => void
}

export const CreateAdmission = (props: CreateAdmissionProps) => {
    const {typeOfDisplay, showModalOnLoad, handleShowOnLoad } = props
    const handleShowModal = () => {
        if (handleShowOnLoad !== undefined) {
            handleShowOnLoad()
        }
        handleIndividualChange(!componentState.showModal, "showModal");
    }   
    const initialState = {
        showModal: showModalOnLoad ?? false,
        handleShowModal: handleShowModal
    }
    const {componentState, handleIndividualChange } = useMultiState(initialState)
    const handleOpenModal = () => handleIndividualChange(true, "showModal")

    const renderButton = () => {
        if(typeOfDisplay === undefined) return null;

        switch (typeOfDisplay) {
            case AdmissionDisplayType.Button:
                return (
                    <button
                        className="float-right button-group-item chart-btn-add"
                        onClick={handleOpenModal}
                    >
                        <span style={{ color: "#279500", paddingRight: '4px' }}>+</span>
                        <span style={{ color: 'black' }}>{t('admission.buttons.text.admit')}</span>
                    </button>
                )
            case AdmissionDisplayType.Link:
                return (
                    <span
                        style={{
                            fontSize: '0.75rem',
                            color:"#107DAC",
                            fontWeight:'bold',
                            cursor:'pointer'
                        }}
                        onClick={handleOpenModal}
                    >
                        {t('admission.buttons.text.admit')}
                    </span>
                )
            default:
                return (
                    <IconButton
                        tooltipContent={t('patient.patientcard.header.newadmission')}
                        iconImage={admission}
                        callback={handleOpenModal}
                    />
                );
        }

    }

    return (
        <>
            {renderButton()}        
            {
                componentState.showModal && <CreateAdmissionModal {...props} showModalOnLoad={componentState.showModal} handleShowOnLoad={handleShowModal} />
            }
        </>
    )
    
}