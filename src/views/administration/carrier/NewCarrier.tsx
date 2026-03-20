import { CButton, CCol, CForm, CLoadingButton, CModal, CModalBody, CRow } from '@coreui/react-pro';
import AddIcon from '@mui/icons-material/Add';
import { t } from 'i18next';
import { FormEvent, useEffect, useRef } from 'react';
import FormControl from '../../../components/form/FormControl';
import { ModalHeader } from '../../../components/modals/ModalHeader';
import { useMultiState } from '../../../hooks/useMultiState';
import SelectControl, { SelectOption } from '../../../components/form/SelectControl';
import PhoneNumberControl from '../../../components/form/PhoneNumberControl';
import { ModalFooter } from '../../../components/modals/ModalFooter';
import MasterCarrierService, { MasterCarrierRequest } from '../../../services/MasterCarrierService';
import { useGlobalContext } from '../../../hooks/useCustomContexts';
import { Severity } from '../../../components/notifications/GeneralSnackBar';
import { IdentityError } from '../../../helpers/ErrorsHelper';

interface NewCarrierProps {
    fetchCarriers: () => Promise<void>
    states: SelectOption[],
    stateValueHashmap: Record<string, string>
}

const NewCarrier = ({fetchCarriers, states, stateValueHashmap}: NewCarrierProps) => {

    const initialNewCarrierState = {
        visible: false,
        carrierId: "",
        carrierName: "",
        address1: "",
        address2: "",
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

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialNewCarrierState)
    const submitButton = useRef(null);
    const globalInfo = useGlobalContext()

    const handleOpen = () => handleIndividualChange(true, "visible")
    const reset = () => handleMultipleChange(initialNewCarrierState)
    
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
                address2: componentState.address2,
                city: componentState.city,
                state: componentState.state in stateValueHashmap ? stateValueHashmap[componentState.state] : "",
                zip: `${componentState.zip1}${componentState.zip4}`
            }
            const masterCarrierService = new MasterCarrierService()
            const result = await masterCarrierService.CreateMasterCarrier(newCarrier)
            if (result.succeeded) {
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('mastercarrier.notifications.confirmcreation'))
                reset()
                fetchCarriers()
            } else {
                if (result.errors) {
                    handleIndividualChange(result.errors, "errors")
                }
            }
        }
        handleIndividualChange(false, "isLoading");
    }

    useEffect(() => {
        handleIndividualChange(states, "states")
    }, [states])

    return (
        <>
            <CButton className="btn-main-default align-self-start" type="button" onClick={handleOpen}><AddIcon style={{color: '#1483b3'}} /> {t('mastercarrier.buttons.text.newcarrier')}</CButton>
            <CModal size="xl" alignment="center" backdrop="static" visible={componentState.visible} onClose={reset}>
                <ModalHeader titleCode='mastercarrier.modals.newcarriertitle'/>
                <CForm className="row g-3 needs-validation mx-0" onSubmit={handleSubmit}>
                    <CModalBody className="form-body">
                        <CRow>
                            <CCol md={6}>
                                <FormControl inputClassName="app-form-input" minLength={5} maxLength={10} inputId="inputCarrierId" inputRequired inputLabel={t('mastercarrier.labels.carrierid')} onChangeEvent={event => handleIndividualChange(event.target.value, "carrierId")}/>
                            </CCol>
                            <CCol md={6}>
                                <FormControl inputClassName="app-form-input" inputId="inputCarrierName" inputRequired inputLabel={t('mastercarrier.labels.carriername')} onChangeEvent={event => handleIndividualChange(event.target.value, 'carrierName')} />
                            </CCol>
                        </CRow>
                        <CRow className='mt-3'>
                            <CCol md={6}>
                                <FormControl inputClassName="app-form-input"  inputId="inputAddress1" inputRequired inputLabel={t('mastercarrier.labels.addressline1')} onChangeEvent={event => handleIndividualChange(event.target.value, "address1")}/>
                            </CCol>
                            <CCol md={6}>
                                <FormControl inputClassName="app-form-input" inputId="inputAddress2" inputLabel={t('mastercarrier.labels.addressline2')} onChangeEvent={event => handleIndividualChange(event.target.value, 'address2')} />
                            </CCol>
                        </CRow>
                        <CRow className='mt-3'>
                            <CCol md={3}>
                                <FormControl inputClassName="app-form-input" inputId="city" inputRequired inputLabel={t('patient.address.city')} onChangeEvent={event => handleIndividualChange(event.target.value, "city")}/>
                            </CCol>
                            <CCol md={3}>
                                <SelectControl inputClassName="app-form-input" inputId="state" options={componentState.states} inputRequired inputLabel={t('patient.address.state')} onChangeEvent={event => handleIndividualChange(event.target.value, "state")}/>
                            </CCol>
                            <CCol md={3}>
                                <FormControl inputClassName="form-control app-form-input" inputId="inputZipCode" minLength={5} maxLength={5} inputRequired inputLabel={t('patient.address.zip')} mask="99999" pattern="[0-9]{5}$" onChangeEvent={event => handleIndividualChange(event.target.value, "zip1")}/>
                            </CCol>
                            <CCol md={3}>
                                <FormControl inputClassName="form-control app-form-input" inputId="inputZipCode4" minLength={4} maxLength={4} inputLabel={t('patient.address.zip4')} mask="9999" pattern="[0-9]{4}$" onChangeEvent={event => handleIndividualChange(event.target.value, "zip4")}/>
                            </CCol>
                        </CRow>
                        <CRow className='mt-3'>
                            <CCol md={6}>
                                <PhoneNumberControl inputClassName="app-form-input" id="inputPhone" label={t('mastercarrier.labels.phonenumber')} required onChange={event => handleIndividualChange(event.target.value, 'phoneNumber')} />
                            </CCol>
                            <CCol md={6}>
                                <FormControl maxLength={10} inputClassName="app-form-input" inputId="inputPayorId" inputLabel={t('mastercarrier.labels.payorid')} onChangeEvent={event => handleIndividualChange(event.target.value, 'payorId')} />
                            </CCol>
                        </CRow>
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <CButton className="app-cancel-btn me-2" onClick={reset}>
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
        </>
    )

}

export default NewCarrier