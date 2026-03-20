import { useState, useEffect, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import moment from "moment";
import { CListGroup, CRow, CCol } from "@coreui/react-pro";

import { KeyValuePair } from "services/AdministrationService";
import PatientNoteService from "services/PatientNoteService";

import { useSortingByColumn } from 'modules/table-sorting/useSortingByColumn';
import { sortByDate, sortByString } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import { PatientTableProps } from "./Tables.type";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import Spinner from "components/loader/Spinner";

import { RootState } from "reducers";
import configData from 'config.json';

interface NurseNote {
    date: string,
    noteType: string,
    note: string,
    effective: string,
    effectiveDate: string
}

export const NursingNoteTable = ({ patientId, orgId, patient }: PatientTableProps) => {
    const user = useSelector((state: RootState) => state.auth.user)
    const claims = user?.claims;
    const dateFormat: string = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;

    const [notes, setNotes] = useState<NurseNote[] | undefined>();
    const [toolTipWidth, setToolTipWidth] = useState(0)
    const [isLoading, setLoading] = useState(false);
    const {sort, onSort} = useSortingByColumn({key: 'effectiveDate', order: 'desc'});

    const divRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (divRef.current) {
            setToolTipWidth(divRef.current.clientWidth);
        }
    }, [divRef.current]);

    useEffect(() => {
        const getNoteData = async () => {
            setLoading(true);
            if (patientId)
            {
                const noteService = new PatientNoteService();
                const noteData = await noteService.GetPatientNotesById(patientId);
                const notesData: NurseNote[] = [];
                noteData.forEach((element) => element.patientNoteSectionResponses.map((item) => {
                    const date = moment.utc(element.effectiveDate);
                    const shortYearDateFormat = dateFormat.replaceAll(/yyyy/ig, (match) => match.slice(0,2));
                    const formattedDate = date.format(shortYearDateFormat);
                    notesData.push({
                        date: formattedDate,
                        noteType: element.noteType,
                        note: item.value,
                        effective: `${formattedDate} ${date.format(timeFormat)}`,
                        effectiveDate: element.effectiveDate
                    })
                }))
                setNotes(notesData);
            }
            setLoading(false);
        }
        getNoteData();
    }, [patientId]);

    const sortedNotes = useMemo(() => {
        if(notes) {
            switch (sort.key) {
                case 'noteType':
                    return sortByString<NurseNote>(notes, 'noteType', sort.order);
                case 'effectiveDate':
                default:
                    return sortByDate<NurseNote>(notes, 'effectiveDate', sort.order);
            }
        } else return notes
    },[notes, sort]);

    return (
        isLoading ? <Spinner /> :
        <>
            <CListGroup className="nopadding-list-group progress-notes-list-group thin-border mt-1">
                <CRow>
                    <CCol 
                        className="pt-2 pb-2 pad-left-20 chart-table-header"
                        sm={3} md={3} xl={3}
                        onClick={() => onSort('effectiveDate', 'desc')}
                    >
                        Date
                        <SortingIndicator displayKey='effectiveDate' sort={sort}/>
                    </CCol>
                    <CCol 
                        className="pt-2 pb-2 pad-left-0 chart-table-header"
                        sm={9} md={9} xl={9}
                        onClick={() => onSort('noteType')}
                    >
                        Note
                        <SortingIndicator displayKey='noteType' sort={sort}/>
                    </CCol>
                </CRow>
                { Boolean(notes?.length) && (
                    <div className='w-100'>
                        {sortedNotes?.map((element, i) => (
                            <CRow key={`nure-note-${i}`} className="table-data-row">
                                <CCol className={`pt-1 pb-1 pad-left-20 chart-table-body-no-bold`} sm={3} md={3} xl={3}>
                                    <div>{element.date}</div>
                                </CCol>
                                <CCol className={`pt-1 pb-1 pad-left-0 chart-table-body-no-bold`} sm={9} md={9} xl={9}>
                                    <OverflowToolTip 
                                        title={<div style={{ maxWidth: `${toolTipWidth - 40}px`, whiteSpace: "pre-wrap" }}>{element.note}</div>}
                                        disableHoverListener={!element?.note || element.note.length <= 150}
                                        placement="bottom-end"
                                        arrow
                                    >
                                        <div className='progress-note-card-prior-encounter'>
                                            <b>{element.noteType}: </b>{element.note}
                                        </div>
                                    </OverflowToolTip>
                                </CCol>                         
                            </CRow>
                        ))}
                    </div>
                )}
            </CListGroup>
        </>
    );
}
