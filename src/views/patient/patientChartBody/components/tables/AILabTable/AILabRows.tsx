import { useRef, useEffect, useMemo, useState, memo } from 'react';
import moment from 'moment';
import { CSmartPagination, CListGroup, CBadge } from "@coreui/react-pro";
import { Grid } from "@mui/material";
import { TPatientAILabResultDetail } from 'services/PatientLabResultService';
import { DATE_FORMAT_PATIENT_CHART } from "constants/globalConstants";
import SortingIndicator from "modules/table-sorting/SortingIndicator";
import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn"; 
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { sortStrings } from "modules/table-sorting/sorting";

const PAGE_LIMIT = 3;
const GRID_NUMBER = 22;
const getGridSize = (dateslength: number, currentPage:number, totalPages:number):number => {
    if(currentPage === totalPages) {
        switch (dateslength % PAGE_LIMIT) {
            case 2:
                return 6;
            case 1:
                return 12
            default:
                return 4;
        }
    }

    return 4
}

type TLabDateFields = Pick<TPatientAILabResultDetail, "aiAbnormalFlag" | "reportName">
type TLabResultFields = Pick<TPatientAILabResultDetail, "resultValue" | "aiAbnormalFlag">
type TLabUnitLookup = Record<string, TPatientAILabResultDetail["aiResultUnit"]>;
type TLabRangeLookup = Record<string, TPatientAILabResultDetail["range"]>;
type TLabNonStandardLookup = Record<string, boolean>;

