import { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";

import PatientProblemService from "services/PatientProblemService";
import { PatientProblem } from "services/PatientProblemService";

import { BaseTableProps } from "../Tables.type";
import { InformationExchangeTableFrame } from "../InformationExchangeTable/InformationExchangeTableFrame";
import ProblemListTableHeader from './ProblemListTableHeader'
import ProblemListOutSourceTableData from './ProblemListOutSourceTableData'
import ProblemListTableData from "./ProblemListTableData";

import { DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";

interface ProblemListTableProps extends BaseTableProps {
    dataLookupEnabledByOrg?: boolean | null
}

export const ProblemListTable = ({ patientId, healthGorillaId, orgId, dataLookupEnabledByOrg}: ProblemListTableProps) => {
    const dispatch = useDispatch();

    const [items, setItems] = useState<PatientProblem[]>([]);
    const [itemsIE, setItemsIE] = useState<PatientProblem[]>([]);
    const [resolved, setResolved] = useState(false);
    const [outSourceDataOpened, setOutSourceDataOpened] = useState(false);

    const fetchData = useCallback(async ():Promise<void> => {
        if (patientId) {
            const service = new PatientProblemService();
            const data:PatientProblem[] = await service.GetPatientProblemsById(patientId, false);
            if(data) {
                data.sort((a, b) => a.onsetDate! < b.onsetDate! ? 1 : -1);
                const items = data.filter((problem:PatientProblem) =>  problem.dataSource !== DATASOURCE_HEALTH_GORILLA);
                const itemsHIE = data.filter((problem:PatientProblem) => problem.dataSource === DATASOURCE_HEALTH_GORILLA || problem.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA)
                setItems(items);
                setItemsIE(itemsHIE);
            }
        }
    },[patientId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const onToggleOutSourceDataOpened = () => setOutSourceDataOpened(outSourceDataOpened => !outSourceDataOpened);

    return (
        <div className="chartTable">
            <ProblemListTableHeader
                count={items.filter((item) => item.resolved === resolved).length}
                resolved={resolved}
                setResolved={setResolved}
                toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                healthGorillaId={healthGorillaId}
                patientId={patientId ?? ''}
                orgId={orgId ?? ''}
                fetchData={fetchData}
                items={items}
                dataLookupEnabledByOrg={dataLookupEnabledByOrg}
            />
            <ProblemListTableData
                items={items}
                resolved={resolved}
                fetchData={fetchData}
                orgId={orgId ?? ''}
                patientId={patientId ?? ''}
            />
            {(healthGorillaId && outSourceDataOpened) && (
                <InformationExchangeTableFrame
                    direction="top-right"
                    toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                >
                    <ProblemListOutSourceTableData
                        items={items}
                        itemsIE={itemsIE}
                        title="Problem List"
                        fetchData={fetchData}
                    />
                </InformationExchangeTableFrame>
            )}
        </div>
    );
};