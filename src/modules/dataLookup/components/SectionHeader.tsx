import React from 'react'
import { CFormCheck } from "@coreui/react-pro";
import importedIcon from 'assets/images/dataLookup/importedIcon.svg'

type SectionHeaderProps = {
    title: string,
    feedbackComponent?: React.ReactNode,
    actions?: React.ReactNode
    isImportable?: boolean,
    isImporting?: boolean,
    isImported?: boolean,
    selectAllToggle?: () => void,
    areAllSelected?: boolean
}

const SectionHeader = ({
    title,
    feedbackComponent,
    actions,
    isImportable = false,
    isImporting = false,
    isImported = false,
    selectAllToggle,
    areAllSelected = false
}: SectionHeaderProps) => {
    return (
        <div className='mt-2 border py-3 pe-2 ps-4 d-flex justify-content-between align-items-center'>
            <div className='d-flex align-items-center w-100'>
                {selectAllToggle && (
                    <div className='me-2'>
                        <CFormCheck disabled={isImporting} onChange={selectAllToggle} checked={areAllSelected} />
                    </div>
                )}
                <h5 className='mb-0' style={{ color: '#6B7A99', fontSize: '16px' }}>{title}</h5>
                {(isImportable && isImported) && (
                    <div className='d-flex align-items-center ms-2' style={{ color: '#279500', fontSize: '14px' }}>
                        <img alt="imported icon" src={importedIcon} className='me-1'/>
                        <u className='fw-bold'>Imported</u>
                    </div>
                )}
            </div>
            <div className='d-flex align-items-center'>
                {actions}
                {feedbackComponent}
            </div>
        </div>
    )
}

export default SectionHeader
