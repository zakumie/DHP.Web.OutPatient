import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import moment from "moment";
import { CListGroup, CRow, CCol, CFormCheck, CCardBody } from "@coreui/react-pro";

import PatientImmunizationService from "services/PatientImmunizationService";

import { useErrorAlert, useSuccessAlert } from 'hooks/useAlert';
import { useGlobalContext } from "hooks/useCustomContexts";
import { HasUserPermission } from 'helpers/GlobalHelper';
import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn";
import { sortByDate } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import OverflowToolTip from "components/tooltip/OverflowTooltip";
import InformationExchangeTableHeader, { TExchangeButtonDirection } from '../InformationExchangeTable/InformationExchangeTableHeader';
import DataSourceItemIndicator from "components/items/DataSourceItemIndicator";

import { DATE_FORMAT_PATIENT_CHART, DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import configData from 'config.json';
import InformationExchangeNoData from '../InformationExchangeTable/InformationExchangeNoData';
import { Immunization } from './immunization';

const ImmunizationsOutSourceTableData = ({
    items,
    itemsIE,
    title,
    fetchData,
    buttonDirection
}: {
    items: Immunization[],
    itemsIE: Immunization[],
    title: string,
    fetchData: () => Promise<void>,
    buttonDirection?: TExchangeButtonDirection
}) => {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const onSaveSectionsSuccess = useSuccessAlert(t('healthgorilla.messages.copytochartrightsuccess'));
    const onSaveSectionsFail = useErrorAlert(t('healthgorilla.messages.copytochartrightfail'));

    const [checkedAll, setCheckedAll] = useState<boolean>(false);
    const [checkedIds, setCheckedIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const {sort, onSort} = useSortingByColumn({key: 'administrationDateTime', order: 'desc'});

    const canUpdatePatientImmunization = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT_IMMUNIZATION, globalInfo?.Permissions);

    const handleExchange = async ():Promise<void> => {
        // start loading
        setIsLoading(true);
        const service = new PatientImmunizationService();
        let immunizationsPayload:Immunization[] = [];
        for(const id of checkedIds) {
            const immunization:Immunization | undefined = itemsIE.find((item:Immunization) => item.id === id);
            if(immunization) {
                const payload:Immunization = {
                    ...immunization,
                    dataSource: DATASOURCE_AARISTA_HEALTH_GORILLA
                };
                immunizationsPayload.push(payload)
            }
        }
        const response = await service.PutPatientImmunizations(immunizationsPayload)
        if (response.succeeded) {
            onSaveSectionsSuccess()
        } else {
            onSaveSectionsFail();
        }
        // re-fetch Immunizations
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
            const selectableItems = itemsIE.filter((item:Immunization) => (
                !items.some((immunization:Immunization) => immunization.id === item.id) && item.dataSource === DATASOURCE_HEALTH_GORILLA && (item.immunization || item.cvxDescription)
            ));
            setCheckedIds(selectableItems.map((item:Immunization) => item.id!))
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
        const selectableItems = itemsIE.filter((item:Immunization) => (
            !items.some((immunization:Immunization) => immunization.id === item.id) && item.dataSource === DATASOURCE_HEALTH_GORILLA && (item.immunization || item.cvxDescription)
        ));
        setCheckedAll(Boolean(selectableItems.length && (checkedIds.length === selectableItems.length)))
    },[items, itemsIE, checkedIds])

    const sortedItemsHIE = useMemo(() => {
        switch (sort.key) {
            case 'immunization':
                return [...itemsIE].sort((a:Immunization, b:Immunization) => {
                    const nameA = (a.immunization.trim() || a.cvxDescription.trim()).toLowerCase();
                    const nameB = (b.immunization.trim() || b.cvxDescription.trim()).toLowerCase();
                    const isNameAEmpty = !a.immunization.trim() && !a.cvxDescription.trim();
                    const isNameBEmpty = !b.immunization.trim() && !b.cvxDescription.trim();
                    if (sort.order === 'asc') {
                        if (isNameAEmpty && !isNameBEmpty) return 1;
                        if (isNameBEmpty && !isNameAEmpty) return -1;
                        if (nameA < nameB) return -1;
                        if (nameA > nameB) return 1;
                        return 0;
                    } else if (sort.order === 'desc') {
                        if (isNameAEmpty && !isNameBEmpty) return -1;
                        if (isNameBEmpty && !isNameAEmpty) return 1;
                        if (nameA > nameB) return -1;
                        if (nameA < nameB) return 1;
                        return 0;
                    } else {
                        return 0;
                    }
                })
            case 'administrationDateTime':
            default:
                return sortByDate<Immunization>(itemsIE, 'administrationDateTime', sort.order);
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
                            {Boolean(canUpdatePatientImmunization && itemsIE.length) && <CFormCheck checked={checkedAll} onChange={toggleCheckedAll} />}
                        </CCol>
                        <CCol
                            className="pt-2 pb-2 chart-table-header"
                            xs={6}
                            md={6}
                            xl={6}
                            onClick={() => onSort('immunization')}
                        >
                            Immunization
                            <SortingIndicator displayKey='immunization' sort={sort}/>
                        </CCol>
                        <CCol
                            className="pt-2 pb-2 chart-table-header"
                            xs={3}
                            md={3}
                            xl={3}
                        >
                            Consent Status
                        </CCol>
                        <CCol
                            className="pt-2 pb-2 chart-table-header"
                            xs={2}
                            md={2}
                            xl={2}
                            onClick={() => onSort('administrationDateTime', 'desc')}
                        >
                            Date
                            <SortingIndicator displayKey='administrationDateTime' sort={sort}/>
                        </CCol>
                    </CRow>
                    {Boolean(itemsIE.length) ? (
                        <div className='chart-hie-table-scroll-wrapper'>
                            {sortedItemsHIE.map((item, i) => (
                                <CRow key={`immunization-${item.id}-${i}`}>
                                    <CCol 
                                        xs={1} 
                                        md={1} 
                                        xl={1} 
                                        className={`pt-1 pb-1 pad-left-20 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`} 
                                    >
                                        {Boolean(canUpdatePatientImmunization
                                            && item.dataSource === DATASOURCE_HEALTH_GORILLA
                                            && !items.some((immunization:Immunization) => immunization.id === item.id)
                                            && (item.immunization || item.cvxDescription))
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
                                        sm={6} 
                                        md={6} 
                                        xl={6}
                                    >
                                        <OverflowToolTip
                                            title={
                                                <div>
                                                    <CRow>
                                                        <CCol className="tooltip-label">Description:</CCol>
                                                        <CCol className="tooltip-value">{item.cvxDescription}</CCol>
                                                    </CRow>
                                                    {Boolean(item.amountAdministered && item.unitAdministered) && (
                                                        <CRow>
                                                            <CCol className="tooltip-label">Administered:</CCol>
                                                            <CCol className="tooltip-value">{`${item.amountAdministered} ${item.unitAdministered}`}</CCol>
                                                        </CRow>
                                                    )}
                                                    {Boolean(item.manufacturerName) && (
                                                        <CRow>
                                                            <CCol className="tooltip-label">Manufacturer:</CCol>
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
                                            <div><DataSourceItemIndicator dataSource={item.dataSource}/>{item.immunization || item.cvxDescription}</div>
                                        </OverflowToolTip>
                                    </CCol>
                                    <CCol 
                                        xs={3} 
                                        md={3} 
                                        xl={3} 
                                        className={`italic pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    >
                                        {item.consentStatus}
                                    </CCol>
                                    <CCol 
                                        xs={2} 
                                        md={2} 
                                        xl={2} 
                                        className={`italic pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    >
                                        {item.administrationDateTime ? moment.utc(item.administrationDateTime).format(DATE_FORMAT_PATIENT_CHART) : ""}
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

export default ImmunizationsOutSourceTableData;
