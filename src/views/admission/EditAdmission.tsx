import { useEffect, useCallback, memo } from "react";
import { useSelector } from "react-redux";
import { CButton } from "@coreui/react-pro"
import { Admission } from "../../services/AdmissionService"
import { t } from "i18next"
import { useMultiState } from "../../hooks/useMultiState"
import { EditAdmissionModal } from "./EditAdmissionModal"
import { DATASOURCE_ALTEA } from "../../constants/globalConstants";
import { RootState } from "../../reducers";
import configData from "../../config.json";

export interface EditAdmissionProps {
    admission: Admission
    fetchData: any | undefined
    orgId?: string
    typeOfDisplay: string
    showModalOnLoad?: boolean
    handleShowOnLoad?: () => void
    notDischarged?: boolean;
}

export const EditAdmission = memo((props: EditAdmissionProps) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const { admission, typeOfDisplay, showModalOnLoad, handleShowOnLoad } = props
    const initialState = {
        showModal: showModalOnLoad ?? false
    }    

    const {componentState, handleIndividualChange } = useMultiState(initialState);

    const handleShowModal = useCallback(() => {
        if (handleShowOnLoad) {
            handleShowOnLoad();
        }
        handleIndividualChange(!componentState.showModal,'showModal');
    },[handleIndividualChange, componentState.showModal, handleShowOnLoad])

    useEffect(() => {
        if(showModalOnLoad !== undefined){
            handleIndividualChange(showModalOnLoad,'showModal');
        }
    },[showModalOnLoad, handleIndividualChange])

    const handleOpenModal = () => handleIndividualChange(true, "showModal")

    return (
        <>
            {
                typeOfDisplay === "Button" ? 
                <CButton 
                    color="primary" 
                    className="secondary-btn-2" 
                    variant="outline" 
                    shape="square" 
                    size="sm" 
                    onClick={handleOpenModal}
                >
                    {t('global.buttons.text.edit')}
                </CButton>: null
            }            
            {
              componentState.showModal && <EditAdmissionModal {...props} showModalOnLoad={componentState.showModal} handleShowOnLoad={handleShowModal} />
            }            
        </>
    )
})
