import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import moment from "moment";
import { CListGroup, CRow, CCol } from "@coreui/react-pro";

import OverflowToolTip from "components/tooltip/OverflowTooltip";

import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn";
import { sortByDate, sortByString } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import { DATE_FORMAT_PATIENT_CHART, DATASOURCE_ALTEA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import { Immunization } from './immunization';

const ImmunizationsTableData = ({items}: {items: Immunization[]}) => {
    const { t } = useTranslation()
    const {sort, onSort} = useSortingByColumn({key: 'administrationDateTime', order: 'desc'});

    const sortedItemsHIE = useMemo(() => {
        switch (sort.key) {
            case 'immunization':
                return sortByString<Immunization>(items, 'immunization', sort.order);
            case 'administrationDateTime':
            default:
                return sortByDate<Immunization>(items, 'administrationDateTime', sort.order);
        }
    },[items, sort])

    return (
        <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
            <CRow className="d-flex align-items-center" style={{backgroundColor: '#F1F3F9'}}>
                <CCol className="pt-2 pb-2 pad-left-20 chart-table-header" xs={6} md={6} xl={6} onClick={() => onSort('immunization')}>
                    Immunization
                    <SortingIndicator displayKey='immunization' sort={sort}/>
                </CCol>
                <CCol className="pt-2 pb-2 chart-table-header" xs={3} md={3} xl={3}>
                    Consent Status
                </CCol>
                <CCol className="pt-2 pb-2 chart-table-header" xs={3} md={3} xl={3} onClick={() => onSort('administrationDateTime', 'desc')}>
                    Date
                    <SortingIndicator displayKey='administrationDateTime' sort={sort}/>
                </CCol>
            </CRow>
            {Boolean(items.length) && (
                <div className='w-100'>
                    {sortedItemsHIE.map((item, i) => (
                        <CRow key={`immunization-${item.id}-${i}`} className="table-data-row">
                            <CCol 
                                className={`pt-1 pb-1 pad-left-20 chart-table-body `} 
                                sm={6} 
                                md={6} 
                                xl={6}
                                style={{fontStyle: item.dataSource === DATASOURCE_ALTEA ? "normal" : "italic"}}
                            >
                                <OverflowToolTip
                                    title={
                                        <div>
                                            <CRow>
                                                <CCol className="tooltip-label">Description:</CCol>
                                                <CCol className="tooltip-value">
                                                    {item.cvxDescription}
                                                    {item.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA && (
                                                        <>{` (${t('healthgorilla.tooltips.informationexchange')})`}</>
                                                    )}
                                                    </CCol>
                                            </CRow>
                                            {Boolean(item.amountAdministered && item.unitAdministered) && (
                                                <CRow>
                                                    <CCol className="tooltip-label">Administered:</CCol>
                                                    <CCol className="tooltip-value">{`${item.amountAdministered} ${item.unitAdministered}`}</CCol>
                                                </CRow>
                                            )}
                                            {Boolean(item.manufacturerName) && (
                                                <CRow>
                                                    <CCol className="tooltip-label">Manufacturer Name:</CCol>
                                                    <CCol className="tooltip-value">{item.manufacturerName}</CCol>
                                                </CRow>
                                            )}
                                            {Boolean(item.notes) && (
                                                <CRow>
                                                    <CCol className="tooltip-label">Notes:</CCol>
                                                    <CCol className="tooltip-value">{item.notes}</CCol>
                                                </CRow>
                                            )}
                                        </div>
                                    }
                                    placement="bottom"
                                    arrow
                                >
                                    <div>{item.immunization}</div>
                                </OverflowToolTip>
                            </CCol>
                            <CCol 
                                xs={3} 
                                md={3} 
                                xl={3} 
                                className={`pt-1 pb-1 chart-table-body `}
                                style={{fontStyle: item.dataSource === DATASOURCE_ALTEA ? "normal" : "italic"}}
                            >
                                {item.consentStatus}
                            </CCol>
                            <CCol 
                                style={{fontStyle: item.dataSource === DATASOURCE_ALTEA ? "normal" : "italic"}}
                                xs={3} 
                                md={3} 
                                xl={3} 
                                className={`pt-1 pb-1 chart-table-body`}
                            >
                                {item.administrationDateTime ? moment.utc(item.administrationDateTime).format(DATE_FORMAT_PATIENT_CHART) : ""}
                            </CCol>
                        </CRow>
                    ))}
                </div>
            )}
        </CListGroup>
    )
}

export default ImmunizationsTableData;
