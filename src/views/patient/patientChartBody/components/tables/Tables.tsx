import { useMemo, memo } from "react";
import { PatientTableProps } from "./Tables.type";
import { AllergyTable } from "./AllergyTable/AllergyTable";
import { MedicationTable } from "./MedicationTable/MedicationTable";
import { RadiologyTable } from "./RadiologyTable/RadiologyTable";
import { ProblemListTable } from "./ProblemListTable/ProblemListTable";
import EncounterNurseTable from "./EncounterNurseTable";
import { OrderTable } from "./OrdersTable";
import { DocumentsTable } from "./DocumentsTable";
import { ImmunizationsTable } from "./ImmunizationsTable";
import { useCheckUserPermission } from "hooks/useCheckUserPermission"
import DiscussionWidget from "./DiscussionTable/DiscussionWidget";
import { ProviderChatView } from "constants/enums";
import Labs from './Labs';

interface PatientTablesProps extends PatientTableProps {
    dataLookupEnabledByOrg?: boolean | null,
    aiLabsEnabledByOrg?: boolean | null
}

export const Tables = memo(({
    patientId,
    orgId,
    patient,
    admission,
    aiLabsEnabledByOrg,
    dataLookupEnabledByOrg
}: PatientTablesProps) => {
    const checkOrderVisible = useCheckUserPermission("VIEW_ORDER");
    const checkDocumentsVisible = useCheckUserPermission("VIEW_HIE_DOCUMENTS");

    const patientNameToReplace: string | null = useMemo(() => {
        if(admission?.orgName !== 'Demo Facility') return null;
        return patient.firstname && patient.lastname ? `${patient.firstname} ${patient.lastname}` : null;
    },[patient.firstname, patient.lastname, admission?.orgName]);

    return (
        <div className="row-container">
            <div className="chartTable-container chart-double">
                <EncounterNurseTable patientId={patientId} orgId={orgId} patient={patient} admission={admission}/>
            </div>
            <div className="chartTable-container chart-double">
                <ProblemListTable
                    patientId={patientId}
                    healthGorillaId={patient.healthGorillaId}
                    orgId={orgId}
                    dataLookupEnabledByOrg={dataLookupEnabledByOrg}
                />
            </div>
            <div className="chartTable-container chart-double">
                <MedicationTable
                    patientId={patientId}
                    healthGorillaId={patient.healthGorillaId}
                    orgId={orgId}
                />
            </div>
            <div className="chartTable-container chart-double">
                <Labs 
                    patientId={patientId}
                    healthGorillaId={patient.healthGorillaId}
                    aiLabsEnabledByOrg={aiLabsEnabledByOrg}
                />
            </div>
            {checkDocumentsVisible && (
                <div className="chartTable-container">
                    <DocumentsTable patientId={patientId} patientName={patientNameToReplace} />
                </div>
            )}
            <div className="chartTable-container">
                <AllergyTable
                    patientId={patientId}
                    healthGorillaId={patient.healthGorillaId}
                    orgId={orgId}
                />
            </div>
            <div className="chartTable-container">
                <ImmunizationsTable
                    patientId={patientId}
                    healthGorillaId={patient.healthGorillaId}
                    orgId={orgId}
                />
            </div>
            <div className="chartTable-container radiology-chart">
                <RadiologyTable
                    patientId={patientId}
                    healthGorillaId={patient.healthGorillaId}
                />
            </div>
            {checkOrderVisible && (
                <div className="chartTable-container">
                    <OrderTable patientId={patientId} />
                </div>
            )}
            <div className="chartTable-container discussion-chart">
                <DiscussionWidget patientId={patientId} facilityId={orgId} view={ProviderChatView.PATIENT_CHART}/>
            </div>
        </div>
    )
})