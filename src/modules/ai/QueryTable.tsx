import { CCol, CContainer, CTooltip } from "@coreui/react-pro";
import { isValidDateFormat } from "helpers/GlobalHelper";
import { RedirectToPatient } from "helpers/MenuHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import { initializeSortStateObject, SorterIcon, useSortData } from "modules/data/data";
import moment from "moment";
import { useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import { KeyValuePair, User } from "services/AdministrationService";
import { QueryTableProps } from "services/IntelligentQueryService";

const dobRelatedColumns = ["DOB", "DateOfBirth"]
const requiredPatientClickableColumns = ["PersonId", "OrgId", "FirstName", "LastName", "OrgName"]

export function QueryTable<T extends object>({columns, data, expandedQuery, patientClickable}: QueryTableProps<T>) {

    const isPatientClickable = useMemo(() => patientClickable && requiredPatientClickableColumns.every(c => (columns as string[]).includes(c)), [columns, patientClickable])
    
    const user: User = useSelector((state: RootState) => state.auth.user)
    const globalContext = useGlobalContext()
    const containerRef = useRef(null);

    const formattedColumns = useMemo(() => {
        let newColumns = columns as string[];
        if (isPatientClickable) {
            newColumns = [
                "PatientName",
                ...newColumns
            ]
        }
        return newColumns
    }, [columns, isPatientClickable])

    const filteredColumns = useMemo(() => (
        (formattedColumns as string[]).filter(c =>  c.slice(-2).toLowerCase() !== "id" && c.toLowerCase() !== "middlename" && (isPatientClickable ? c.toLowerCase() !== "firstname" && c.toLowerCase() !== "lastname" : true))
    ), [formattedColumns, isPatientClickable])
    
    const initialColumns = useMemo(() => (
        initializeSortStateObject(filteredColumns as string[])
    ), [filteredColumns])
    
    const { sortState, handleSortStateDirectionChange } = useSortData(initialColumns)

    const formattedData = useMemo(() => {
        const newData = []
        for (const el of data) {
            if (isPatientClickable) {
                newData.push({
                    PatientName: (el as Record<string, any>)["LastName"] + ", " + (el as Record<string, any>)["FirstName"],
                    ...el
                })
            } else {
                newData.push(el)
            }
        }
        return newData;
    }, [data, isPatientClickable])

    const sortedData = useMemo(() => {
        return [...formattedData].sort((a, b) => (
            Object.keys(sortState).reduce((result, col) => {
                let localResult = 0;
                const aValue = (a as any)[col];
                const bValue = (b as any)[col];
                if (aValue === null && bValue !== null) {
                    localResult = sortState[col] === 0 ? 0 : 999;
                } else if (bValue === null && aValue !== null) {
                    localResult = sortState[col] === 0 ? 0 : -999;
                } else if (typeof aValue === 'string' && typeof bValue === 'string') {
                    localResult = aValue.trim().localeCompare(bValue.trim()) * sortState[col];
                } else if (typeof aValue === 'number' && typeof bValue === 'number') {
                    localResult = (aValue - bValue) * sortState[col];
                }
                return localResult || result
            }, 0)
        ))
    }, [formattedData, sortState])

    const onClickPatientAction = (patientId: string, orgId: string, orgName: string, firstName: string, lastName: string) => {
        RedirectToPatient(
            patientId,
            {
                key: orgId,
                value: orgName 
            } as KeyValuePair,
            firstName,
            lastName,
            user.claims,
            globalContext,
            "chart",
            "patient/Chart",
            "PatientChart"
        );
    }

    return (
        <div className="mt-3 w-100" style={{ overflow: "hidden", maxHeight: "400px", border: "1px #8E8E93 solid", borderRadius: "10px" }}>
            <CContainer className="mw-100 mh-100" style={{ padding: "24px 32px", overflow: "scroll"}} ref={containerRef}>
                <div className="d-flex flex-row flex-nowrap align-items-center text-nowrap" style={{ columnGap: "10px", width: "fit-content" }}>
                    <span>Related Terms</span>
                    {
                        expandedQuery.map((term, i) => (
                            <div key={`${term}-${i}`} className="expanded-query-tag">
                                {term}
                            </div>
                        ))
                    }         
                </div>
                <div className="flex-nowrap d-flex mt-3" style={{ width: "fit-content" }}>
                    {
                        (filteredColumns as string[]).map((column, i, arr) => (
                            <CCol key={`${column}-${i}`} style={{ maxWidth: "200px" }}>
                                <div 
                                    style={{ backgroundColor: "#F1F3F9", paddingTop: "12px", paddingLeft: "8px", paddingRight: "8px", height: "44px", lineHeight: "20px", paddingBottom: "12px", fontWeight: "bold", borderTopLeftRadius: i === 0 ? 10 : 0, borderTopRightRadius: i === arr.length - 1 ? 10 : 0 }}
                                    className="d-flex"
                                    onClick={() => handleSortStateDirectionChange(column, true)}
                                >
                                    <CTooltip content={column}>
                                        <div style={{ marginRight: "8px", maxWidth: "160px", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{column}</div>
                                    </CTooltip>
                                    <SorterIcon sorter={sortState[column]}/>
                                </div>
                                {
                                    sortedData.map((el: any, j) => (
                                        <div className="flex-nowrap d-flex" style={{ width: "100%", borderBottom: "1px solid #E1E6EF" }} key={j}>
                                            {
                                                el[column as keyof T] !== null && `${el[column as keyof T]}`.length > 0 ?
                                                <CTooltip content={isValidDateFormat(`${el[column as keyof T]}`) ? moment.utc(`${el[column as keyof T]}`).format(dobRelatedColumns.includes(column) ? "MM-DD-YYYY" : "MM-DD-YYYY hh:mm A") : `${el[column as keyof T]}`}>
                                                    <div 
                                                        className={`query-table-cell${column === "PatientName" && isPatientClickable ? " clickable" : ""}`}
                                                        onClick={column === "PatientName" && isPatientClickable ? () => onClickPatientAction(el["PersonId"], el["OrgId"], el["OrgName"], el["FirstName"], el["LastName"]) : undefined}
                                                    >
                                                        {isValidDateFormat(`${el[column as keyof T]}`) ? moment.utc(`${el[column as keyof T]}`).format(dobRelatedColumns.includes(column) ? "MM-DD-YYYY" : "MM-DD-YYYY hh:mm A") : `${el[column as keyof T]}`}
                                                    </div>
                                                </CTooltip> :
                                                <div 
                                                    className={`query-table-cell${column === "PatientName" && isPatientClickable ? " clickable" : ""}`}
                                                    onClick={column === "PatientName" && isPatientClickable ? () => onClickPatientAction(el["PersonId"], el["OrgId"], el["OrgName"], el["FirstName"], el["LastName"]) : undefined}
                                                >
                                                    {el[column as keyof T] === null ? "" : `${el[column as keyof T]}`}
                                                </div>
                                            }
                                        </div>
                                    ))
                                }
                            </CCol>
                        ))
                    }
                </div>
            </CContainer>
        </div>
    )
}