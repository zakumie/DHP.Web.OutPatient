import { memo, useState, useEffect } from 'react';
import { CFormSwitch } from "@coreui/react-pro";
import { BaseTableProps } from './Tables.type';
import { useCheckUserPermission } from "hooks/useCheckUserPermission"
import { LabTable } from "./LabTable/LabTable";
import AILabTable from "./AILabTable/AILabTable";

interface LAbsTableProps extends BaseTableProps {
    aiLabsEnabledByOrg?: boolean | null
}

const Labs = ({
    patientId,
    healthGorillaId,
    aiLabsEnabledByOrg
}: LAbsTableProps) => {
    const canFetchAILabs = useCheckUserPermission("FETCH_AI_PATIENT_LAB_RESULT");

    const [AILabsEnabled, setAILabsEnabled] = useState<boolean>(false);

    useEffect(() => {
        setAILabsEnabled(canFetchAILabs && Boolean(aiLabsEnabledByOrg));
    }, [canFetchAILabs, aiLabsEnabledByOrg]);

    const onToggleAILabsEnabled = (event: React.ChangeEvent<HTMLInputElement>) => {
        setAILabsEnabled(event.target.checked);
    }

    const isAILabsSupported = Boolean(aiLabsEnabledByOrg && canFetchAILabs);

    return (
        <>
            {isAILabsSupported && (
                <div className="position-absolute" style={{ left: 80, top: AILabsEnabled ? 20 : 19 }}>
                    <CFormSwitch 
                        onChange={onToggleAILabsEnabled} 
                        checked={AILabsEnabled}
                        label="Consolidated Labs"
                    />
                </div>
            )}
            {AILabsEnabled ? (
                <AILabTable
                    patientId={patientId}
                    healthGorillaId={healthGorillaId}
                />
            ) : (
                <LabTable
                    patientId={patientId}
                    healthGorillaId={healthGorillaId}
                    isAILabsSupported={isAILabsSupported}
                />
            )}
        </>
    )
}

export default memo(Labs)
