import { useState } from 'react';
import { ContactInfoModel, PayerInfoModel } from 'services/ImportPatientsService';
import configData from '../../config.json';
import { CCard, CCardBody, CRow, CCol, CFormLabel, CCardHeader, CButton } from "@coreui/react-pro";
import { t } from "i18next";
import moment from 'moment';
import Grid from 'components/grid/Grid';
import zIndex from '@mui/material/styles/zIndex';

interface ImportPatientSubRowProps {
    colSpan: number,
    contact?: ContactInfoModel | null
    payers: PayerInfoModel[]
}

const ImportPatientSubRow = ({ colSpan, contact, payers }: ImportPatientSubRowProps) => {
    const [activeTab, setActiveTab] = useState(contact !== null ? 1 : 2);
    const dateFormat = configData.DEFAULT_DATE_FORMAT;

    const contactColumns = [
        { key: 'primaryContactFirstName', label: 'Primary Contact First Name', _style: { width: '200px' } },
        { key: 'primaryContactLastName', label: 'Primary Contact Last Name', _style: { width: '200px' } },
        { key: 'relationship', label: 'Relationship', _style: { width: '200px' } },
        { key: 'primaryContactPhoneType', label: 'Primary Contact Phone Type', _style: { width: '200px' } },
        { key: 'primaryContactPhoneNumber', label: 'Primary Contact Phone Number', _style: { width: '200px' } },
    ]

    const insuranceColumns = [
        { key: 'insuranceType', label: 'Insurance Type', _style: { width: '150px' } },
        { key: 'payerType', label: 'Payer Type', _style: { width: '200px' } },
        { key: 'insuranceName', label: 'Insurance Name', _style: { width: '350px' } },
        { key: 'groupNumber', label: 'Group Name', _style: { width: '200px' } },
        { key: 'policyNumber', label: 'Policy Number', _style: { width: '200px' } },
        { key: 'effectiveDate', label: 'Effective Date', _style: { width: '200px' } },
        { key: 'claimsProcessingAddress', label: 'Claims Processing Address', _style: { width: '300px' } },
        { key: 'payerCity', label: 'City', _style: { width: '100px' } },
        { key: 'payerState', label: 'State', _style: { width: '100px' } },
        { key: 'payerZip', label: 'Zip', _style: { width: '100px' } },
    ]

    const insuranceScopedColumns = {
        effectiveDate: (payer: PayerInfoModel) => {
            return <td>{moment.utc(payer.effectiveDate).format(dateFormat)}</td>
        }
    }

    return (
        <td colSpan={colSpan}>
            <CCard>
                <CCardHeader>
                    <CRow>
                        <CCol className='sub-row-tab-container' md={12}>
                            {contact && <CButton color='none' className={activeTab === 1 ? 'selected sub-row-tab-button' : 'sub-row-tab-button'} onClick={() => setActiveTab(1)}>{t('patient.tabs.contact')}</CButton>}
                            {payers.length > 0 && <CButton color='none' className={activeTab === 2 ? 'selected sub-row-tab-button' : 'sub-row-tab-button'} onClick={() => setActiveTab(2)}>{t('patient.tabs.insurance')}</CButton>}
                        </CCol>
                    </CRow>
                </CCardHeader>
                <CCardBody style={{zIndex:1}}>
                    <CRow>
                        {contact && activeTab === 1 &&
                            <CCol md={12}>
                                <Grid
                                    columns={contactColumns}
                                    sortingColumn={""}
                                    sortingDirection={0}
                                    items={contact ? [contact] : []}
                                    pagination={false}
                                    allowFilter={false}
                                    columnSorter={false}
                                />
                            </CCol>
                        }

                        {payers.length > 0 && activeTab === 2 &&
                            <CCol md={12}>
                                <Grid
                                    columns={insuranceColumns}
                                    scopedColumns={insuranceScopedColumns}
                                    sortingColumn={""}
                                    sortingDirection={0}
                                    items={payers}
                                    pagination={false}
                                    allowFilter={false}
                                    columnSorter={false}
                                />
                            </CCol>
                        }
                    </CRow>
                </CCardBody>
            </CCard>
        </td>
    )
}

export default ImportPatientSubRow;