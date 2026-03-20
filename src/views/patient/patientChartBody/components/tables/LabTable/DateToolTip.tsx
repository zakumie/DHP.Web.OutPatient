import { CRow, CCol } from "@coreui/react-pro";
import moment from "moment";

import { LabTableData } from "./LabTable.type";

interface DateToolTipProps {
    tableData: LabTableData;
    column: string;
}

export const DateToolTip = ({tableData, column}: DateToolTipProps) => {
    return (
        <div>
            <CRow>
                <CCol sm={4} style={{textAlign: "right"}}>
                    Report Name:
                </CCol>
                <CCol sm={8} style={{textAlign: "left"}}>
                    {tableData.report_name[column]}
                </CCol>
            </CRow>
            <CRow>
                <CCol sm={4} style={{textAlign: "right"}}>
                    Reporting Laboratory
                </CCol>
                <CCol sm={8} style={{textAlign: "left"}}>
                    {tableData.reporting_laboratory[column]}
                </CCol>
            </CRow>
            <CRow>
                <CCol sm={4} style={{textAlign: "right"}}>
                    Performing Laboratory:
                </CCol>
                <CCol sm={8} style={{textAlign: "left"}}>
                    {tableData.performing_laboratory[column]}
                </CCol>
            </CRow>
            <CRow>
                <CCol sm={4} style={{textAlign: "right"}}>
                    Report Status:
                </CCol>
                <CCol sm={8} style={{textAlign: "left"}}>
                    {tableData.report_status[column]}
                </CCol>
            </CRow>
            <CRow>
                <CCol sm={4} style={{textAlign: "right"}}>
                    Category:
                </CCol>
                <CCol sm={8} style={{textAlign: "left"}}>
                    {tableData.category[column]}
                </CCol>
            </CRow>
            <CRow>
                <CCol sm={4} style={{textAlign: "right"}}>
                    Effective Date:
                </CCol>
                <CCol sm={8} style={{textAlign: "left"}}>
                    {moment.utc(tableData.effective_date[column]).local().format("YYYY-MM-DDTHH:mm:ss")}
                </CCol>
            </CRow>
            <CRow>
                <CCol sm={4} style={{textAlign: "right"}}>
                    Issued Date:
                </CCol>
                <CCol sm={8} style={{textAlign: "left"}}>
                    {moment.utc(tableData.issued_date[column]).local().format("YYYY-MM-DDTHH:mm:ss")}
                </CCol>
            </CRow>
            <CRow>
                <CCol sm={4} style={{textAlign: "right"}}>
                    Ordering Practitioner:
                </CCol>
                <CCol sm={8} style={{textAlign: "left"}}>
                    {tableData.ordering_protictioner[column]}
                </CCol>
            </CRow>
            </div>
    )
}