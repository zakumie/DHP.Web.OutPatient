import { useState } from 'react'
import { CButton } from "@coreui/react-pro"
import DataLookupModal from './modals/DataLookupModal'
import dataLookupIconLight from 'assets/images/dataLookup/dataLookupIconLight.svg';
import { EDataLookupStepKey } from 'modules/dataLookup/types/steps';

type DataLookupProps = {
    patientId: string,
    orgId: string,
    resetPatientPageData: () => void,
    onImport?: (sectionKey: EDataLookupStepKey) => void;
    resetEncounterDataLookup?: () => Promise<void>
}

const DataLookup = ({patientId, orgId, resetPatientPageData, onImport, resetEncounterDataLookup}: DataLookupProps) => {
    const [ isVisible, setIsVisible ] = useState<boolean>(false);

    return (
        <>
            <CButton
                className="primary-button align-items-center"
                onClick={() => setIsVisible(true)}
            >
                <img alt="data lookup icon" src={dataLookupIconLight}/>
                <span className='ms-2'>Data Lookup</span>
            </CButton>
            <DataLookupModal
                patientId={patientId}
                orgId={orgId}
                visible={isVisible}
                onClose={() => setIsVisible(false)}
                resetPatientPageData={resetPatientPageData}
                onImport={onImport}
                resetEncounterDataLookup={resetEncounterDataLookup}
            />
        </>
    )
}

export default DataLookup
