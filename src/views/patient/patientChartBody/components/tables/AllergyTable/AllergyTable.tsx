import { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { t } from "i18next";

import PatientAllergyService from "services/PatientAllergyService";

import { BaseTableProps } from "../Tables.type";
import { InformationExchangeTableFrame } from "../InformationExchangeTable/InformationExchangeTableFrame";
import AllergyTableData from "./AllergyTableData";
import AllergyOutSourceTableData from "./AllergyOutSourceTableData";
import AllergyTableHeader from "./AllergyTableHeader";

import { DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import { Allergy } from "./allergies";

export const AllergyTable = ({ patientId, healthGorillaId, orgId }: BaseTableProps) => {

    const [items, setItems] = useState<Allergy[]>([]);
    const [itemsIE, setItemsIE] = useState<Allergy[]>([]);
    const [outSourceDataOpened, setOutSourceDataOpened] = useState(false);

    const fetchData = useCallback(async () => {
        if (patientId) {    
            

            const service = new PatientAllergyService();
            const data:Allergy[] = await service.GetPatientAllergiesById(patientId);
            if(data) {
                data.sort((a, b) => a.onsetDate < b.onsetDate ? 1 : -1);
                const items = data.filter((allergy:Allergy) => allergy.dataSource !== DATASOURCE_HEALTH_GORILLA)
                const itemsHIE = data.filter((allergy:Allergy) => allergy.dataSource === DATASOURCE_HEALTH_GORILLA || allergy.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA);
                setItems(items);
                setItemsIE(itemsHIE);
            }                

            
        }
    },[patientId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const onToggleOutSourceDataOpened = () => setOutSourceDataOpened(outSourceDataOpened => !outSourceDataOpened)

    return (
        <div className="chartTable">
            <AllergyTableHeader
                count={items ? items.length : t('global.grids.loading').toString()}
                toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                healthGorillaId={healthGorillaId}
                patientId={patientId ?? ''}
                orgId={orgId}
                fetchData={fetchData}
                items={items}
            />            
            <AllergyTableData items={items}/>
            {(healthGorillaId && outSourceDataOpened) && (
                <InformationExchangeTableFrame
                    direction="bottom-right"
                    toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                >
                    <AllergyOutSourceTableData
                        items={items}
                        itemsIE={itemsIE}
                        title="Allergies"
                        fetchData={fetchData}
                        buttonDirection="right"
                    />
                </InformationExchangeTableFrame>
            )}
        </div>
    );
};
