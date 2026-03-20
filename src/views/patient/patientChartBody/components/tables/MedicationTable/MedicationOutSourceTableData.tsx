import { Fragment, useState, useEffect, useMemo } from 'react';
import moment from "moment";
import { useTranslation } from 'react-i18next';
import { CFormCheck, CCardBody } from "@coreui/react-pro";
import { Grid } from "@mui/material";

import PatientMedicationService from "services/PatientMedicationService";

import { useErrorAlert, useSuccessAlert } from 'hooks/useAlert';
import { useGlobalContext } from "hooks/useCustomContexts";
import { HasUserPermission } from 'helpers/GlobalHelper';
import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn"; 
import { sortByDate } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { DATE_FORMAT_PATIENT_CHART } from "constants/globalConstants";
import { MedicationClassReferenceDataType } from './MedicationTable';
import DataSourceItemIndicator from 'components/items/DataSourceItemIndicator';
import InformationExchangeTableHeader, { TExchangeButtonDirection } from '../InformationExchangeTable/InformationExchangeTableHeader';

import { DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import configData from 'config.json';
import InformationExchangeNoData from '../InformationExchangeTable/InformationExchangeNoData';
import { Medication } from './medication';

export const MedicationOutSourceTableData = ({
    items,
    itemsIE,
    title,
    fetchData,
    buttonDirection,
    medicationClassReferenceData,
}: {
    items: Medication[],
    itemsIE: Medication[],
    title: string,
    fetchData: () => Promise<void>,
    buttonDirection?: TExchangeButtonDirection,
    medicationClassReferenceData:MedicationClassReferenceDataType,
}) => {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const onSaveSectionsSuccess = useSuccessAlert(t('healthgorilla.messages.copytochartrightsuccess'));
    const onSaveSectionsFail = useErrorAlert(t('healthgorilla.messages.copytochartrightfail'));

    const [checkedAll, setCheckedAll] = useState<boolean>(false);
    const [checkedIds, setCheckedIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const {sort, onSort} = useSortingByColumn({key: 'medicationName', order: 'asc'});

    const canUpdatePatientMedication = HasUserPermission(configData.PERMISSIONS.UPDATE_MEDICATION, globalInfo?.Permissions);

    const handleExchange = async ():Promise<void> => {
        // start loading
        setIsLoading(true);

        const service = new PatientMedicationService();
        let medicationsPayload:Medication[] = [];
        for(const id of checkedIds) {
            const medication:Medication | undefined = itemsIE.find((item:Medication) => item.id === id);
            if(medication) {
                const payload:Medication = {
                    ...medication,
                    status: 'Historical',
                    dataSource: DATASOURCE_AARISTA_HEALTH_GORILLA
                };
                medicationsPayload.push(payload)
            }
        }
        const response = await service.PutPatientMedications(medicationsPayload)
        if (response.succeeded) {
            onSaveSectionsSuccess()
        } else {
            onSaveSectionsFail();
        }
        // re-fetch Medications
        await fetchData();
        // reset table
        setCheckedAll(false);
        setCheckedIds([]);
        // stop loading
        setIsLoading(false);
    }

    const toggleCheckedAll = () => {
        if(checkedAll) {
            setCheckedIds([]);
        } else {
            const selectableItems = itemsIE.filter((item:Medication) => (
                !items.some((medication:Medication) => medication.id === item.id) && item.dataSource === DATASOURCE_HEALTH_GORILLA && item.medicationName
            ));
            setCheckedIds(selectableItems.map((item:Medication) => item.id))
        }
        setCheckedAll(checkedAll => !checkedAll);
    }

    const setCheckedItem = (id: string) => {
        let newCheckedIds = [];
        if(checkedIds.includes(id)) {
            newCheckedIds = checkedIds.filter((checkedId:string) => checkedId !== id);
        } else {
            newCheckedIds = [...checkedIds, id];
        }
        setCheckedIds(newCheckedIds)
    }

    useEffect(() => {
        const selectableItems = itemsIE.filter((item:Medication) => (
            !items.some((medication:Medication) => medication.id === item.id) && item.dataSource === DATASOURCE_HEALTH_GORILLA && item.medicationName
        ));
        setCheckedAll(Boolean(selectableItems.length && (checkedIds.length === selectableItems.length)))
    },[items, itemsIE, checkedIds]);

    const sortedItemsIE = useMemo(() => {
        switch (sort.key) {
            case 'endDate':
                return sortByDate<Medication>(itemsIE, 'endDate', sort.order)
            case 'startDate':
                return sortByDate<Medication>(itemsIE, 'startDate', sort.order)
            case 'medicationName':
            default:
                return [...itemsIE].sort((a:Medication,b:Medication) => {
                    const nameA = a.medicationName.trim().toLowerCase();
                    const nameB = b.medicationName.trim().toLowerCase();
                    if (sort.order === 'asc') {
                        if (nameA === '' && nameB !== '') return 1;
                        if (nameB === '' && nameA !== '') return -1;
                        if (nameA < nameB) return -1;
                        if (nameA > nameB) return 1;
                        return 0;
                    } else if (sort.order === 'desc') {
                        if (nameA === '' && nameB !== '') return -1;
                        if (nameB === '' && nameA !== '') return 1;
                        if (nameA > nameB) return -1;
                        if (nameA < nameB) return 1;
                        return 0;
                    } else {
                        return 0;
                    }
                })
        }
    },[itemsIE, sort]);

    return (
        <>
            <InformationExchangeTableHeader
                count={itemsIE.length}
                title={title}
                isLoading={isLoading}
                disabled={!checkedIds.length}
                onExchange={handleExchange}
                buttonDirection={buttonDirection}
            />
            <CCardBody className='pt-0 ps-2 pe-2 pb-2'>
                <Grid container columns={16} className="nopadding-list-group progress-notes-list-group thin-border">
                    <Grid
                        item
                        className="pt-2 pb-2 pad-left-10 chart-table-header"
                        xs={1}
                        md={1}
                        xl={1}
                    >
                        {Boolean(canUpdatePatientMedication && itemsIE.length) && <CFormCheck checked={checkedAll} onChange={toggleCheckedAll} />}
                    </Grid>
                    <Grid
                        item
                        className="pt-2 pb-2 pad-left-10 chart-table-header"
                        xs={7}
                        md={7}
                        xl={7}
                        onClick={() => onSort('medicationName')}
                    >
                        Medication
                        <SortingIndicator displayKey='medicationName' sort={sort}/>
                    </Grid>
                    <Grid
                        item
                        className="pt-2 pb-2 pad-left-5 chart-table-header"
                        xs={2}
                        md={2}
                        xl={2}
                    >
                        Dosage
                    </Grid>
                    <Grid
                        item
                        className="pt-2 pb-2 pad-left-5 chart-table-header"
                        xs={2}
                        md={2}
                        xl={2}
                    >
                        Frequency
                    </Grid>
                    <Grid
                        item
                        className="pt-2 pb-2 pad-left-5 chart-table-header text-nowrap"
                        xs={2}
                        md={2}
                        xl={2}
                        onClick={() => onSort('startDate', 'desc')}
                    >
                        Start Date
                        <SortingIndicator displayKey='startDate' sort={sort}/>
                    </Grid>
                    <Grid
                        item
                        className="pt-2 pb-2 pad-left-5 chart-table-header text-nowrap"
                        xs={2}
                        md={2}
                        xl={2}
                        onClick={() => onSort('endDate', 'desc')}
                    >
                        End Date
                        <SortingIndicator displayKey='endDate' sort={sort}/>
                    </Grid>
                </Grid>
                {itemsIE.length ? (
                    <div className='chart-hie-table-scroll-wrapper'>
                        {sortedItemsIE.map((item, i) => (
                            <Fragment key={i}>
                                <Grid container columns={16} key={`medication-${item.startDate?.toString()}-${i}`}>
                                    <Grid
                                        item
                                        className={`pad-left-10 pt-1 pb-1 chart-table-body center-item ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                        xs={1}
                                        md={1}
                                        xl={1}
                                    >
                                        {Boolean(canUpdatePatientMedication
                                            && item.dataSource === DATASOURCE_HEALTH_GORILLA
                                            && !items.some((medication:Medication) => medication.id === item.id)
                                            && item.medicationName)
                                            ? <CFormCheck
                                                    checked={checkedIds.includes(item.id)}
                                                    onChange={() => setCheckedItem(item.id)}
                                                />
                                            : item.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA
                                                ? null
                                                : <CFormCheck disabled/>
                                        }
                                    </Grid>
                                    <Grid
                                        item
                                        className={`italic pt-1 pb-1 pad-left-5 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                        xs={7}
                                        md={7}
                                        xl={7}
                                    >
                                        <OverflowToolTip
                                            title={`Category: ${medicationClassReferenceData[item.medicationClassRefId]}`}
                                            placement="bottom"
                                            arrow
                                        >
                                            <div><DataSourceItemIndicator dataSource={item.dataSource}/>{item.medicationName}</div>
                                        </OverflowToolTip>   
                                    </Grid>
                                    <Grid
                                        item
                                        className={`italic pt-1 pb-1 pad-left-5 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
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
                                    </Grid>
                                    <Grid
                                        item
                                        className={`italic pt-1 pb-1 pad-left-5 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                        xs={2}
                                        md={2}
                                        xl={2}
                                    >
                                        {item.frequency}
                                    </Grid>
                                    <Grid
                                        item
                                        className={`italic pt-1 pb-1 pad-left-5 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                        xs={2}
                                        md={2}
                                        xl={2}
                                    >
                                        {item.startDate && moment.utc(item.startDate).format(DATE_FORMAT_PATIENT_CHART)}
                                    </Grid>
                                    <Grid
                                        item
                                        className={`italic pt-1 pb-1 pad-left-5 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                        xs={2}
                                        md={2}
                                        xl={2}
                                    >
                                        {item.endDate && moment.utc(item.endDate).format(DATE_FORMAT_PATIENT_CHART)}
                                    </Grid>
                                </Grid>
                            </Fragment>
                        ))}
                    </div>
                ) : (
                    <InformationExchangeNoData />
                )}
            </CCardBody>
        </>
    )
}
