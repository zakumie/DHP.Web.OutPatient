import { useState, useEffect, useCallback, useMemo } from "react";
import { useDispatch } from "react-redux";

import PatientMedicationService from "services/PatientMedicationService";
import ReferenceService from "services/ReferenceService";
import DrFirstService, { DownloadDataRequest, PrescriptionInterface } from "services/DrFirstService";

import { BaseTableProps } from "../Tables.type";
import MedicationTableHeader from "./MedicationTableHeader";
import { MedicationTableData } from "./MedicationTableData";
import { MedicationOutSourceTableData } from "./MedicationOutSourceTableData";
import { InformationExchangeTableFrame } from "../InformationExchangeTable/InformationExchangeTableFrame";
import configData from 'config.json';

import { MEDICATIONCLASS, DATASOURCE_HEALTH_GORILLA, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import { Medication } from "./medication";

export interface MedicationClassReferenceDataType {
    [key: number]: string
}

export enum MedicationsTables {
    Medications,
    Prescriptions
}

export const MedicationTable = ({ patientId, healthGorillaId, orgId }: BaseTableProps) => {
    const dispatch = useDispatch();

    const [medicationitems, setMedicationItems] = useState<Medication[]>([]);
    const [hgmedicationitems, setHGMedicationItems] = useState<Medication[]>([]);
    const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionInterface[]>([]);
    const [medicationClassReferenceData, setMedicationClassReferenceData] = useState<MedicationClassReferenceDataType>({});
    const [curType, setCurType] = useState<number>(1);
    const [selectedTable, setSelectedTable] = useState<MedicationsTables>(MedicationsTables.Medications);
    const [outSourceDataOpened, setOutSourceDataOpened] = useState(false);

    const fetchMedications = useCallback(async () => {
        if (patientId) {    
            const service = new PatientMedicationService();
            const medications = await service.GetPatientMedicationsById(patientId);
            if(medications) {
                const data = medications.map((element) => {
                    return {
                        ...element,
                        medicationClassRefId: element.medicationClassRefId ? element.medicationClassRefId : 2827
                    }
                });
                const referenceService = new ReferenceService();
                const classData = await referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.MEDICATIONCLASS);
                let references:{[key: number]: string} = {};
                classData.forEach((reference) =>{references[reference.id]=reference.value})
                setMedicationClassReferenceData(references);
                // sorting by default is by medicationClassRefId in order to group items by medication classes
                data.sort((item1, item2) => {
                    // sort by start date in same medication class
                    if (item1.medicationClassRefId === item2.medicationClassRefId) {
                        return item1.medicationName > item2.medicationName ? 1 : -1;
                    }
                    // get index of prior medication class
                    const item1PriorIndex = MEDICATIONCLASS.indexOf(references[item1.medicationClassRefId].toLowerCase());
                    const item2PriorIndex = MEDICATIONCLASS.indexOf(references[item2.medicationClassRefId].toLowerCase());
                    
                    // sort by index of prior medication calss if both mediciens exist in the prior medication class
                    if (item1PriorIndex >= 0 && item2PriorIndex >= 0) {
                        return item1PriorIndex > item2PriorIndex ? 1 : -1;
                    }
                    // sort by classRefId if both medications are note exist in the prior medication
                    else if (item1PriorIndex < 0 && item2PriorIndex < 0) {
                        return item1.medicationClassRefId > item2.medicationClassRefId ? 1 : -1;
                    }
                    // prior medication class has high priority than normal medication class
                    else {
                        return item1PriorIndex < 0 ? 1 : -1;
                    }
                });
                const items = data.filter((medication:Medication) => medication.dataSource !== DATASOURCE_HEALTH_GORILLA);
                const itemsHIE = data.filter((medication:Medication) => medication.dataSource === DATASOURCE_HEALTH_GORILLA || medication.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA);
                setMedicationItems(items);
                setHGMedicationItems(itemsHIE);
            }
        }            
    },[patientId]);

    useEffect(() => {
        // const fetchPrescriptions = async () => {
        //     const drFirstService = new DrFirstService();
        //     const filter: DownloadDataRequest = {
        //         patientId: patientId,
        //         command: "update_prescription",
        //         status: "all"
        //     } 
        //     const prescriptions = await drFirstService.DownloadPrescriptionsData(filter);
        //     if(prescriptions) setPrescriptionItems(prescriptions);
        // }
        fetchMedications();
        // fetchPrescriptions();
    }, [fetchMedications]);

    const filteredItems:Medication[] = useMemo(() => {
        return medicationitems.filter((element) => element.type === curType);
    },[curType, medicationitems])

    const onChangeTable = (table:MedicationsTables) => {
        setSelectedTable(table)
    }

    const onToggleOutSourceDataOpened = () => setOutSourceDataOpened(outSourceDataOpened => !outSourceDataOpened)

    return (
        <div className="chartTable">
            <MedicationTableHeader
                medicationCount={filteredItems.length}
                prescriptionCount={prescriptionItems.length}
                curType={curType}
                patientId={patientId ?? ''}
                orgId={orgId ?? ''}
                fetchData={fetchMedications}
                selectedTable={selectedTable}
                onChangeTable={onChangeTable}
                setCurType={setCurType}
                healthGorillaId={healthGorillaId}
                toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                items={filteredItems}
            />
            {/* {selectedTable === MedicationsTables.Medications ? ( */}
                <MedicationTableData
                    items={filteredItems}
                    curType={curType}
                    medicationClassReferenceData={medicationClassReferenceData}
                    fetchData={fetchMedications}
                />
            {/* ) : (
                <PrescriptionsTable prescriptionItems={prescriptionItems as PrescriptionInterface[]} />
            )} */}
            {(healthGorillaId && outSourceDataOpened) && (
                <InformationExchangeTableFrame
                    direction="top-left"
                    toggleOutSourceDataOpened={onToggleOutSourceDataOpened}
                >
                    <MedicationOutSourceTableData
                        items={medicationitems}
                        itemsIE={hgmedicationitems}
                        title="Medications"
                        fetchData={fetchMedications}
                        buttonDirection="right"
                        medicationClassReferenceData={medicationClassReferenceData}
                    />
                </InformationExchangeTableFrame>
            )}
        </div>
    );
};
