import { PatientVital, VitalRange } from "../../../../../services/PatientVitalsService"

export interface ChartProps {
    patientId: string | undefined,
    dateFormat: string | undefined,
    timeFormat: string | undefined,
    vitalRange: VitalRange[],
    isCollapsed?: boolean,
    patientVital?: PatientVital[]
}

export interface ChartModalProps {
    patientId: string | undefined,
    dateFormat: string | undefined,
    timeFormat: string | undefined,
    vitalRange: VitalRange[],
    visible: boolean,
    onClose: () => void,
    preloadedVitals: PatientVital[]
}

export interface BaseChartProps {
    values: number[],
    dates: string[],
    times: string[],
    highCritical?: number,
    lowCritical?: number,
    assessment?:string,
    label: string,
    height: string,
    color: string[],
    textSize: number,
    minValue?: number,
    maxValue?: number,
    displayX?: boolean,
    displayY?: boolean,
    startDate?: Date,
    endDate?: Date,
    width?: String,
}

export interface ChartHeaderProps {
    value: number,
    color: string,
    len: number,
    label: string,
    unit: string,
    date: string,
    time: string,
    diastolic?: number,
    diastolicColor?: string
}