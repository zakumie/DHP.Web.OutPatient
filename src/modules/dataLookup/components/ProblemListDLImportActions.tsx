import { CSpinner } from "@coreui/react-pro";
import { SecondaryButton } from "components/buttons/SecondaryButton";

type DataLookupImportActionsProps = {
    isImportDisabled?: boolean,
    isImporting?: boolean,
    onImportActive?: () => void,
    onImportHistorical?: () => void
}

const ProblemListDLImportActions = ({
    isImportDisabled = false,
    isImporting,
    onImportActive,
    onImportHistorical
}:DataLookupImportActionsProps) => {
    return (
        <>
            {isImporting && <CSpinner size="sm" color="primary" aria-hidden="true" className='me-2'/>}
            <SecondaryButton
                className='me-2 text-nowrap'
                onClick={onImportActive}
                disabled={isImportDisabled || isImporting}
                style={{ cursor: (isImportDisabled || isImporting) ? 'default' : 'pointer' }}
            >
                Import to Active
            </SecondaryButton>
            <SecondaryButton
                className='me-2 text-nowrap'
                onClick={onImportHistorical}
                disabled={isImportDisabled || isImporting}
                style={{ cursor: (isImportDisabled || isImporting) ? 'default' : 'pointer' }}
            >
                Import to Historical
            </SecondaryButton>
        </>
    )
}

export default ProblemListDLImportActions
