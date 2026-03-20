import { useState, useEffect, useRef, useCallback } from "react";
import { useDispatch } from "react-redux";
import { t } from "i18next";

import PatientRadiologyService from "services/RadiologyService";

import { BaseTableProps } from "../Tables.type";
import { InformationExchangeTableFrame } from "../InformationExchangeTable/InformationExchangeTableFrame";
import RadiologyTableHeader from "./RadiologyTableHeader";
import RadiologyTableData from "./RadiologyTableData";
import RadiologyOutSourceTableData from "./RadiologyOutSourceTableData";

import { HasUserPermission } from "helpers/GlobalHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import configData from 'config.json';
import { DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import { Radiology } from "./radiology";

export const RadiologyTable = ({ patientId, healthGorillaId }: BaseTableProps) => {
    const globalContext = useGlobalContext();
    const dispatch = useDispatch();

    const divRef = useRef<HTMLDivElement>(null);
    const [items, setItems] = useState<Radiology[]>([]);
    const [itemsIE, setItemsIE] = useState<Radiology[]>([]);
    const [outSourceDataOpened, setOutSourceDataOpened] = useState(false);
    const [toolTipWidth, setToolTipWidth] = useState<number>(0)

    const fetchData = useCallback(async () => {
        if (patientId) {
            const service = new PatientRadiologyService();
            const data:Radiology[] = await service.GetPatientRadiologyByPatient(patientId);
            if(data) {
                const canViewHIE = HasUserPermission(configData.PERMISSIONS.VIEW_HIE, globalContext?.Permissions);
                data.sort((a, b) => a.effectiveDateTime < b.effectiveDateTime ? 1 : -1)
                const items = data.filter((radiology:Radiology) => {
                    if(canViewHIE) {
                        return radiology.dataSource !== DATASOURCE_HEALTH_GORILLA
                    } else {
                        // don't display Aarista-HealthGorilla Radiology data if the user does not have the VIEW_HIE permission
                        return !(radiology.dataSource === DATASOURCE_HEALTH_GORILLA || radiology.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA)
                    }
                });
                const itemsHIE = data.filter((radiology:Radiology) => radiology.dataSource === DATASOURCE_HEALTH_GORILLA || radiology.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA);
                setItems(items);
                setItemsIE(itemsHIE);
            }
        }
    },[patientId, globalContext?.Permissions]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        if (divRef.current) {
            setToolTipWidth(divRef.current.clientWidth);
        }
    }, []);

    const onToggleOutSourceDataOpened = () => setOutSourceDataOpened(outSourceDataOpened => !outSourceDataOpened)

    useEffect(() => {
        const updateChartHeight = () => {
            const labsChart = document.querySelector('.radiology-chart') as HTMLElement;
            const labtable = document.querySelector('.radiology-chart .progress-notes-list-group') as HTMLElement;
            
            if (labsChart && labtable) {
                labsChart.style.height = 'fit-content'
                const contentHeight = labtable.scrollHeight + 60
                const rowNumber = Math.ceil(contentHeight / 235)
                const tableHeight = (rowNumber * 235) + (rowNumber - 1) * 16
                labsChart.style.height = `${tableHeight}px`
                labsChart.style.gridRow = `span ${rowNumber}`
            }
        };
        updateChartHeight();
    }, [items]);

    return (
        <div id="patient-chart-radiology-table" className="chartTable">
            <RadiologyTableHeader
                count={items ? items.length : t('global.grids.loading').toString()}
                toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                healthGorillaId={healthGorillaId}
            />
            <RadiologyTableData
                items={items}
                toolTipWidth={toolTipWidth}
            />
            {(healthGorillaId && outSourceDataOpened) && (
                <InformationExchangeTableFrame
                    direction="bottom-left"
                    toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                >
                    <RadiologyOutSourceTableData
                        items={items}
                        itemsIE={itemsIE}
                        title="Radiology"
                        fetchData={fetchData}
                        buttonDirection="right"
                    />
                </InformationExchangeTableFrame>
            )}
        </div>
    );
};
