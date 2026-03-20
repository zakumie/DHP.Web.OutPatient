import { useState, useEffect, useCallback } from "react";
import { t } from "i18next";

import PatientImmunizationService from "services/PatientImmunizationService";

import { BaseTableProps } from "../Tables.type";
import { InformationExchangeTableFrame } from "../InformationExchangeTable/InformationExchangeTableFrame";
import ImmunizationsTableData from "./ImmunizationsTableData";
import ImmunizationsOutSourceTableData from "./ImmunizationsOutSourceTableData";
import ImmunizationsTableHeader from "./ImmunizationsTableHeader";

import { DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import { useGlobalContext } from "hooks/useCustomContexts";
import { HasUserPermission } from "helpers/GlobalHelper";
import configData from 'config.json';
import { Immunization } from "./immunization";

export const ImmunizationsTable = ({ patientId, healthGorillaId, orgId }: BaseTableProps) => {
    const globalContext = useGlobalContext();
    const [items, setItems] = useState<Immunization[]>([]);
    const [itemsIE, setItemsIE] = useState<Immunization[]>([]);
    const [outSourceDataOpened, setOutSourceDataOpened] = useState(false);
    const checkDocumentsVisible = HasUserPermission(configData.PERMISSIONS.VIEW_HIE_DOCUMENTS, globalContext?.Permissions);

    const fetchData = useCallback(async () => {
        if (patientId) {               
            const immunizationService = new PatientImmunizationService();
            const data:Immunization[] = await immunizationService.GetPatientImmunizationsById(patientId);
            if(data) {
                data.sort((a, b) => a.administrationDateTime < b.administrationDateTime ? 1 : -1);
                setItems(data.filter((immunization:Immunization) => immunization.dataSource !== DATASOURCE_HEALTH_GORILLA));
                setItemsIE(data.filter((immunization:Immunization) => immunization.dataSource === DATASOURCE_HEALTH_GORILLA || immunization.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA));
            }   
        }
    },[patientId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const onToggleOutSourceDataOpened = () => setOutSourceDataOpened(outSourceDataOpened => !outSourceDataOpened)

    return (
        <div className="chartTable">
            <ImmunizationsTableHeader
                count={items ? items.length : t('global.grids.loading').toString()}
                toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                healthGorillaId={healthGorillaId}
                patientId={patientId ?? ''}
                orgId={orgId ?? ''}
                fetchData={fetchData}
                items={items}
            />            
            <ImmunizationsTableData items={items}/>
            {(healthGorillaId && outSourceDataOpened) && (
                <InformationExchangeTableFrame
                    direction={checkDocumentsVisible ? "bottom-left": "bottom-right"}
                    toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                >
                    <ImmunizationsOutSourceTableData
                        items={items}
                        itemsIE={itemsIE}
                        title="Immunizations"
                        fetchData={fetchData}
                    />
                </InformationExchangeTableFrame>
            )}
        </div>
    );
};
