import { useState, useEffect, useCallback } from "react";
import { useTranslation } from 'react-i18next';
import { useDispatch } from "react-redux";
import { Grid } from "@mui/material";

import PatientLabResultService, { PatientLabResult, PatientLabPanel, PatientLabByPanelRequest } from "services/PatientLabResultService";
import { buildLabsTypesAndTable } from './helpers';
import { BaseTableProps } from "../Tables.type";
import { ColumnWrapper } from "../ColumnWrapper";
import LabTableHeader from "./LabTableHeader";
import LabTableRows from "./LabTableRows";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import LabOutSourceTable from "./LabOutSourceTable";
import { InformationExchangeTableFrame } from "../InformationExchangeTable/InformationExchangeTableFrame";
import { useGlobalContext } from "hooks/useCustomContexts";
import { HasUserPermission } from "helpers/GlobalHelper";
import { sortByString } from "modules/table-sorting/sorting";
import { useService } from 'contexts/ServicesContext';

import configData from 'config.json';
import { DATASOURCE_AARISTA_HEALTH_GORILLA, DATASOURCE_HEALTH_GORILLA } from "constants/globalConstants";
import { LabTableData } from "./LabTable.type";

export interface ModifiedLabData {
    labTypes: string[],
    labTable: Record<string, LabTableData>
}

interface LabsTabProps extends BaseTableProps {
    isAILabsSupported: boolean;
}

export const PAGE_LIMIT = 3;

export const LabTable = ({patientId, healthGorillaId, isAILabsSupported}: LabsTabProps) => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const globalContext = useGlobalContext();
    const service = useService(PatientLabResultService);

    const canViewHIE = HasUserPermission(configData.PERMISSIONS.VIEW_HIE, globalContext?.Permissions);

    const [componentState, setComponentState] = useState<ModifiedLabData>();
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPage, setTotalPage] = useState<number>(0);
    const [outSourceDataOpened, setOutSourceDataOpened] = useState<boolean>(false);
    const [panels, setPanels] = useState<PatientLabPanel[]>([]);
    const [panelsHIE, setPanelsHIE] = useState<PatientLabPanel[]>([]);
    const [selectedPanel, setSelectedPanel] = useState<PatientLabPanel | null>(null); 

    useEffect(() => {
        if(selectedPanel) {
            setTotalPage(Math.ceil((componentState?.labTable[selectedPanel?.panelName]?.columns?.length ?? 0) / PAGE_LIMIT));
            setCurrentPage(1);
        }
    }, [componentState?.labTable, selectedPanel]);

    const getResultData = useCallback(async () => {
        if (!patientId) return;

        const allPanels:PatientLabPanel[] = await service.GetPatientLabPanelsById(patientId);
        const notNullPanels = allPanels.filter((panel:PatientLabPanel) => panel.panelName !== null);
        const sortedPanels = sortByString<PatientLabPanel>(notNullPanels, 'issuedDateTime', 'desc');
        const panels:PatientLabPanel[] = sortedPanels.filter((panel:PatientLabPanel) => {
            if(canViewHIE) {
                return panel.dataSource !== DATASOURCE_HEALTH_GORILLA
            } else {
                return !(panel.dataSource === DATASOURCE_HEALTH_GORILLA || panel.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA)
            }
        })
        const panelsHIE = sortedPanels.filter((panel:PatientLabPanel) => panel.dataSource === DATASOURCE_HEALTH_GORILLA || panel.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA);
        setPanels(panels);
        setPanelsHIE(panelsHIE);

        // select the first panel
        if(panels.length) setSelectedPanel(panels[0]);
    },[service, patientId, canViewHIE])

    useEffect(() => {
        getResultData();
    }, [getResultData])

    useEffect(() => {
        const fetchPanelLabs = async () => {

            const filter:PatientLabByPanelRequest = {
                panelName: selectedPanel!.panelName
            }
            const specificPanelLabs:PatientLabResult[] = await service.GetPatientLabResultsByPanelAndId(filter, patientId!);

            const labResultsItems = specificPanelLabs.filter((result:PatientLabResult) => {
                if(canViewHIE) {
                    return result.dataSource !== DATASOURCE_HEALTH_GORILLA
                } else {
                    // don't display Aarista-HealthGorilla Labs data if the user does not have the VIEW_HIE permission
                    return !(result.dataSource === DATASOURCE_HEALTH_GORILLA || result.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA)
                }
            });
            const {patientLabTypes, patientLabTable} = buildLabsTypesAndTable(labResultsItems);

            setComponentState({
                labTypes: patientLabTypes,
                labTable: patientLabTable,
            });
        }
        if(selectedPanel && patientId) fetchPanelLabs()
    },[selectedPanel, patientId, service, dispatch, canViewHIE])

    useEffect(() => {
        const updateChartHeight = () => {
            const labsChart = document.querySelector('.labs-chart') as HTMLElement;
            const labtable = document.querySelector('.labs-chart .progress-notes-list-group') as HTMLElement;
            if (labsChart && labtable) {
                labsChart.style.height = 'fit-content'
                const contentHeight = labtable.scrollHeight + 96
                const rowNumber = Math.ceil(contentHeight / 235)
                const tableHeight = (rowNumber * 235) + (rowNumber - 1) * 16
                labsChart.style.height = `${tableHeight}px`
                labsChart.style.gridRow = `span ${rowNumber}`
            }
        };
        if (selectedPanel && componentState) {
            updateChartHeight();
        }
    }, [componentState?.labTable]);

    const onToggleOutSourceDataOpened = () => setOutSourceDataOpened(outSourceDataOpened => !outSourceDataOpened);

    return ( 
        <div id="patient-chart-labs-table" className="chartTable">
            <LabTableHeader
                panels={panels}
                selectedPanel={selectedPanel}
                setSelectedPanel={setSelectedPanel}
                toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                healthGorillaId={healthGorillaId}
                isAILabsSupported={isAILabsSupported}
            />
            <Grid item xl={12} md={12} xs={12}>
                <ColumnWrapper width={"100%"} color="#107DAC">
                    <div className="column-wrapper-label">
                        {selectedPanel?.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA ? (
                            <OverflowToolTip
                                title={`${t('healthgorilla.tooltips.informationexchange')}`}
                                placement="right"
                                arrow
                            >
                                <span className="table-background-light">{selectedPanel?.panelName}&nbsp;&nbsp;</span>
                            </OverflowToolTip>
                        ) : (
                            <span className="table-background-light">{selectedPanel?.panelName}&nbsp;&nbsp;</span>
                        )}
                    </div>
                </ColumnWrapper>
            </Grid>
            {Boolean(selectedPanel && componentState?.labTable[selectedPanel.panelName]) && (
                <LabTableRows
                    labTable={componentState?.labTable}
                    selectedPanel={selectedPanel!}
                    currentPage={currentPage}
                    totalPage={totalPage}
                    setCurrentPage={setCurrentPage}
                />
            )}
            {(healthGorillaId && outSourceDataOpened && patientId) && (
                <InformationExchangeTableFrame
                    direction="top-left"
                    toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                >
                    <LabOutSourceTable
                        patientId={patientId}
                        items={panels}
                        itemsIE={panelsHIE}
                        title="Labs"
                        fetchData={getResultData}
                        buttonDirection="right"
                    />
                </InformationExchangeTableFrame>
            )}
        </div>
    );
}