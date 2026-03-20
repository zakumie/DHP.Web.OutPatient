import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import moment from "moment";
import { CListGroup, CRow, CCol } from "@coreui/react-pro";

import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn"; 
import { sortByDate, sortByString } from "modules/table-sorting/sorting"; 
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import OverflowToolTip from "components/tooltip/OverflowTooltip";

import { DATE_FORMAT_PATIENT_CHART, DATASOURCE_ALTEA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import { Allergy } from './allergies';

const AllergyTableData = ({items}: {items: Allergy[]}) => {
    const { t } = useTranslation();
    const {sort, onSort} = useSortingByColumn({key: 'onsetDate', order: 'desc'});
    const sortedItems = useMemo(() => {
        switch (sort.key) {
            case 'allergen':
                return sortByString<Allergy>(items, 'allergen', sort.order)
            case 'resolvedDate':
                return sortByDate<Allergy>(items, 'resolvedDate', sort.order)
            case 'onsetDate':
            default:
                return sortByDate<Allergy>(items, 'onsetDate', sort.order)
        }
    },[items, sort])
    return (
        <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
            <CRow>
                <CCol
                    className="pt-2 pb-2 pad-left-20 chart-table-header"
                    xs={6}
                    md={6}
                    xl={6}
                    onClick={() => onSort('allergen')}
                >
                    Allergen
                    <SortingIndicator displayKey='allergen' sort={sort}/>
                </CCol>
                <CCol
                    className="pt-2 pb-2 chart-table-header"
                    xs={3}
                    md={3}
                    xl={3}
                    onClick={() => onSort('onsetDate', 'desc')}
                >
                    Onset
                    <SortingIndicator displayKey='onsetDate' sort={sort}/>
                </CCol>
                <CCol
                    className="pt-2 pb-2 chart-table-header"
                    xs={3}
                    md={3}
                    xl={3}
                    onClick={() => onSort('resolvedDate', 'desc')}
                >
                    Resolved
                    <SortingIndicator displayKey='resolvedDate' sort={sort}/>
                </CCol>
            </CRow>
            {Boolean(items.length) && (
                <div className='w-100'>
                    {sortedItems.map((item, i) => (
                        <CRow key={`allergen-${item.onsetDate?.toString()}-${i}`} className="table-data-row">
                            <CCol 
                                className={`pt-1 pb-1 pad-left-20 chart-table-body`} 
                                sm={6} 
                                md={6} 
                                xl={6}
                                style={{fontStyle: item.dataSource === DATASOURCE_ALTEA ? "normal" : "italic"}}
                            >
                                <OverflowToolTip
                                    title={
                                        <div>
                                            <CRow>
                                                <CCol className="tooltip-label">Allergen:</CCol>
                                                <CCol className="tooltip-value">
                                                    {item.allergen}
                                                    {item.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA && (
                                                        <>{` (${t('healthgorilla.tooltips.informationexchange')})`}</>
                                                    )}
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol className="tooltip-label">Serverity:</CCol>
                                                <CCol className="tooltip-value">{item.severity}</CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol className="tooltip-label">Status:</CCol>
                                                <CCol className="tooltip-value">{item.status}</CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol className="tooltip-label">Onset Date:</CCol>
                                                <CCol className="tooltip-value">{item.onsetDate ? moment.utc(item.onsetDate).format(DATE_FORMAT_PATIENT_CHART) : ""}</CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol className="tooltip-label">Resolve Date:</CCol>
                                                <CCol className="tooltip-value">{item.resolvedDate ? moment.utc(item.resolvedDate).format(DATE_FORMAT_PATIENT_CHART) : ""}</CCol>
                                            </CRow>
                                        </div>
                                    }
                                    placement="bottom"
                                    arrow
                                >
                                    <div>{item.allergen}</div>
                                </OverflowToolTip>
                            </CCol>
                            <CCol 
                                xs={3} 
                                md={3} 
                                xl={3} 
                                className={`pt-1 pb-1 chart-table-body`}
                                style={{fontStyle: item.dataSource === DATASOURCE_ALTEA ? "normal" : "italic"}}
                            >
                                {item.onsetDate ? moment.utc(item.onsetDate).format(DATE_FORMAT_PATIENT_CHART) : ""}
                            </CCol>
                            <CCol 
                                style={{fontStyle: item.dataSource === DATASOURCE_ALTEA ? "normal" : "italic"}}
                                xs={3} 
                                md={3} 
                                xl={3} 
                                className={`pt-1 pb-1 chart-table-body`}
                            >
                                {item.resolvedDate ? moment.utc(item.resolvedDate).format(DATE_FORMAT_PATIENT_CHART) : ""}
                            </CCol>
                        </CRow>
                    ))}
                </div>
            )}
            
        </CListGroup>
    )
}

export default AllergyTableData;
