import { Fragment, useEffect, useRef, useMemo, useCallback, useState } from "react";
import { useTranslation } from 'react-i18next';
import moment from "moment";
import styled from 'styled-components';
import { Grid } from "@mui/material";

import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { MedicationClassReferenceDataType } from './MedicationTable';
import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn";
import { sortByString } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import { DATASOURCE_ALTEA, DATE_FORMAT_PATIENT_CHART, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import { CCol, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CListGroup, CRow } from "@coreui/react-pro";
import { SelectOption } from "components/form/SelectControl";
import PatientMedicationService from "services/PatientMedicationService";
import { Severity } from "components/notifications/GeneralSnackBar";
import { useGlobalContext } from "hooks/useCustomContexts";
import deleteMedicationInactive from 'assets/images/actions/deleteMedicationInactive.svg';
import configData from 'config.json'
import ReferenceService from "services/ReferenceService";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Medication } from "./medication";

const ColumnWrapper = styled((props: any) => (
    <Grid {...props} style={{ width: props.width, color: props.color, fontWeight: 'bold', flex: '0 0 auto', backgroundColor: 'white', marginLeft: "10px" }}>
        {props.children}
    </Grid>
))(() => ({}));

export const MedicationTableData = ({
    items,
    curType,
    medicationClassReferenceData,
    fetchData
} : {
    items: Medication[],
    curType: number,
    medicationClassReferenceData:MedicationClassReferenceDataType,
    fetchData: () => Promise<void>,
}) => {
    const { t } = useTranslation();
    const {sort, onSort} = useSortingByColumn({key: 'medicationName', order: 'none'});
    const scrollElementRef = useRef<HTMLDivElement>(null);
    const globalInfo = useGlobalContext()
    const [displayedStatuses, setStatuses] = useState<SelectOption[]>([]);

    useEffect(() => {
        if(scrollElementRef.current) {
            const scrollElement = scrollElementRef.current;
            scrollElement.scrollTo(0, 0)
        }
    }, [curType, scrollElementRef]);

    const sortedItemsHIE = useMemo(() => {
        if(sort.key) {
            return sortByString<Medication>(items, 'medicationName', sort.order);
        } else {
            return items;
        }
    },[items, sort])

    useEffect(() => {
        const fetchFormData = async () => {
            const referenceService = new ReferenceService();
            const medicationStatus = await referenceService.GetReferencesByTypeName(
                configData.REFERENCE_TYPES.MEDICATIONSTAUS
            );
            medicationStatus.sort((a, b) => a.orderby! > b.orderby! ? 1 : -1);

            const medicationStatusOption = medicationStatus.map((element) => ({
                value: element.id.toString(), label: element.value
            } as SelectOption)).filter((status:SelectOption) => status.value !== '2854' && status.value !== '2857');
            setStatuses(medicationStatusOption)
        }
        fetchFormData();
    }, []);

    const onSaveMedicationSuccess = useCallback(() => {
        globalInfo?.setSeverityType(Severity.Success);
        globalInfo?.setNotificationMessage(t('progressnote.texts.medicationsavesuccess'));
    }, [globalInfo])

    const onSaveMedicationFail = useCallback(() => {
        globalInfo?.setSeverityType(Severity.Error);
        globalInfo?.setNotificationMessage(t('progressnote.texts.medicationsavefail'));
    }, [globalInfo])
    
    const onChangeStatus = async (element: Medication, statusLabel: SelectOption['label']) => {
        const medicationService = new PatientMedicationService();
        const medication:Medication = {...element, status: statusLabel!};
        const res = await medicationService.UpdatePatientMedication(element.id, medication);
        if(res) {
            onSaveMedicationSuccess()
            fetchData()
        } else {
            onSaveMedicationFail();
        }
    }

    return (
        <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
            <CRow>
                <CCol className="pt-2 pb-2 pad-left-20 chart-table-header"
                    xs={5}
                    md={5}
                    xl={5}
                    onClick={() => onSort('medicationName')}
                >
                    Medication
                    <SortingIndicator displayKey='medicationName' sort={sort}/>
                </CCol>
                <CCol
                    className="pt-2 pb-2 chart-table-header"
                    xs={2}
                    md={2}
                    xl={2}
                >
                    Dosage
                </CCol>
                <CCol
                    className="pt-2 pb-2 chart-table-header"
                    xs={4}
                    md={4}
                    xl={4}
                >
                    Frequency
                </CCol>
                <CCol className="pt-2 pb-2 chart-table-header" xs={1} md={1} xl={1}></CCol>
            </CRow>
            {Boolean(items.length) && (
                <div className='w-100'>
                    {sortedItemsHIE.map((item, i) => (
                        <Fragment key={i}>
                            {Boolean((i === 0 || item.medicationClassRefId !== items[i- 1].medicationClassRefId) && sort.order === 'none') &&
                                <ColumnWrapper width="100%" color="#107DAC">
                                    <div style={{ width: '100%', textAlign: 'left', borderTop: '1px solid #D0DDEA', lineHeight: '0.1em', margin: '10px 0 10px' }}>
                                        <span style={{ background: 'white'}}>{medicationClassReferenceData[item.medicationClassRefId]}&nbsp;&nbsp;</span>
                                    </div>
                                </ColumnWrapper>
                            }
                            <CRow key={`medication-${item.startDate?.toString()}-${i}`} className="table-data-row">
                                <CCol
                                    className={`pt-1 pb-1 pad-left-20 chart-table-body`}
                                    style={{fontStyle: item.dataSource === DATASOURCE_ALTEA ? "normal" : "italic"}}
                                    xs={5}
                                    md={5}
                                    xl={5}
                                >
                                    <OverflowToolTip
                                        title={`Category: ${medicationClassReferenceData[item.medicationClassRefId]}${item.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA && ' (' + t('healthgorilla.tooltips.informationexchange') + ')'}`}
                                        placement="bottom"
                                        arrow
                                    >
                                        <div>
                                            {item.medicationName}
                                        </div>
                                    </OverflowToolTip>   
                                </CCol>
                                <CCol
                                    className={`pt-1 pb-1 chart-table-body`}
                                    style={{fontStyle: item.dataSource === DATASOURCE_ALTEA ? "normal" : "italic"}}
                                    xs={2}
                                    md={2}
                                    xl={2}
                                >
                                    <OverflowToolTip
                                        title={
                                            <>
                                                <div>{`${item.dose}${item.doseUom}, ${item.route}, ${item.frequency}. ${item.directions}`}</div>
                                                <div>{`Category: ${medicationClassReferenceData[item.medicationClassRefId]}`}</div>
                                                <div>
                                                    {`Start Date: ${item.startDate ? moment.utc(item.startDate).format(DATE_FORMAT_PATIENT_CHART) : ""}`}
                                                </div>
                                                <div>
                                                    {`End Date: ${item.endDate ? moment.utc(item.endDate).format(DATE_FORMAT_PATIENT_CHART) : ""}`}
                                                </div>
                                            </>
                                        }
                                        placement="bottom"
                                        arrow
                                    >
                                        <div>{`${item.dose ?? ""}${item.doseUom ?? ""}`}</div>
                                    </OverflowToolTip>                                
                                </CCol>
                                <CCol
                                    className={`pt-1 pb-1 chart-table-body`}
                                    style={{fontStyle: item.dataSource === DATASOURCE_ALTEA ? "normal" : "italic"}}
                                    xs={4}
                                    md={4}
                                    xl={4}
                                >
                                    {item.frequency}
                                </CCol>
                                <CCol className={`pt-1 pb-1 chart-table-body`} xs={1} md={1} xl={1} style={{fontStyle: 'normal'}}>
                                   {item.dataSource === DATASOURCE_ALTEA ? (
                                        (() => {
                                            return (
                                                <CDropdown variant="btn-group" className="dropdown-header" placement="left-start">
                                                    <CDropdownToggle
                                                        className="custom-dropdown-toggle"
                                                        aria-label="button"
                                                        variant="ghost"
                                                        caret={false}
                                                    >
                                                        <MoreVertIcon style={{ fontSize: "14px",  color: "#000" }} />
                                                    </CDropdownToggle>
                                                    <CDropdownMenu>
                                                        {displayedStatuses.map((status: SelectOption) => (
                                                            <CDropdownItem
                                                                key={status.value}
                                                                onClick={() => onChangeStatus(item, status.label)}
                                                                className="custom-dropdown-item"
                                                            >
                                                                {status.label}
                                                            </CDropdownItem>
                                                        ))}
                                                    </CDropdownMenu>
                                                </CDropdown>
                                            );
                                        })()
                                    ) : (
                                        <CDropdownToggle
                                            className='custom-dropdown-toggle dropdown-toggle-with-icon dropdown-toggle-with-icon-disabled'
                                            caret={false}
                                            aria-label="button"
                                            variant='ghost'
                                        >
                                            <img src={deleteMedicationInactive} style={{ width: '16px', height: '16px' }} />
                                        </CDropdownToggle>
                                    )}
                                </CCol>
                            </CRow>
                        </Fragment>
                    ))}
                </div>
            )}
        </CListGroup> 
    )
}
