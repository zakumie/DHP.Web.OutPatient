import { CCol, CDatePicker, CFormInput, CRow, CSmartPagination, CSpinner } from "@coreui/react-pro"
import { RedirectToPatient } from "helpers/MenuHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import { SorterIcon, useFilterData, useSortData } from "modules/data/data";
import moment from "moment";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import { User } from "services/AdministrationService";
import { ReadmittedPatient } from "services/OperationService";
import { MUIMultiSelect } from "./utils";
import { SelectOption } from "components/form/SelectControl";
import collapsible from "assets/images/dashboards/collapsible.png"

interface DashboardPatientListProps {
    patients: ReadmittedPatient[]
    isLoading: boolean
    isCollapsed: boolean
    toggleIsCollapsed: () => void
}

export const DashboardPatientList = ({ patients, isLoading, isCollapsed, toggleIsCollapsed }: DashboardPatientListProps) => {

    const [dayOfWeekOptions, setDayOfWeekOptions] = useState<SelectOption[]>([])
    const [timeOfDayOptions, setTimeOfDayOptions] = useState<SelectOption[]>([])
    const [dayOfWeekSelectedOptions, setDayOfWeekSelectedOptions] = useState<string[]>([])
    const [timeOfDaySelectedOptions, setTimeOfDaySelectedOptions] = useState<string[]>([])
    const [searchDate, setSearchDate] = useState<Date | null>(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [paginatedPatients, setPaginatedPatients] = useState([] as ReadmittedPatient[])
    const itemPerPage = 50;

    const { filterState, handleFilterStateChange } = useFilterData(["patientName", "transferByReason", "transferByProvider", "daysBeforeRehospitalization"])
    const { sortState, handleSortStateDirectionChange } = useSortData({
        "patientName": 0,
        "daysBeforeRehospitalization": 0,
        "transferByReason": 0,
        "transferByProvider": 0,
        "transferByDayOfWeek": 0,
        "transferByTimeOfDay": 0,
        "careType": 0,
        "dischargeDate": 0
    })

    const currentUser: User = useSelector((state: RootState) => state.auth.user);
    const globalInfo = useGlobalContext()

    const handlePageIndexChange = async (index: number) => {
        setCurrentPage(index);
        var currentPatients = [...sortedPatients];
        setPaginatedPatients(currentPatients.slice(itemPerPage * (index - 1), itemPerPage * index))
    }

    useEffect(() => {
        const newDayOfWeekOptionsSet = new Set<string>()
        const newTimeOfDayOptionsSet = new Set<string>()
        const newDayOfWeekOptions: SelectOption[] = []
        const newTimeOfDayOptions: SelectOption[] = []
        patients.forEach(patient => {
            if (!newDayOfWeekOptionsSet.has(patient.transferByDayOfWeek)) {
                newDayOfWeekOptionsSet.add(patient.transferByDayOfWeek)
                newDayOfWeekOptions.push({
                    value: patient.transferByDayOfWeek!,
                    label: patient.transferByDayOfWeek!
                })
            }
            if (!newTimeOfDayOptionsSet.has(patient.transferByTimeOfDay)) {
                newTimeOfDayOptionsSet.add(patient.transferByTimeOfDay)
                newTimeOfDayOptions.push({
                    value: patient.transferByTimeOfDay!,
                    label: patient.transferByTimeOfDay!
                })
            }
        })
        setDayOfWeekOptions(newDayOfWeekOptions)
        setTimeOfDayOptions(newTimeOfDayOptions)
        setDayOfWeekSelectedOptions(Array.from(newDayOfWeekOptionsSet))
        setTimeOfDaySelectedOptions(Array.from(newTimeOfDayOptionsSet))
    }, [patients])

    const handleMathFiltering = (expression: string, value: number) => {
        const regex = /^(<=|>=|<|=|>)/;
        const match = regex.exec(expression)
        if (match) {
            const matchingExpression = match[0]
            if (matchingExpression === "<=") {
                const numberToCheck = Number(expression.substring(2))
                if (isNaN(numberToCheck)) {
                    return false;
                }
                return value <= numberToCheck
            }
            if (matchingExpression === ">=") {
                const numberToCheck = Number(expression.substring(2))
                if (isNaN(numberToCheck)) {
                    return false;
                }
                return value >= numberToCheck
            }
            if (matchingExpression === "=") {
                const numberToCheck = Number(expression.substring(1))
                if (isNaN(numberToCheck)) {
                    return false;
                }
                return value === numberToCheck
            }
            if (matchingExpression === "<") {
                const numberToCheck = Number(expression.substring(1))
                if (isNaN(numberToCheck)) {
                    return false;
                }
                return value < numberToCheck
            }
            if (matchingExpression === ">") {
                const numberToCheck = Number(expression.substring(1))
                if (isNaN(numberToCheck)) {
                    return false;
                }
                return value > numberToCheck
            }
            return value.toString().includes(expression)
        } else {
            return value.toString().includes(expression)
        }
    }

    const sortedPatients = useMemo(() => {
        return [...patients].filter(p => p.patientName.toLowerCase().includes(filterState.patientName.toLowerCase()) &&
            p.transferByReason.toLowerCase().includes(filterState.transferByReason.toLowerCase()) &&
            p.transferByProvider.toLowerCase().includes(filterState.transferByProvider.toLowerCase()) &&
            handleMathFiltering(filterState.daysBeforeRehospitalization, p.daysBeforeRehospitalization) &&
            dayOfWeekSelectedOptions.includes(p.transferByDayOfWeek) &&
            timeOfDaySelectedOptions.includes(p.transferByTimeOfDay) &&
            (searchDate ? moment(searchDate).startOf("day").isSame(moment(p.dischargeDate).startOf("day")) : true)
        ).sort((a, b) => (
            a.patientName.localeCompare(b.patientName) * sortState.patientName ||
            (a.daysBeforeRehospitalization - b.daysBeforeRehospitalization) * sortState.daysBeforeRehospitalization ||
            a.transferByReason.localeCompare(b.transferByReason) * sortState.transferByReason ||
            a.transferByProvider.localeCompare(b.transferByProvider) * sortState.transferByProvider ||
            a.transferByDayOfWeek.localeCompare(b.transferByDayOfWeek) * sortState.transferByDayOfWeek ||
            a.transferByTimeOfDay.localeCompare(b.transferByTimeOfDay) * sortState.transferByTimeOfDay ||
            (new Date(a.dischargeDate).getTime() - new Date(b.dischargeDate).getTime()) * sortState.dischargeDate
        ))
    }, [patients, sortState, filterState, dayOfWeekSelectedOptions, timeOfDaySelectedOptions, searchDate])

    useEffect(() => {
        setPaginatedPatients(sortedPatients);
        if (sortedPatients.length > itemPerPage) {
            setTotalPages(Math.ceil(sortedPatients.length / itemPerPage));
        }
        handlePageIndexChange(1);
    }, [sortedPatients])

    return (
        <CRow className="mx-2 mt-2 mb-2 p-3 rth-patient-list-header">
            <CCol xs={12} className="p-0">
                <CRow className={!isCollapsed ? "pb-3" : ""}>
                    <CCol xs={12} className="d-flex align-items-center justify-content-between">
                        <span style={{ float: "left", fontSize: "14px", fontWeight: "bold" }}>RTH List</span>
                        <img src={collapsible} onClick={toggleIsCollapsed} style={{ transform: `rotate(${90 + Number(isCollapsed) * 180}deg)`, cursor: "pointer" }} />
                        <span style={{ float: "right" }}>Showing {isLoading ? 0 : sortedPatients.length} Rehospitalization(s)</span>
                    </CCol>
                </CRow>
            </CCol>
            {
                !isCollapsed &&
                <>
                    <div style={{ border: "1px solid #E1E6EF", borderRadius: "4px", padding: 0 }}>
                        <div style={{ backgroundColor: "#F1F3F9", borderTopLeftRadius: "4px", borderTopRightRadius: "4px", paddingTop: "12px", paddingBottom: "12px" }}>
                            <CRow className="text-center w-100">
                                <CCol xs={2} onClick={() => handleSortStateDirectionChange("patientName", true)}>
                                    <b>Patient Name</b>
                                    <SorterIcon sorter={sortState.patientName} />
                                </CCol>
                                <CCol xs={1} onClick={() => handleSortStateDirectionChange("careType", true)}>
                                    <b>Care Type</b>
                                    <SorterIcon sorter={sortState.careType} />
                                </CCol>
                                <CCol xs={1} onClick={() => handleSortStateDirectionChange("daysBeforeRehospitalization", true)}>
                                    <b>RTH Days</b>
                                    <SorterIcon sorter={sortState.daysBeforeRehospitalization} />
                                </CCol>
                                <CCol xs={2} onClick={() => handleSortStateDirectionChange("transferByReason", true)}>
                                    <b>RTH By Reason</b>
                                    <SorterIcon sorter={sortState.transferByReason} />
                                </CCol>
                                <CCol xs={2} onClick={() => handleSortStateDirectionChange("transferByProvider", true)}>
                                    <b>RTH By Provider</b>
                                    <SorterIcon sorter={sortState.transferByProvider} />
                                </CCol>
                                <CCol xs={1} onClick={() => handleSortStateDirectionChange("transferByDayOfWeek", true)}>
                                    <b>Day of Week</b>
                                    <SorterIcon sorter={sortState.transferByDayOfWeek} />
                                </CCol>
                                <CCol xs={1} onClick={() => handleSortStateDirectionChange("transferByTimeOfDay", true)}>
                                    <b>Time of Day</b>
                                    <SorterIcon sorter={sortState.transferByTimeOfDay} />
                                </CCol>
                                <CCol xs={2} onClick={() => handleSortStateDirectionChange("dischargeDate", true)}>
                                    <b>Discharge Date</b>
                                    <SorterIcon sorter={sortState.dischargeDate} />
                                </CCol>
                            </CRow>
                        </div>
                        <div className="py-2" style={{ borderBottom: "1px solid #E1E6EF" }}>
                            <CRow className="text-center w-100">
                                <CCol xs={2} style={{ display: "flex", justifyContent: "center" }}>
                                    <CFormInput
                                        className="w-75"
                                        style={{ margin: "4px 0" }}
                                        onChange={e => handleFilterStateChange("patientName", e.target.value)}
                                        disabled={isLoading}
                                    />
                                </CCol>
                                <CCol xs={{ span: 1, offset: 1 }} className="d-flex justify-content-center">
                                    <CFormInput
                                        className="w-75"
                                        style={{ margin: "4px 0" }}
                                        onChange={e => handleFilterStateChange("daysBeforeRehospitalization", e.target.value)}
                                        disabled={isLoading}
                                    />
                                </CCol>
                                <CCol xs={{ span: 2 }} style={{ display: "flex", justifyContent: "center" }}>
                                    <CFormInput
                                        className="w-75"
                                        style={{ margin: "4px 0" }}
                                        onChange={e => handleFilterStateChange("transferByReason", e.target.value)}
                                        disabled={isLoading}
                                    />
                                </CCol>
                                <CCol xs={2} style={{ display: "flex", justifyContent: "center" }}>
                                    <CFormInput
                                        className="w-75"
                                        style={{ margin: "4px 0" }}
                                        onChange={e => handleFilterStateChange("transferByProvider", e.target.value)}
                                        disabled={isLoading}
                                    />
                                </CCol>
                                <CCol xs={1} style={{ display: "flex", justifyContent: "center" }}>
                                    <MUIMultiSelect
                                        options={dayOfWeekOptions}
                                        selectedOptions={dayOfWeekSelectedOptions}
                                        setSelectedOptions={setDayOfWeekSelectedOptions}
                                        disabled={isLoading}
                                        fullWidth
                                        height="25px"
                                        selectMarginTop="8px"
                                    />
                                </CCol>
                                <CCol xs={1} style={{ display: "flex", justifyContent: "center" }}>
                                    <MUIMultiSelect
                                        options={timeOfDayOptions}
                                        selectedOptions={timeOfDaySelectedOptions}
                                        setSelectedOptions={setTimeOfDaySelectedOptions}
                                        disabled={isLoading}
                                        fullWidth
                                        height="25px"
                                        selectMarginTop="8px"
                                    />
                                </CCol>
                                <CCol xs={2} style={{ display: "flex", justifyContent: "center" }}>
                                    <CDatePicker className="w-75" style={{ margin: "4px 0" }} inputReadOnly disabled={isLoading} date={searchDate} onDateChange={(date) => setSearchDate(date)} />
                                </CCol>
                            </CRow>
                        </div>
                        <div className="" style={{ maxHeight: "275px", overflowY: "scroll", overflowX: "hidden" }}>
                            {
                                isLoading ? <CSpinner color="primary" variant="grow" size="sm" /> : paginatedPatients.map((patient, i, arr) => (
                                    <div className="py-2" style={{ borderBottom: i !== arr.length - 1 ? "1px solid #E1E6EF" : "" }}>
                                        <CRow className="text-center w-100">
                                            <CCol
                                                xs={2}
                                                onClick={() => RedirectToPatient(
                                                    patient.patientId,
                                                    {
                                                        key: patient.organizationId,
                                                        value: patient.organizationName
                                                    },
                                                    patient.firstName,
                                                    patient.lastName,
                                                    currentUser.claims,
                                                    globalInfo,
                                                    "chart",
                                                    "patient/Chart",
                                                    "PatientChart"
                                                )}
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center"
                                                }}
                                            >
                                                <b style={{ color: "#0000EE", cursor: "pointer", textDecoration: "underline" }}>{patient.lastName}, {patient.firstName}</b>
                                            </CCol>
                                            <CCol xs={1}>
                                                <b>{patient.careType}</b>
                                            </CCol>
                                            <CCol xs={1}>
                                                <b>{patient.daysBeforeRehospitalization}</b>
                                            </CCol>
                                            <CCol xs={2}>
                                                <b>{patient.transferByReason}</b>
                                            </CCol>
                                            <CCol xs={2}>
                                                <b>{patient.transferByProvider}</b>
                                            </CCol>
                                            <CCol xs={1}>
                                                <b>{patient.transferByDayOfWeek}</b>
                                            </CCol>
                                            <CCol xs={1}>
                                                <b>{patient.transferByTimeOfDay}</b>
                                            </CCol>
                                            <CCol xs={2}>
                                                <b>{moment(patient.dischargeDate).format("MM/DD/YYYY")}</b>
                                            </CCol>
                                        </CRow>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                    {sortedPatients.length > itemPerPage ?
                        <CSmartPagination
                            className="mt-1"
                            align='end'
                            activePage={currentPage}
                            pages={totalPages}
                            onActivePageChange={handlePageIndexChange}
                        /> : null}
                </>
            }
        </CRow>

    )

}