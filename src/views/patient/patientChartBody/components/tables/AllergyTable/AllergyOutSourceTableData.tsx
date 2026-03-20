import { useState, useEffect, useMemo } from 'react';
import moment from "moment";
import { useTranslation } from 'react-i18next';
import { CListGroup, CRow, CCol, CFormCheck, CCardBody } from "@coreui/react-pro";

import PatientAllergyService from "services/PatientAllergyService";

import { useErrorAlert, useSuccessAlert } from 'hooks/useAlert';
import { useGlobalContext } from "hooks/useCustomContexts";
import { HasUserPermission } from 'helpers/GlobalHelper';
import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn";
import { sortByDate, sortByString } from "modules/table-sorting/sorting"; 
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import OverflowToolTip from "components/tooltip/OverflowTooltip";
import InformationExchangeTableHeader, { TExchangeButtonDirection } from '../InformationExchangeTable/InformationExchangeTableHeader';
import DataSourceItemIndicator from "components/items/DataSourceItemIndicator";

import { DATE_FORMAT_PATIENT_CHART, DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import configData from 'config.json';
import InformationExchangeNoData from '../InformationExchangeTable/InformationExchangeNoData';
import { Allergy } from './allergies';

const AllergyOutSourceTableData = ({
    items,
    itemsIE,
    title,
    fetchData,
    buttonDirection
}: {
    items: Allergy[],
    itemsIE: Allergy[],
    title: string,
    fetchData: () => Promise<void>,
    buttonDirection?: TExchangeButtonDirection
}) => {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const onSaveSectionsSuccess = useSuccessAlert(t('healthgorilla.messages.copytochartrightsuccess'));
    const onSaveSectionsFail = useErrorAlert(t('healthgorilla.messages.copytochartrightfail'));
    const {sort, onSort} = useSortingByColumn({key: 'onsetDate', order: 'desc'});

    const [checkedAll, setCheckedAll] = useState<boolean>(false);
    const [checkedIds, setCheckedIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const canUpdatePatientAllergy = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT_ALLERGY, globalInfo?.Permissions);

    const handleExchange = async ():Promise<void> => {
        // start loading
        setIsLoading(true);

        const service = new PatientAllergyService();
        let allergiesPayload:Allergy[] = [];
        for(const id of checkedIds) {
            const allergy:Allergy | undefined = itemsIE.find((item:Allergy) => item.id === id);
            if(allergy) {
                const payload:Allergy = {
                    ...allergy,
                    dataSource: DATASOURCE_AARISTA_HEALTH_GORILLA
                };
                allergiesPayload.push(payload)
            }
        }
        const response = await service.PutPatientAllergies(allergiesPayload);
        if (response.succeeded) {
            onSaveSectionsSuccess()
        } else {
            onSaveSectionsFail();
        }
        // re-fetch Allergy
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
            const selectableItems = itemsIE.filter((item:Allergy) => (
                !items.some((allergy:Allergy) => allergy.id === item.id) && item.dataSource === DATASOURCE_HEALTH_GORILLA
            ));
            setCheckedIds(selectableItems.map((item:Allergy) => item.id!))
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
        const selectableItems = itemsIE.filter((item:Allergy) => (
            !items.some((allergy:Allergy) => allergy.id === item.id) && item.dataSource === DATASOURCE_HEALTH_GORILLA
        ));
        setCheckedAll(Boolean(selectableItems.length && (checkedIds.length === selectableItems.length)))
    },[items, itemsIE, checkedIds]);

    const sortedItemsHIE = useMemo(() => {
        switch (sort.key) {
            case 'allergen':
                return sortByString<Allergy>(itemsIE, 'allergen', sort.order)
            case 'resolvedDate':
                return sortByDate<Allergy>(itemsIE, 'resolvedDate', sort.order)
            case 'onsetDate':
            default:
                return sortByDate<Allergy>(itemsIE, 'onsetDate', sort.order)
        }
    },[itemsIE, sort])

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
                <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
                    <CRow>
                        <CCol className="pt-2 pb-2 pad-left-20 chart-table-header" xs={1} md={1} xl={1}>
                            {Boolean(canUpdatePatientAllergy && itemsIE.length) && <CFormCheck checked={checkedAll} onChange={toggleCheckedAll} />}
                        </CCol>
                        <CCol
                            className="pt-2 pb-2 chart-table-header"
                            xs={7}
                            md={7}
                            xl={7}
                            onClick={() => onSort('allergen')}
                        >
                            Allergen
                            <SortingIndicator displayKey='allergen' sort={sort}/>
                        </CCol>
                        <CCol
                            className="pt-2 pb-2 chart-table-header"
                            xs={2}
                            md={2}
                            xl={2}
                            onClick={() => onSort('onsetDate', 'desc')}
                        >
                            Onset
                            <SortingIndicator displayKey='onsetDate' sort={sort}/>
                        </CCol>
                        <CCol
                            className="pt-2 pb-2 chart-table-header"
                            xs={2}
                            md={2}
                            xl={2}
                            onClick={() => onSort('resolvedDate', 'desc')}
                        >
                            Resolved
                            <SortingIndicator displayKey='resolvedDate' sort={sort}/>
                        </CCol>
                    </CRow>
                    {itemsIE.length ? (
                        <div className='chart-hie-table-scroll-wrapper'>
                            {sortedItemsHIE.map((item, i) => (
                                <CRow key={`allergen-${item.onsetDate?.toString()}-${i}`}>
                                    <CCol 
                                        xs={1} 
                                        md={1} 
                                        xl={1} 
                                        className={`pt-1 pb-1 pad-left-20 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`} 
                                    >
                                        {Boolean(canUpdatePatientAllergy
                                            && item.dataSource === DATASOURCE_HEALTH_GORILLA
                                            && !items.some((allergy:Allergy) => allergy.id === item.id)
                                            && item.allergen)
                                            ? <CFormCheck  
                                                    checked={checkedIds.includes(item.id!)}
                                                    onChange={() => setCheckedItem(item.id!)}
                                                />
                                            : item.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA
                                                ? null
                                                : <CFormCheck disabled/>
                                        }
                                    </CCol>
                                    <CCol 
                                        className={`italic pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`} 
                                        sm={7} 
                                        md={7} 
                                        xl={7}
                                    >
                                        <OverflowToolTip
                                            title={
                                                <div>
                                                    <CRow>
                                                        <CCol className="tooltip-label">Allergen:</CCol>
                                                        <CCol className="tooltip-value">{item.allergen}</CCol>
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
                                            <div><DataSourceItemIndicator dataSource={item.dataSource}/>{item.allergen}</div>
                                        </OverflowToolTip>
                                    </CCol>
                                    <CCol 
                                        xs={2} 
                                        md={2} 
                                        xl={2} 
                                        className={`italic pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    >
                                        {item.onsetDate ? moment.utc(item.onsetDate).format(DATE_FORMAT_PATIENT_CHART) : ""}
                                    </CCol>
                                    <CCol 
                                        xs={2} 
                                        md={2} 
                                        xl={2} 
                                        className={`italic pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    >
                                        {item.resolvedDate ? moment.utc(item.resolvedDate).format(DATE_FORMAT_PATIENT_CHART) : ""}
                                    </CCol>
                                </CRow>
                            ))}
                        </div>
                    ) : (
                        <InformationExchangeNoData />
                    )}
                </CListGroup>
            </CCardBody>
        </>
    )
}

export default AllergyOutSourceTableData;
