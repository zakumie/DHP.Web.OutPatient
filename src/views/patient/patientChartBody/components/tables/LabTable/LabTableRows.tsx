import { useEffect, useRef } from 'react';
import moment from "moment";
import { CRow, CCol, CListGroup, CSmartPagination } from "@coreui/react-pro";
import { PatientLabPanel } from "services/PatientLabResultService";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { DATE_FORMAT_PATIENT_CHART } from "constants/globalConstants";
import { PAGE_LIMIT }  from './LabTable';
import { LabTableData } from './LabTable.type';
import { DateToolTip } from './DateToolTip';

type TLabTableDataProps = {
    labTable?: Record<string, LabTableData>
    currentPage: number;
    totalPage: number;
    setCurrentPage: (page: number) => void;
    selectedPanel: PatientLabPanel
}

const LabTableRows = ({
    labTable,
    currentPage,
    totalPage,
    setCurrentPage,
    selectedPanel
}:TLabTableDataProps) => {
    const scrollElementRef = useRef<HTMLDivElement>(null);
    const getTestWidth = ():number => {
        if (currentPage < totalPage) {
            return 6;
        } else {
            if (!labTable) {
                return 12;
            } else {
                const dateWidth = getDateWidth()
                const dateCols = ( labTable[selectedPanel.panelName].columns.filter((_, index) => index >= PAGE_LIMIT * (currentPage - 1) && index < PAGE_LIMIT * currentPage).length ) * dateWidth;
                return 12 - Math.min(dateCols, 12);
            }
        }
    }

    const getDateWidth = ():number => {
        if (labTable) {
            const datesOnPage = labTable[selectedPanel.panelName].columns.filter((_, index) => index >= PAGE_LIMIT * (currentPage - 1) && index < PAGE_LIMIT * currentPage).length;
            if (datesOnPage === PAGE_LIMIT) {
                return 2;
            } else if (datesOnPage === PAGE_LIMIT - 1 ){
                return 3;
            }else{
                return 4;
            }
        }
        return 2
    }

    useEffect(() => {
        if(scrollElementRef.current) {
            const scrollElement = scrollElementRef.current;
            scrollElement.scrollTo(0, 0)
        }
    }, [currentPage, selectedPanel, scrollElementRef]);

    return (
        <>
        <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
            <CRow>
                <CCol className="pt-2 pb-2 pad-left-20 chart-table-header" 
                    sm={getTestWidth()}
                    md={getTestWidth()}
                    xl={getTestWidth()}
                >
                    Lab Test
                </CCol>
                {                        
                    (!labTable) ? (<></>) : (
                        labTable[selectedPanel.panelName].columns.filter((_, index) => index >= 3 * (currentPage - 1) && index < 3 * currentPage).map((column, index) => (
                        <OverflowToolTip key={index}
                            title={<DateToolTip tableData={labTable[selectedPanel.panelName]} column={column} />}
                            placement="bottom"
                            arrow
                        >
                            <CCol
                                className="pt-2 pb-2 chart-table-header"
                                md={getDateWidth()}
                                xl={getDateWidth()}
                                key={column}
                                style = {{ color: labTable[selectedPanel.panelName].flag[column] ? "red" : "black" }}
                            >
                                {moment.utc(column).format(DATE_FORMAT_PATIENT_CHART)}
                            </CCol>
                        </OverflowToolTip>
                    )))
                }
            </CRow>
            {labTable ? (
                <div ref={scrollElementRef} className='w-100' style={{ maxHeight: '463px'}}>
                    {labTable![selectedPanel.panelName].rows.map((row, i) => {
                        return (
                            <CRow key={`container-${i}`} className="table-data-row">
                                <CCol
                                    className={`pt-1 pb-1 pad-left-20 chart-table-body`}
                                    sm={getTestWidth()}
                                    md={getTestWidth()}
                                    xl={getTestWidth()}
                                    key={row}
                                >
                                    {row}
                                </CCol>
                                {
                                    labTable![selectedPanel.panelName].columns
                                        .filter((_, index) => index >= 3 * (currentPage - 1) && index < 3 * currentPage)
                                        .map((column, index) => (
                                        <CCol
                                            className={`pt-1 pb-1 chart-table-body`}
                                            md={getDateWidth()}
                                            xl={getDateWidth()}
                                            key={row + column}
                                        >
                                            <OverflowToolTip
                                                title={
                                                    <div style={{ width: "250px" }}>
                                                        <CRow>
                                                            <CCol sm={5} style={{ textAlign: "right" }}>
                                                                Unit:{" "}
                                                            </CCol>
                                                            <CCol sm={5} style={{ textAlign: "left" }}>
                                                                {labTable![selectedPanel.panelName]?.units_value[`${row}${column}`]}
                                                            </CCol>
                                                        </CRow>
                                                        <CRow>
                                                            <CCol sm={5} style={{ textAlign: "right" }}>
                                                                Ref. Range:{" "}
                                                            </CCol>
                                                            <CCol sm={5} style={{ textAlign: "left" }}>
                                                                {labTable![selectedPanel.panelName]?.range_value[`${row}${column}`]}
                                                            </CCol>
                                                        </CRow>
                                                        <CRow>
                                                            <CCol sm={5} style={{ textAlign: "right" }}>
                                                                Result Status:{" "}
                                                            </CCol>
                                                            <CCol sm={5} style={{ textAlign: "left" }}>
                                                                {labTable![selectedPanel.panelName]?.resultStatus[`${row}${column}`]}
                                                            </CCol>
                                                        </CRow>
                                                    </div>
                                                }
                                                placement="bottom-start"
                                                arrow
                                            >
                                                <div style={{ color: labTable![selectedPanel.panelName]?.abnormalFlag[`${row}${column}`] === 1 ? "red" : "black" }}>
                                                    {labTable![selectedPanel.panelName]?.values[`${row}${column}`]}
                                                </div>
                                            </OverflowToolTip>
                                        </CCol>
                                    ))
                                }             
                            </CRow>
                        )
                    })}
                </div>
            ) : (<></>)}
        </CListGroup>
         <CRow>
            <CSmartPagination
                className="test-pagination"
                align="end"
                activePage={currentPage}
                pages={totalPage}
                onActivePageChange={setCurrentPage}
                size="sm"
            />
        </CRow>
        </>
    )
}

export default LabTableRows;
