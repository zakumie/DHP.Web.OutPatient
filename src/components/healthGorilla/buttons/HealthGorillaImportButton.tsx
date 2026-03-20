import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CButton, CSpinner } from "@coreui/react-pro";

import { PersonModel } from 'services/PersonService';
import { useHealthGorilla } from '../useHealthGorilla';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import InformationExchangeIcon from 'assets/images/dataSource/InformationExchangeIcon.svg';
import { HIEDisplayType } from 'constants/enums';

const HealthGorillaImportButton = ({
    disabled,
    patientId,
    healthGorillaId,
    getPatientDetail,
    resetPatientPageData,
    typeOfDisplay,
    dataTestId
}:{
    disabled:boolean,
    patientId:string,
    healthGorillaId:string,
    getPatientDetail:(id: string) => Promise<PersonModel>,
    resetPatientPageData?: () => void
    typeOfDisplay?: HIEDisplayType
    dataTestId?: string
}) => {
    const { t } = useTranslation();

    const {
        isLoading,
        importP360PatientBunchData
    } = useHealthGorilla();

    const [isImporting, setIsimporting] = useState<boolean>(false)
    
    const onCreateHGPatient = async () => {    
        // if loading - return
        if(isLoading) return;

        setIsimporting(true);
        // step 3 - P360 bunch data importing
        await importP360PatientBunchData(patientId, healthGorillaId);
        // reload the patient data
        await getPatientDetail(patientId);
        setIsimporting(false);
        // Reload the patient page to reset charts and tables data
        resetPatientPageData && resetPatientPageData();
    }

    const renderButton = () => {
        switch (typeOfDisplay) {
            case HIEDisplayType.Image:
                return (
                    <button
                        onClick={onCreateHGPatient}
                        disabled={disabled || isLoading || isImporting}
                        data-test-id={dataTestId ?? ""}
                        style={{ cursor: disabled || isLoading || isImporting ? 'normal' : 'pointer', display: 'flex', justifyContent: 'center', background: 'transparent', border: 'none', padding: '0px'}}
                    >
                        <FileUploadOutlinedIcon style={{ height: '16px', width: '16px', filter: 'invert(50%) sepia(3%) saturate(3165%) hue-rotate(183deg) brightness(93%) contrast(90%)' }}/>
                    </button>
                )
            default:
                return (
                    <CButton
                        className='d-flex align-items-center hg-button'
                        type="button"
                        variant="outline"
                        onClick={onCreateHGPatient}
                        disabled={disabled || isLoading || isImporting}
                        style={{fontSize: '12px', width: 'fit-content', padding: '5px'}}
                        data-test-id={dataTestId ?? ""}
                    >
                        {isImporting && (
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
                            {isImporting ? t('healthgorilla.buttons.importingprocess') : t('healthgorilla.buttons.importhiedata')}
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

export default memo(HealthGorillaImportButton);
