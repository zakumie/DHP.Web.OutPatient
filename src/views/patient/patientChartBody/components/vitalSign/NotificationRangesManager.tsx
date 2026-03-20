import { useState } from "react";
import { NotificationRangesModal } from "./NotificationRangesModal";
import { ChartProps } from "./VitalSignChart.type";
import { VitalRange } from "../../../../../services/PatientVitalsService";
import { t } from "i18next";

export interface NotificationRangesManagerProps extends ChartProps {
    setVitalRanges:  React.Dispatch<React.SetStateAction<VitalRange[]>>
}

export const NotificationRangesManager = ({ patientId, vitalRange, dateFormat, timeFormat, setVitalRanges }: NotificationRangesManagerProps) => {
    const [visible, setVisible] = useState(false);
    return (<>
        <button onClick={() => setVisible(true)}
            className={`margin-left-n1 button-group-item button-group-unselect`}
        >
            {t('patient.notificationranges.title')}
        </button>
        <NotificationRangesModal visible={visible} onClose={() => {setVisible(false)}} {...{ patientId, vitalRange, dateFormat, timeFormat,setVitalRanges }}/>
    </>)
}