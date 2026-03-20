import { useState } from 'react'
import { CButton } from "@coreui/react-pro"
import DataLookupModal from './modals/DataLookupModal'

type DataLookupProblemListProps = {
    patientId: string,
    orgId: string,
    resetPatientPageData: () => void
}

const DataLookupProblemList = ({patientId, orgId, resetPatientPageData}: DataLookupProblemListProps) => {
    const [ isVisible, setIsVisible ] = useState<boolean>(false);

    return (
        <>
            <CButton
                className="primary-button align-items-center text-nowrap py-1 px-2"
                onClick={() => setIsVisible(true)}
            >
                <span className='fw-bold' style={{ fontSize: 11 }}>Data Lookup</span>
            </CButton>
            <DataLookupModal
                isProblemListDataLookup
                patientId={patientId}
                orgId={orgId}
                visible={isVisible}
                onClose={() => setIsVisible(false)}
                resetPatientPageData={resetPatientPageData}
            />
        </>
    )
}

export default DataLookupProblemList
