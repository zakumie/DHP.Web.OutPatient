import { CFormSelect, CModal, CModalBody } from "@coreui/react-pro";
import { t } from "i18next";
import React, { ChangeEvent, useEffect } from "react";
import { useSelector } from "react-redux";
import { SelectOption } from "../../components/form/SelectControl";
import { RootState } from "../../reducers";
import { KeyValuePair, User } from "../../services/AdministrationService";
import '../../scss/organization_select.scss'
import { ModalHeader } from "../../components/modals/ModalHeader";
import { ModalFooter } from "../../components/modals/ModalFooter";
import { useMultiState } from "../../hooks/useMultiState";
import { pccEnabled, sortSelectOption } from "../../helpers/GlobalHelper";
import { useService } from "contexts/ServicesContext";
import { PrimaryButton } from "components/buttons/PrimaryButton";

export default function OrganizationSelectControl() {
    const user: User = useSelector((state: RootState) => state.auth.user)
    const initialOrganizationSelectControlState = {
        visible: true,
        selectedOrganization: null as string | null
    }
    const { componentState, handleIndividualChange } = useMultiState(initialOrganizationSelectControlState)

    const handleClick = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        event.preventDefault()
        event.stopPropagation()
        if (componentState.selectedOrganization !== null) {
            handleIndividualChange(false, "visible")
        }
    }

    const handleChange = (event: ChangeEvent<HTMLSelectElement>) =>{
        handleIndividualChange(event.target.value, "selectedOrganization")
        sessionStorage.setItem("sorgid", event.target.value);
        window.dispatchEvent(new Event("storage"))
    }

    function GetOptions(forHeader: boolean) {
        const optionsArray: SelectOption[] = [];
        if (!forHeader) {
            optionsArray.push({
                label: t('global.multiselect.placeholder'),
                value: ""
            })
        }
        if (user && user.organizationpairs) {
            user.organizationpairs.forEach((org: KeyValuePair) => optionsArray.push({ label: org.value, value: org.key}))
        }
        optionsArray.sort(sortSelectOption(t('global.multiselect.placeholder')))
        return optionsArray;
    }
   
    useEffect(() => {        
        handleIndividualChange(sessionStorage.getItem("sorgid"), "selectedOrganization");
    }, [])

    const OrganizationSelect = ({forHeader}: {forHeader: boolean}) => (
        (GetOptions(forHeader).length > 0) ? 
        <CFormSelect 
            onChange={handleChange} 
            value={(componentState.selectedOrganization !== null) ? componentState.selectedOrganization : undefined} 
            options={GetOptions(forHeader)} 
            className={forHeader ? "organization-select-header organization-select border-0" : "app-form-input"}
            style={(forHeader) ? { marginTop: '3px' } : undefined}
            data-test-id="current-facility-select"
        >
        </CFormSelect> :
        null
    )

    return (
        <>
            <span className="organization-select"><OrganizationSelect forHeader/></span>
            {
                (componentState.selectedOrganization === null) ? 
                    <CModal
                        className="show d-block"
                        alignment="center"
                        backdrop
                        keyboard={false}
                        portal
                        size="lg"
                        visible={componentState.visible}
                    >
                        <ModalHeader closeButton={false} titleCode="global.modals.selectorganizationtitle"/>
                        <CModalBody style={{ padding: '50px' }} className="form-body">
                            <OrganizationSelect forHeader={false} /> 
                        </CModalBody>
                        <ModalFooter>
                            <PrimaryButton onClick={handleClick}>{t('global.buttons.text.ok')}</PrimaryButton>
                        </ModalFooter>
                    </CModal> :
                    null
            }
        </> 
    )
}