const AILabRows = ({
    labResults
}:{labResults: TPatientAILabResultDetail[]}) => {
    const scrollElementRef = useRef<HTMLDivElement>(null);
    const {sort, onSort} = useSortingByColumn({key: 'observationNames', order: 'none'});

    const dates:TPatientAILabResultDetail["issuedDateTime"][] = Array.from(
        new Set(labResults.map((labResult) => labResult.issuedDateTime))
    ).sort().reverse();

    const observationNames = useMemo(() => {
        const names = Array.from(new Set(labResults.map((labResult) => labResult.aiObservationName)));
        if(sort.order === 'none') return names;
        return sortStrings(names, sort.order);
    },[sort.order, labResults]);

    // pagination
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(0);
    useEffect(() => {
        setTotalPages(Math.ceil(dates.length / PAGE_LIMIT));
        setCurrentPage(1);
    },[dates.length])

    // scroll restore
    useEffect(() => {
        if(scrollElementRef.current) {
            const scrollElement = scrollElementRef.current;
            scrollElement.scrollTo(0, 0)
        }
    }, [scrollElementRef, labResults, currentPage]);

    // lookups
    const { dateLookup, resultLookup, unitLookup, rangeLookup, nonStandardLookup } = useMemo(() => {
        let dateLookup: Record<string, TLabDateFields> = {};
        let resultLookup: Record<string, Record<string, TLabResultFields>> = {};
        let unitLookup: TLabUnitLookup = {};
        let rangeLookup: TLabRangeLookup = {};
        let nonStandardLookup: TLabNonStandardLookup = {};

        labResults.forEach(({ aiObservationName, issuedDateTime, resultValue, aiAbnormalFlag, aiResultUnit, range, reportName, standardObservationName }) => {
            // dates lookup
            if (!dateLookup[issuedDateTime.toString()]) {
                dateLookup[issuedDateTime.toString()] = {} as TLabDateFields;
            }
            dateLookup[issuedDateTime.toString()] = {
                aiAbnormalFlag: dateLookup[issuedDateTime.toString()].aiAbnormalFlag === 1 ? 1 : aiAbnormalFlag,
                reportName
            };
            // results lookup
            if (!resultLookup[aiObservationName]) {
                resultLookup[aiObservationName] = {};
            }
            resultLookup[aiObservationName][issuedDateTime.toString()] = {
                resultValue,
                aiAbnormalFlag
            };
            // units lookup
            if (!unitLookup[aiObservationName] && aiResultUnit && aiResultUnit.trim() !== "") {
                unitLookup[aiObservationName] = aiResultUnit;
            }
            // range lookup
            if (!rangeLookup[aiObservationName] && range && range.trim() !== "") {
                rangeLookup[aiObservationName] = range;
            }
            // Non-standard lookup
            if (!nonStandardLookup[aiObservationName] && standardObservationName === "Other") {
                nonStandardLookup[aiObservationName] = true;
            }
        });
        return {dateLookup, resultLookup, unitLookup, rangeLookup, nonStandardLookup};
    },[labResults])

    return (
        <>
            <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
                <Grid container columns={GRID_NUMBER}>
                    <Grid container columns={GRID_NUMBER}>
                        <Grid item
                            sm={10}
                            className="pt-2 pb-2 pad-left-5 chart-table-header"
                            onClick={() => onSort('observationNames')}
                        >
                            Lab Test
                            <SortingIndicator displayKey='observationNames' sort={sort}/>
                        </Grid>
                        {dates.length ? (
                            <>
                                {dates.filter((_, index) => index >= PAGE_LIMIT * (currentPage - 1) && index < PAGE_LIMIT * currentPage).map((date: Date) => {
                                    const  result = dateLookup[date.toString()];
                                    return (
                                        <OverflowToolTip key={date.toString()}
                                            title={result.reportName ? result.reportName : moment.utc(date).format(DATE_FORMAT_PATIENT_CHART)}
                                            placement="bottom"
                                            arrow
                                        >
                                            <Grid item sm={getGridSize(dates.length, currentPage, totalPages)} className="pt-2 pb-2 pad-left-5 chart-table-header"
                                                key={date.toString()}
                                                style = {{ color: result?.aiAbnormalFlag === 1 ? "red" : "black" }}
                                            >
                                                {moment.utc(date).format(DATE_FORMAT_PATIENT_CHART)}
                                            </Grid>
                                        </OverflowToolTip>
                                    )
                                })}
                            </>
                        ): (
                            <Grid item sm={12} className="pt-2 pb-2 pad-left-5 chart-table-header">No Results</Grid>
                        )}
                    </Grid>
                    {Boolean(observationNames.length) && (
                        <div ref={scrollElementRef} className='w-100' style={{ maxHeight: '463px'}}>
                            {observationNames.map((name, index) => {
                                return (
                                    <Grid key={`observation-${name}`} container columns={GRID_NUMBER} className="table-data-row">
                                        <Grid item sm={9} className="pt-1 pb-1 pad-left-5 chart-table-body">
                                            <OverflowToolTip 
                                                title={`${name}${rangeLookup[name] || unitLookup[name] ? `,${rangeLookup[name] ? ` ${rangeLookup[name]}` : ""}${unitLookup[name] ? ` ${unitLookup[name]}` : ""}` : ""}`}
                                                placement="top"
                                                arrow
                                            >
                                                <div className='text-truncate'>{name}</div>
                                            </OverflowToolTip>
                                        </Grid>
                                        <Grid item sm={1} className="pt-1 pb-1 ps-1 chart-table-body">
                                            {nonStandardLookup[name] && (
                                                <OverflowToolTip
                                                    title="Non-standard"
                                                    placement="top"
                                                    arrow
                                                >
                                                    <div><CBadge className='bg-black color-white fw-bold fst-normal' size='sm'>NS</CBadge></div>
                                                </OverflowToolTip>
                                            )}
                                        </Grid>
                                        {dates.filter((_, index) => index >= PAGE_LIMIT * (currentPage - 1) && index < PAGE_LIMIT * currentPage).map((date: Date) => {
                                            const result = resultLookup[name][date.toString()];
                                            return (
                                                <Grid key={date.toString()} item sm={getGridSize(dates.length, currentPage, totalPages)}
                                                    className="pt-1 pb-1 pad-left-5 chart-table-body"
                                                >
                                                    <div style={{ color: result?.aiAbnormalFlag === 1 ? "red" : "black" }}>
                                                        {result?.resultValue}
                                                    </div>
                                                </Grid>
                                            )
                                        })}
                                    </Grid>
                                )
                            })}
                        </div>
                    )}
                </Grid>
            </CListGroup>
            {totalPages > 1 && (
                <CSmartPagination
                    className="test-pagination"
                    size="sm"
                    align="end"
                    activePage={currentPage}
                    pages={totalPages}
                    onActivePageChange={setCurrentPage}
                />
            )}
        </>
    )
}

export default memo(AILabRows);
