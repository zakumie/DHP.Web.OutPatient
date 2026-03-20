import { memo, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CButton, CSpinner } from "@coreui/react-pro";
import PersonService, { PersonModel } from 'services/PersonService';
import { validatePatientData, THIEPatiewntDataError } from './helpers';
import { useGlobalContext } from "hooks/useCustomContexts";
import { useHealthGorilla } from '../useHealthGorilla';
import { Severity } from 'components/notifications/GeneralSnackBar';
import InformationExchangeIcon from 'assets/images/dataSource/InformationExchangeIcon.svg';
import { HIEDisplayType } from 'constants/enums';
import RefreshIcon from '@mui/icons-material/Refresh';

const HealthGorillaCreateButton = ({
    patientId,
    getPatientDetail,
    typeOfDisplay,
    dataTestId
}:{
    patientId:string,
    getPatientDetail:(id: string) => Promise<PersonModel>
    typeOfDisplay?: HIEDisplayType,
    dataTestId?: string,
}) => {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();

    const {
        isLoading,
        createHGPatient,
        queueP360PatientData,
    } = useHealthGorilla();
    
    const onCreateHGPatient = async () => {
        // if loading - return
        if(isLoading) return;
            
        // patient data verification before pulling the data
        const patientData:PersonModel = await getPatientDetail(patientId);
        if(!patientData) return;
        // validate patient data
        var personService = new PersonService();
        patientData.addressModels = await personService.getAddressByPerson(patientData.id).then((response) => {
            return response.data;
        });
        
        const errors:THIEPatiewntDataError[] = validatePatientData(patientData);
        if(errors && errors.length) {
            globalInfo?.setSeverityType(Severity.Error);
            const message:ReactNode = errors.map((error:THIEPatiewntDataError) => <div key={error.code}>{error.description}</div>)
            globalInfo?.setNotificationMessage(message);
            return;
        }

        // step 1 - create HG patient
        const response = await createHGPatient(patientId);
        const healthGorillaId = response[0].id;

        // step 2 - queue retrieve P360
        const didQueueSuccess = await queueP360PatientData(patientId, healthGorillaId);
        // reload the patient data
        didQueueSuccess && await getPatientDetail(patientId);
    }

    const renderButton = () => {
        switch (typeOfDisplay) {
            case HIEDisplayType.Image:
                return (
                    <button
                        onClick={onCreateHGPatient}
                        disabled={isLoading}
                        data-test-id={dataTestId ?? ""}
                        style={{ cursor: "pointer", display: 'flex', justifyContent: 'center', background: 'transparent', border: 'none', padding: '0px'}}
                    >
                        <RefreshIcon style={{ height: '16px', width: '16px', filter: 'invert(50%) sepia(3%) saturate(3165%) hue-rotate(183deg) brightness(93%) contrast(90%)' }}/>
                    </button>
                )
            default:
                return (
                    <CButton
                        className='d-flex align-items-center hg-button'
                        type="button"
                        variant="outline"
                        onClick={onCreateHGPatient}
                        disabled={isLoading}
                        data-test-id={dataTestId ?? ""}
                        style={{fontSize: '12px', width: 'fit-content', padding: '5px'}}
                    >
                        {(isLoading) && (
                            <div className='me-2'>
                                <CSpinner className="action-button-spinner theme-color-blue" aria-hidden="true" size="sm"/>
                            </div>
                        )}
                        <img
                            className='hg-icon me-2'
                            src={InformationExchangeIcon}
                            alt="healthGorilla-exchange"
                        />
                        <span className='text-nowrap'>
                            {t('healthgorilla.buttons.gethiedata')}
                        </span>
                    </CButton>
                );
        }
    }

    return (
        <>
            {renderButton()}
        </>
    )
}

export default memo(HealthGorillaCreateButton);
