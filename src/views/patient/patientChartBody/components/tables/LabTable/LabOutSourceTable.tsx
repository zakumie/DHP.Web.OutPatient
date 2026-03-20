import { useState, useEffect, useMemo } from 'react';
import moment from "moment";
import { useTranslation } from 'react-i18next';
import { CRow, CCol, CCardBody, CListGroup, CFormCheck } from "@coreui/react-pro";

import { useErrorAlert, useSuccessAlert } from 'hooks/useAlert';
import { useGlobalContext } from "hooks/useCustomContexts";
import { HasUserPermission } from 'helpers/GlobalHelper';
import PatientLabResultService, { PatientLabPanel, PatientLabPanelsUpdateRequest } from "services/PatientLabResultService";

import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn"; 
import { sortByDate, sortByString } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import OverflowToolTip from "components/tooltip/OverflowTooltip";
import DataSourceItemIndicator from "components/items/DataSourceItemIndicator";
import InformationExchangeTableHeader, { TExchangeButtonDirection } from '../InformationExchangeTable/InformationExchangeTableHeader';
import InformationExchangeNoData from '../InformationExchangeTable/InformationExchangeNoData';

import { DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA, DATE_FORMAT_PATIENT_CHART } from "constants/globalConstants";
import configData from 'config.json';

type TLabOutSourceTableProps = {
    patientId: string,
    items: PatientLabPanel[],
    itemsIE: PatientLabPanel[],
    title: string,
    fetchData: () => Promise<void>,
    buttonDirection?: TExchangeButtonDirection,
}

const LabOutSourceTable = ({
    patientId,
    items,
    itemsIE,
    title,
    fetchData,
    buttonDirection
}:TLabOutSourceTableProps) => {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const onSaveSectionsSuccess = useSuccessAlert(t('healthgorilla.messages.copytochartrightsuccess'));
    const onSaveSectionsFail = useErrorAlert(t('healthgorilla.messages.copytochartrightfail'));

    const [isLoading, setIsLoading] = useState<boolean>(false);

    const [checkedAll, setCheckedAll] = useState<boolean>(false);
    const [checkedPanelIds, setCheckedPanelIds] = useState<string[]>([]);
    const {sort, onSort} = useSortingByColumn({key: 'issuedDateTime', order: 'desc'});

    const canUpdatePatientLab = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT_LAB, globalInfo?.Permissions);

    const handleExchange = async ():Promise<void> => {
        // start loading
        setIsLoading(true);

        const service = new PatientLabResultService();

        // prepare data for update
        const updatePanelsPayload:PatientLabPanelsUpdateRequest = {
            patientId: patientId,
            dataSource: DATASOURCE_HEALTH_GORILLA,
            newDataSource: DATASOURCE_AARISTA_HEALTH_GORILLA,
            panelName: checkedPanelIds
        }

        // update selected panels 
        const response = await service.PutPatientLabPanels(updatePanelsPayload);
        if (response.succeeded) {
            onSaveSectionsSuccess()
        } else {
            onSaveSectionsFail();
        }
        // re-fetch Lab Results
        await fetchData();
        // reset table
        setCheckedAll(false);
        setCheckedPanelIds([]);
        // stop loading
        setIsLoading(false);
    }

    const toggleCheckedAll = () => {
        if(checkedAll) {
            setCheckedPanelIds([]);
        } else {
            const selectableItems = itemsIE.filter((item:PatientLabPanel) => (
                item.dataSource === DATASOURCE_HEALTH_GORILLA
            ));
            setCheckedPanelIds(selectableItems.map((item:PatientLabPanel) => item.panelName!))
        }
        setCheckedAll(checkedAll => !checkedAll);
    }

    const setCheckedItem = (panelName: string) => {
        let newCheckedPanels = [];
        if(checkedPanelIds.includes(panelName)) {
            newCheckedPanels = checkedPanelIds.filter((checkedId:string) => checkedId !== panelName);
        } else {
            newCheckedPanels = [...checkedPanelIds, panelName];
        }
        setCheckedPanelIds(newCheckedPanels);
    }

    useEffect(() => {
        const selectableItems = itemsIE.filter((item:PatientLabPanel) => (
            item.dataSource === DATASOURCE_HEALTH_GORILLA
        ));
        setCheckedAll(Boolean(selectableItems.length && (checkedPanelIds.length === selectableItems.length)))
    },[items, itemsIE, checkedPanelIds]);

    const sortedIEItems = useMemo(() => {
        switch (sort.key) {
            case 'reportName':
                return sortByString<PatientLabPanel>(itemsIE, 'panelName', sort.order)
            case 'issuedDateTime':
            default:
                return sortByDate<PatientLabPanel>(itemsIE, 'issuedDateTime', sort.order)
        }
    },[itemsIE, sort])

    return (
        <>
            <InformationExchangeTableHeader
                title={title}
                isLoading={isLoading}
                disabled={!checkedPanelIds.length}
                onExchange={handleExchange}
                buttonDirection={buttonDirection}
            />
            <CCardBody className='pt-0 ps-2 pe-2 pb-2'>
                <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
                    <CRow>
                        <CCol className="pt-2 pb-2 pad-left-20 chart-table-header" xs={1} md={1} xl={1}>
                            {Boolean(canUpdatePatientLab && itemsIE.length) && <CFormCheck checked={checkedAll} onChange={toggleCheckedAll} />}
                        </CCol>
                        <CCol
                            className="pt-2 pb-2 chart-table-header"
                            xs={9}
                            md={9}
                            xl={9}
                            onClick={() => onSort('reportName')}
                        >
                            Panel Name
                            <SortingIndicator displayKey='reportName' sort={sort}/>
                        </CCol>
                        <CCol
                            className="pt-2 pb-2 chart-table-header"
                            xs={2}
                            md={2}
                            xl={2}
                            onClick={() => onSort('issuedDateTime', 'desc')}
                        >
                            Issued
                            <SortingIndicator displayKey='issuedDateTime' sort={sort}/>
                        </CCol>
                    </CRow>
                    {itemsIE.length ? (
                        <div className='chart-hie-table-scroll-wrapper'>
                            {sortedIEItems.map((item:PatientLabPanel, i) => (
                                <CRow  key={`lab-result-${item.panelName!}-${i}`}>
                                    <CCol 
                                        xs={1} 
                                        md={1} 
                                        xl={1} 
                                        className={`pt-1 pb-1 pad-left-20 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`} 
                                    >
                                        {Boolean(canUpdatePatientLab && item.dataSource === DATASOURCE_HEALTH_GORILLA)
                                            ? <CFormCheck
                                                    checked={checkedPanelIds.includes(item.panelName!)}
                                                    onChange={() => setCheckedItem(item.panelName!)}
                                                />
                                            : null
                                        }
                                    </CCol>
                                    <CCol
                                        className={`italic pt-1 pb-1 chart-table-body d-flex ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                        xs={9}
                                        md={9}
                                        xl={9}
                                    >
                                        <DataSourceItemIndicator dataSource={DATASOURCE_HEALTH_GORILLA} />
                                        <OverflowToolTip
                                            title={`${item.panelName}`}
                                            placement="top-start"
                                            arrow
                                        >
                                            <u className='text-truncate mw-100'>{item.panelName}</u>
                                        </OverflowToolTip>
                                    </CCol>
                                    <CCol
                                        className={`italic pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                        xs={2}
                                        md={2}
                                        xl={2}
                                    >
                                        {item.issuedDateTime ? moment.utc(item.issuedDateTime).format(DATE_FORMAT_PATIENT_CHART) : ""}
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

export default LabOutSourceTable;
