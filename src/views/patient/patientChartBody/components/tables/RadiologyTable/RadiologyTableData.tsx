import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import moment from "moment";
import { CListGroup, CRow, CCol } from "@coreui/react-pro";

import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn"; 
import { sortByDate, sortByString } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { DATE_FORMAT_PATIENT_CHART, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import { Radiology } from './radiology';

const RadiologyTableData = ({items, toolTipWidth}: {items: Radiology[], toolTipWidth: number}) => {
    const { t } = useTranslation();
    const {sort, onSort} = useSortingByColumn({key: 'effectiveDateTime', order: 'desc'});
    const sortedItems = useMemo(() => {
        switch (sort.key) {
            case 'reportName':
                return sortByString<Radiology>(items, 'reportName', sort.order)
            case 'effectiveDateTime':
            default:
                return sortByDate<Radiology>(items, 'effectiveDateTime', sort.order)
        }
    },[items, sort])
    return (
        <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
            <CRow>
                <CCol
                    className="pt-2 pb-2 pad-left-20 chart-table-header"
                    xs={9}
                    md={9}
                    xl={9}
                    onClick={() => onSort('reportName')}
                >
                    Report Name
                    <SortingIndicator displayKey='reportName' sort={sort}/>
                </CCol>
                <CCol
                    className="pt-2 pb-2 chart-table-header"
                    xs={3}
                    md={3}
                    xl={3}
                    onClick={() => onSort('effectiveDateTime', 'desc')}
                >
                    Collected
                    <SortingIndicator displayKey='effectiveDateTime' sort={sort}/>
                </CCol>
            </CRow>
            {Boolean(items.length) && (
                <div className='w-100'>
                    {sortedItems.map((item, i) => (                        
                        <CRow key={`rad-${item.effectiveDateTime?.toString()}-${i}`} className="table-data-row">
                            <CCol
                                className={`pt-1 pb-1 pad-left-20 chart-table-body`}
                                xs={9}
                                md={9}
                                xl={9}
                            >
                                <OverflowToolTip
                                    title={
                                        <div style={{ maxWidth: `${toolTipWidth - 20}px`}}>
                                            <CRow>
                                                <CCol className="tooltip-label">Collected: </CCol>
                                                <CCol className="tooltip-value">
                                                    {moment.utc(item.effectiveDateTime).format(DATE_FORMAT_PATIENT_CHART)}
                                                    {item.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA && (
                                                        <>{` (${t('healthgorilla.tooltips.informationexchange')})`}</>
                                                    )}
                                                </CCol>
                                            </CRow>                                            
                                            <CRow>
                                                <CCol className="tooltip-label">Procedure: </CCol>
                                                <CCol className="tooltip-value">{item.codeDescription}</CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol className="tooltip-label">Interpretation: </CCol>
                                                <CCol className="tooltip-value" style={{ whiteSpace: "pre-wrap" }}>
                                                    <div style={{
                                                            overflowY: "scroll",
                                                            maxHeight: "90vh"
                                                        }}>
                                                            {item.comment}
                                                    </div>
                                                </CCol>
                                            </CRow>
                                        </div>
                                    }
                                    placement="left"
                                    arrow
                                >
                                    <u>{item.reportName}</u>
                                </OverflowToolTip>
                            </CCol>
                            <CCol
                                className={`pt-1 pb-1 chart-table-body`}
                                xs={3}
                                md={3}
                                xl={3}
                            >
                                {item.effectiveDateTime ? moment.utc(item.effectiveDateTime).format(DATE_FORMAT_PATIENT_CHART): ""}
                            </CCol>              
                        </CRow>
                    ))}
                </div>
            )}
        </CListGroup>
    )
}

export default RadiologyTableData;