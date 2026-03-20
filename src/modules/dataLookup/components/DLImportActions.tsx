import { CSpinner } from "@coreui/react-pro";
import { SecondaryButton } from "components/buttons/SecondaryButton";

type DataLookupImportActionsProps = {
    isImportDisabled?: boolean,
    isImporting?: boolean,
    onImport?: () => void,
}

const DLImportActions = ({
    isImportDisabled = false,
    isImporting,
    onImport
}:DataLookupImportActionsProps) => {
    return (
        <>
            {isImporting && <CSpinner size="sm" color="primary" aria-hidden="true" className='me-2'/>}
            <SecondaryButton
                className='me-2'
                onClick={onImport}
                disabled={isImportDisabled || isImporting}
                style={{ cursor: (isImportDisabled || isImporting) ? 'default' : 'pointer' }}
            >
                Import
            </SecondaryButton>
        </>
    )
}

export default DLImportActions
