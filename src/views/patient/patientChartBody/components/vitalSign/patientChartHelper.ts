import moment from "moment"
import { useEffect, useRef, useState } from "react"
import PatientVitalsService, { PatientVital, VitalRange, VitalSignType } from "../../../../../services/PatientVitalsService"

interface BasicPatientChartState {
    values: number[],
    date: string[],
    time: string[],
    unit: string
}

interface PatientChartModalState extends BasicPatientChartState {
    color: string[],
    assessment: string,
    highCritical: number,
    lowCritical: number
}

/**
 * This hook manages the state of a PatientChart popup. Intended for charts where no vital range information shall be displayed.
 * @param patientId The patient whose vitals are being displayed.
 * @param dateFormat How dates on the chart shall be formatted.
 * @param timeFormat How times on the chart shall be formatted.
 * @param startDate The start of the period to display the patient's vitals.
 * @param endDate The end of the period to display the patient's vitals.
 * @param preloadedVitals A list of vitals that can be pre-displayed without having to call the PatientVitals Service.
 * @param patientVitalType The type of vitals to display.
 * @returns A state object consisting of values that affect the display of a PatientChart popup.
 */
export const usePatientChartModal = (
    patientId: string | undefined,
    dateFormat: string | undefined,
    timeFormat: string | undefined,
    startDate: Date,
    endDate: Date,
    preloadedVitals: PatientVital[],
    patientVitalType: VitalSignType,
) => {

    const initialState: BasicPatientChartState = {
        values: [],
        date: [],
        time: [],
        unit: ""
    }

    const [componentState, setComponentState] = useState(initialState)
    const firstUpdate = useRef(false)

    const getPatientVitalData = async (preloadedVitals?: PatientVital[]) => {
        if (!patientId) {
            return;
        }

        const patientVitalService = new PatientVitalsService();
        let patientVitalData: PatientVital[]
        if (preloadedVitals) {
            patientVitalData = preloadedVitals
        } else {
            patientVitalData = await patientVitalService.GetPatientVitalsByType(patientId, startDate, endDate, patientVitalType);
        }
        if (patientVitalData && patientVitalData.length) {
            patientVitalData.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
            const lastElement = patientVitalData.slice(-1)[0]
            const values: number[] = []
            const dates: string[] = []
            const times: string[] = []
            patientVitalData.forEach((data) => {
                values.push(data.value)
                dates.push(moment.utc(data.recordedDate).local().format(dateFormat))
                times.push(moment.utc(data.recordedDate).local().format(timeFormat))
            })
            setComponentState({
                values: values,
                date: values.length === 1 ? [...dates, moment().format(dateFormat)] : dates,
                time: values.length === 1 ? [...times, moment().format(timeFormat)] : times,
                unit: lastElement.unit
            });
        } else {
            setComponentState({
                values: [],
                date: [moment().format(dateFormat), moment().format(dateFormat)],
                time: [moment().format(timeFormat), moment().format(timeFormat)],
                unit: ""
            });
        }
    }

    useEffect(() => {
        if (preloadedVitals) {
            if (firstUpdate.current) {
                getPatientVitalData()
            } else {
                firstUpdate.current = true
                getPatientVitalData(preloadedVitals);
            }
        }
    }, [patientId, dateFormat, timeFormat, startDate, endDate, preloadedVitals])

    return [componentState]

}

/**
 * This hook manages the state of a PatientChart popup. Intended for charts where no vital range information shall be displayed.
 * @param patientId The patient whose vitals are being displayed.
 * @param dateFormat How dates on the chart shall be formatted.
 * @param timeFormat How times on the chart shall be formatted.
 * @param vitalRange The vital ranges existing in the Aarista system.
 * @param startDate The start of the period to display the patient's vitals.
 * @param endDate The end of the period to display the patient's vitals.
 * @param preloadedVitals A list of vitals that can be pre-displayed without having to call the PatientVitals Service.
 * @param patientVitalType The type of vitals to display.
 * @param vitalRangeType The type of vital range that needs to be filtered for.
 * @returns A state object consisting of values that affect the display of a PatientChart popup.
 */
export const usePatientChartModalWithVitals = (
    patientId: string | undefined,
    dateFormat: string | undefined,
    timeFormat: string | undefined,
    vitalRange: VitalRange[],
    startDate: Date,
    endDate: Date,
    preloadedVitals: PatientVital[],
    patientVitalType: VitalSignType,
    vitalRangeType: number
) => {

    const initialState: PatientChartModalState = {
        values: [],
        date: [],
        time: [],
        color: [],
        assessment: "",
        unit: "",
        highCritical: 0,
        lowCritical: 0
    }

    const [componentState, setComponentState] = useState(initialState)
    const firstUpdate = useRef(false)

    const getPatientVitalData = async (preloadedVitals?: PatientVital[]) => {
        if (!patientId) {
            return;
        }

        const patientVitalService = new PatientVitalsService();
        let patientVitalData: PatientVital[]
        if (preloadedVitals) {
            patientVitalData = preloadedVitals
        } else {
            patientVitalData = await patientVitalService.GetPatientVitalsByType(patientId, startDate, endDate, patientVitalType);
        }
        const filteredVitalRange = vitalRange.filter((element) => element.typeRefId === vitalRangeType);
        filteredVitalRange.sort((a, b) => a.lowValue < b.lowValue ? -1 : 1)
        const highCritical = filteredVitalRange.slice(-1)[0].lowValue
        const lowCritical = filteredVitalRange[0].highValue
        if (patientVitalData && patientVitalData.length) {
            patientVitalData.sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime());
            const lastElement = patientVitalData.slice(-1)[0]
            const assessment = filteredVitalRange.find((element) => (
                element.lowValue <= lastElement.value && 
                element.highValue > lastElement.value
            ))?.vitalLabel;
            const values: number[] = []
            const dates: string[] = []
            const times: string[] = []
            const color: string[] = []
            patientVitalData.forEach((data) => {
                values.push(data.value)
                dates.push(moment.utc(data.recordedDate).local().format(dateFormat))
                times.push(moment.utc(data.recordedDate).local().format(timeFormat))
                color.push(filteredVitalRange.find((element) => (
                    element.lowValue <= data.value! && element.highValue > data.value!
                ))?.color!)
            })
            setComponentState({
                values: values,
                date: values.length === 1 ? [...dates, moment().format(dateFormat)] : dates,
                time: values.length === 1 ? [...times, moment().format(timeFormat)] : times,
                color: color,
                assessment: assessment!,
                unit: lastElement.unit,
                highCritical: highCritical,
                lowCritical: lowCritical,
            });
        } else {
            setComponentState({
                values: [],
                date: [moment().format(dateFormat), moment().format(dateFormat)],
                time: [moment().format(timeFormat), moment().format(timeFormat)],
                color: [],
                assessment: "",
                unit: "",
                highCritical: highCritical,
                lowCritical: lowCritical,
            });
        }
    }

    useEffect(() => {
        if (vitalRange.length && preloadedVitals) {
            if (firstUpdate.current) {
                getPatientVitalData()
            } else {
                firstUpdate.current = true
                getPatientVitalData(preloadedVitals);
            }
        }
    }, [patientId, dateFormat, timeFormat, vitalRange, startDate, endDate, preloadedVitals])

    return [componentState]

}