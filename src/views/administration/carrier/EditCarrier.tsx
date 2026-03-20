import { CButton, CCol, CForm, CLoadingButton, CModal, CModalBody, CRow } from "@coreui/react-pro";
import { t } from "i18next";
import { FormEvent, useEffect, useRef } from "react";
import FormControl from "../../../components/form/FormControl";
import SelectControl, { SelectOption } from "../../../components/form/SelectControl";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { IdentityError } from "../../../helpers/ErrorsHelper";
import { useMultiState } from "../../../hooks/useMultiState";
import MasterCarrierService, { MasterCarrierRequest, MasterCarrierResponse } from "../../../services/MasterCarrierService";
import PhoneNumberControl from "../../../components/form/PhoneNumberControl";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import { useGlobalContext } from "../../../hooks/useCustomContexts";
import { Severity } from "../../../components/notifications/GeneralSnackBar";

interface EditCarrierProps {
    carrier: MasterCarrierResponse,
    visible: boolean,
    handleClose: () => void,
    states: SelectOption[],
    stateLabelHashmap: Record<string, string>,
    stateValueHashmap: Record<string, string>,
    fetchCarriers: () => Promise<void>
}

const EditCarrier = ({carrier, visible, handleClose, states, stateLabelHashmap, stateValueHashmap, fetchCarriers}: EditCarrierProps) => {

    const initialEditCarrierState = {
        carrierId: "",
        carrierName: "",
        address1: "",
        city: "",
        state: "",
        zip1: "",
        zip4: "",
        phoneNumber: "",
        payorId: "",
        states: states,
        isLoading: false,
        errors: [] as IdentityError[]
    }

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialEditCarrierState)

    const submitButton = useRef(null);
    const globalInfo = useGlobalContext()

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation() 
        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
            const newCarrier: MasterCarrierRequest = {
                carrierId: componentState.carrierId,
                carrierName: componentState.carrierName,
                insuranceName: `${componentState.carrierId}-${componentState.carrierName}`,
                payorId: componentState.payorId,
                phoneNumber: componentState.phoneNumber,
                address1: componentState.address1,
                city: componentState.city,
                state: componentState.state in stateValueHashmap ? stateValueHashmap[componentState.state] : "",
                zip: `${componentState.zip1}${componentState.zip4}`
            }
            const masterCarrierService = new MasterCarrierService()
            const result = await masterCarrierService.UpdateMasterCarrier(carrier.id, newCarrier)
            if (result.succeeded) {
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('mastercarrier.notifications.confirmupdate'))
                fetchCarriers()
                handleClose()
            } else {
                if (result.errors) {
                    handleIndividualChange(result.errors, "errors")
                }
            }
        }
        handleIndividualChange(false, "isLoading");
    }

    useEffect(() => {
        const setData = () => {
            handleMultipleChange({
                carrierId: carrier.carrierId,
                carrierName: carrier.carrierName,
                address1: carrier.address1,
                city: carrier.city,
                state: carrier.state in stateLabelHashmap ? stateLabelHashmap[carrier.state] : "",
                zip1: carrier.zip.length >= 5 ? carrier.zip.substring(0, 5) : carrier.zip,
                zip4: carrier.zip.length >= 5 ? carrier.zip.substring(5) : "",
                phoneNumber: carrier.phoneNumber,
                payorId: carrier.payorId ?? "",
                states: states
            })
        }
        setData()
    }, [carrier, states])

    return (
        <CModal size="xl" alignment="center" backdrop="static" visible={visible} onClose={handleClose}>
            <ModalHeader titleCode="mastercarrier.modals.editcarriertitle" />
            <CForm className="row g-3 needs-validation mx-0" onSubmit={handleSubmit}>
                <CModalBody className="form-body">
                    <CRow>
                        <CCol md={6}>
                            <FormControl inputClassName="app-form-input" defaultValue={componentState.carrierId} minLength={5} maxLength={10} inputId="inputCarrierId" inputRequired inputLabel={t('mastercarrier.labels.carrierid')} onChangeEvent={event => handleIndividualChange(event.target.value, "carrierId")}/>
                        </CCol>
                            <CCol md={6}>
                                <FormControl inputClassName="app-form-input" defaultValue={componentState.carrierName} inputId="inputCarrierName" inputRequired inputLabel={t('mastercarrier.labels.carriername')} onChangeEvent={event => handleIndividualChange(event.target.value, 'carrierName')} />
                            </CCol>
                        </CRow>
                        <CRow className='mt-3'>
                            <CCol md={6}>
                                <FormControl inputClassName="app-form-input" defaultValue={componentState.address1}  inputId="inputAddress1" inputRequired inputLabel={t('mastercarrier.labels.addressline1')} onChangeEvent={event => handleIndividualChange(event.target.value, "address1")}/>
                            </CCol>
                        </CRow>
                        <CRow className='mt-3'>
                            <CCol md={3}>
                                <FormControl inputClassName="app-form-input" defaultValue={componentState.city} inputId="city" inputRequired inputLabel={t('patient.address.city')} onChangeEvent={event => handleIndividualChange(event.target.value, "city")}/>
                            </CCol>
                            <CCol md={3}>
                                <SelectControl inputClassName="app-form-input" defaultValue={componentState.state} inputId="state" options={componentState.states} inputRequired inputLabel={t('patient.address.state')} onChangeEvent={event => handleIndividualChange(event.target.value, "state")}/>
                            </CCol>
                            <CCol md={3}>
                                <FormControl inputClassName="form-control app-form-input" defaultValue={componentState.zip1} inputId="inputZipCode" minLength={5} maxLength={5} inputRequired inputLabel={t('patient.address.zip')} mask="99999" pattern="[0-9]{5}$" onChangeEvent={event => handleIndividualChange(event.target.value, "zip1")}/>
                            </CCol>
                            <CCol md={3}>
                                <FormControl inputClassName="form-control app-form-input" defaultValue={componentState.zip4}  inputId="inputZipCode4" minLength={4} maxLength={4} inputLabel={t('patient.address.zip4')} mask="9999" pattern="[0-9]{4}$" onChangeEvent={event => handleIndividualChange(event.target.value, "zip4")}/>
                            </CCol>
                        </CRow>
                        <CRow className='mt-3'>
                            <CCol md={6}>
                                <PhoneNumberControl inputClassName="app-form-input" value={componentState.phoneNumber} id="inputPhone" label={t('mastercarrier.labels.phonenumber')} required onChange={event => handleIndividualChange(event.target.value, 'phoneNumber')} />
                            </CCol>
                            <CCol md={6}>
                                <FormControl maxLength={10} inputClassName="app-form-input" defaultValue={componentState.payorId} inputId="inputPayorId" inputLabel={t('mastercarrier.labels.payorid')} onChangeEvent={event => handleIndividualChange(event.target.value, 'payorId')} />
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
                            ref={submitButton}
                            disabled={componentState.isLoading}
                            loading={componentState.isLoading}
                        >
                            {t('global.buttons.text.submit')}
                        </CLoadingButton>
                    </>
                </ModalFooter>
            </CForm>
        </CModal>
    )

}

export default EditCarrier