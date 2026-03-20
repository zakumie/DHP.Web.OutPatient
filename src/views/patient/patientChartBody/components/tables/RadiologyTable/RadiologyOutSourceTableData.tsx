import { useEffect, useState, useRef, useMemo } from 'react';
import moment from "moment";
import { useTranslation } from 'react-i18next';
import { CListGroup, CRow, CCol, CFormCheck, CCardBody } from "@coreui/react-pro";

import PatientRadiologyService from "services/RadiologyService";

import { useErrorAlert, useSuccessAlert } from 'hooks/useAlert';
import { useGlobalContext } from "hooks/useCustomContexts";
import { HasUserPermission } from 'helpers/GlobalHelper';

import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn"; 
import { sortByDate, sortByString } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import OverflowToolTip from "components/tooltip/OverflowTooltip";
import DataSourceItemIndicator from "components/items/DataSourceItemIndicator";
import InformationExchangeTableHeader, { TExchangeButtonDirection } from '../InformationExchangeTable/InformationExchangeTableHeader';

import { DATE_FORMAT_PATIENT_CHART, DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import configData from 'config.json';
import InformationExchangeNoData from '../InformationExchangeTable/InformationExchangeNoData';
import { Radiology } from './radiology';

const RadiologyOutSourceTableData = ({
    items,
    itemsIE,
    title,
    fetchData,
    buttonDirection
}: {
    items: Radiology[],
    itemsIE: Radiology[],
    title: string,
    fetchData: () => Promise<void>,
    buttonDirection?: TExchangeButtonDirection
}) => {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const onSaveSectionsSuccess = useSuccessAlert(t('healthgorilla.messages.copytochartrightsuccess'));
    const onSaveSectionsFail = useErrorAlert(t('healthgorilla.messages.copytochartrightfail'));
    const {sort, onSort} = useSortingByColumn({key: 'effectiveDateTime', order: 'desc'});

    const divRef = useRef<HTMLDivElement>(null);
    const [checkedAll, setCheckedAll] = useState<boolean>(false);
    const [checkedIds, setCheckedIds] = useState<string[]>([]);
    const [toolTipWidth, setToolTipWidth] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const canUpdatePatientRadiology = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT_RADIOLOGY, globalInfo?.Permissions);

    const handleExchange = async ():Promise<void> => {
        // start loading
        setIsLoading(true);

        const service = new PatientRadiologyService();
        let radiologiesPayload:Radiology[] = [];
        for(const id of checkedIds) {
            const radiology:Radiology | undefined = itemsIE.find((item:Radiology) => item.id === id);
            if(radiology) {
                const payload:Radiology = {
                    ...radiology,
                    dataSource: DATASOURCE_AARISTA_HEALTH_GORILLA
                };
                radiologiesPayload.push(payload)
            }
        }
        const response = await service.PutPatientRadiologies(radiologiesPayload);
        if (response.succeeded) {
            onSaveSectionsSuccess()
        } else {
            onSaveSectionsFail();
        }
        // re-fetch Radiology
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
            const selectableItems = itemsIE.filter((item:Radiology) => (
                !items.some((radiology:Radiology) => radiology.id === item.id) && item.dataSource === DATASOURCE_HEALTH_GORILLA
            ));
            setCheckedIds(selectableItems.map((item:Radiology) => item.id!))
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
        setCheckedIds(newCheckedIds);
    }

    useEffect(() => {
        const selectableItems = itemsIE.filter((item:Radiology) => (
            !items.some((radiology:Radiology) => radiology.id === item.id) && item.dataSource === DATASOURCE_HEALTH_GORILLA
        ));
        setCheckedAll(Boolean(selectableItems.length && (checkedIds.length === selectableItems.length)))
    },[items, itemsIE, checkedIds]);

    useEffect(() => {
        if (divRef.current) {
            setToolTipWidth(divRef.current.clientWidth);
        }
    }, []);

    const sortedIEItems = useMemo(() => {
        switch (sort.key) {
            case 'reportName':
                return sortByString<Radiology>(itemsIE, 'reportName', sort.order)
            case 'effectiveDateTime':
            default:
                return sortByDate<Radiology>(itemsIE, 'effectiveDateTime', sort.order)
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
                            {Boolean(canUpdatePatientRadiology && itemsIE.length) && <CFormCheck checked={checkedAll} onChange={toggleCheckedAll} />}
                        </CCol>
                        <CCol
                            className="pt-2 pb-2 chart-table-header"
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
                            xs={2}
                            md={2}
                            xl={2}
                            onClick={() => onSort('effectiveDateTime', 'desc')}
                        >
                            Collected
                            <SortingIndicator displayKey='effectiveDateTime' sort={sort}/>
                        </CCol>
                    </CRow>
                    {itemsIE.length ? (
                        <div className='chart-hie-table-scroll-wrapper'>
                            {sortedIEItems.map((item, i) => (                        
                                <CRow  key={`rad-${item.effectiveDateTime?.toString()}-${i}`}>
                                    <CCol 
                                        xs={1} 
                                        md={1} 
                                        xl={1} 
                                        className={`pt-1 pb-1 pad-left-20 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`} 
                                    >
                                        {canUpdatePatientRadiology
                                            && item.dataSource === DATASOURCE_HEALTH_GORILLA
                                            && !items.some((radiology:Radiology) => radiology.id === item.id)
                                            && item.reportName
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
                                        xs={9}
                                        md={9}
                                        xl={9}
                                    >
                                        <OverflowToolTip
                                            title={
                                                <div style={{ maxWidth: `${toolTipWidth - 20}px`}}>
                                                    <CRow>
                                                        <CCol className="tooltip-label">Collected: </CCol>
                                                        <CCol className="tooltip-value">{moment.utc(item.effectiveDateTime).format(DATE_FORMAT_PATIENT_CHART)}</CCol>
                                                    </CRow>                                            
                                                    <CRow>
                                                        <CCol className="tooltip-label">Procedure: </CCol>
                                                        <CCol className="tooltip-value">{item.codeDescription}</CCol>
                                                    </CRow>
                                                    <CRow>
                                                        <CCol className="tooltip-label">Interpretation: </CCol>
                                                        <CCol className="tooltip-value" style={{ whiteSpace: "pre-wrap" }}>
                                                            <div
                                                                style={{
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
                                            <u><DataSourceItemIndicator dataSource={item.dataSource} />{item.reportName}</u>
                                        </OverflowToolTip>
                                    </CCol>
                                    <CCol
                                        className={`italic pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                        xs={2}
                                        md={2}
                                        xl={2}
                                    >
                                        {item.effectiveDateTime ? moment.utc(item.effectiveDateTime).format(DATE_FORMAT_PATIENT_CHART): ""}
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

export default RadiologyOutSourceTableData;