import { useState, useEffect, useCallback, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import moment from "moment";
import { CListGroup, CRow, CCol } from "@coreui/react-pro";
import CIcon from "@coreui/icons-react";

import EncounterService, { EncounterFilter, Encounter } from "services/EncounterService";

import { useGlobalContext } from "hooks/useCustomContexts";
import { sortByDate, sortByString } from "modules/table-sorting/sorting";
import { useSortingByColumn } from 'modules/table-sorting/useSortingByColumn';
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import { PatientTableProps } from "./Tables.type";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import Spinner from "components/loader/Spinner";
import { DATE_FORMAT_PATIENT_CHART } from "constants/globalConstants";
import { RootState } from "reducers";
import { EncounterName } from "../../../../../components/encounter/EncounterName";
import { User } from "services/AdministrationService";

export const EncounterTable = ({ patientId, orgId, patient, setEncounterData }: PatientTableProps) => {
   
    const user = useSelector<RootState, User|null>((state: RootState) => state.auth.user);
   
    const [items, setItems] = useState<Encounter[] | undefined>();
    const [isLoading, setLoading] = useState(false);
    const {sort, onSort} = useSortingByColumn({key: 'dos', order: 'desc'});

    const fetchEncounters = useCallback(async () => {
        setLoading(true);
        const filter: EncounterFilter = {
            patientId: patientId,
            orgId: orgId
        };
        const encounterService = new EncounterService();
        const encounters = await encounterService.GetEncounters(filter);

        if (encounters) {
            // ToDo?: clarify the initial sorting/filtering logic here
            const encountersData = encounters
                .sort((a, b) => a?.admissionDate! < b?.admissionDate! ? 1 : -1)
                .filter((encounter, index, data) => index === 0 || data[index - 1].encounterId !== encounter.encounterId)
                .sort((a, b) => a.dos < b.dos ? 1 : -1);

            setItems(encountersData);

            // ToDo?: what is the purpose of this? Is it still actual?
            setEncounterData && setEncounterData(encountersData);
        }
        setLoading(false);
    }, [orgId, patientId]);

    useEffect(() => {
        window.addEventListener("eventcreated", fetchEncounters);
        return () => {
            window.removeEventListener("eventcreated", fetchEncounters);
        };
    }, [fetchEncounters]);

    

    const getFormattedEncounterField = (item: Encounter, stringToFormat: string) => {
        if(user == null) return stringToFormat;
        if(user.userid === item.providerId) {
            return (<b>{stringToFormat}</b>);
        } else {
            return (stringToFormat);
        }
    };

    const sortedItems = useMemo(() => {
        if(items) {
            switch (sort.key) {
                case 'encounterType':
                    return sortByString<Encounter>(items, 'encounterType', sort.order);
                case 'providerName':
                    return sortByString<Encounter>(items, 'providerName', sort.order);
                case 'dos':
                default:
                    return sortByDate<Encounter>(items, 'dos', sort.order);
            }
        } else return items
    },[items, sort])

    if (isLoading) return <Spinner />;

    return (
        <>
            <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
                <CRow>
                    <CCol
                        className="pt-2 pb-2 pad-left-20 chart-table-header"
                        xs={3} md={3} xl={3}
                        onClick={() => onSort('dos', 'desc')}
                    >
                        DOS
                        <SortingIndicator displayKey='dos' sort={sort}/>
                    </CCol>
                    <CCol
                        className="pt-2 pb-2 chart-table-header"
                        xs={6} md={6} xl={6}
                        onClick={() => onSort('encounterType')}
                    >
                        <span>
                            <CIcon size="sm" />
                            Encounter Type
                            <SortingIndicator displayKey='encounterType' sort={sort}/>
                        </span>
                    </CCol>
                    <CCol
                        className="pt-2 pb-2 chart-table-header"
                        xs={3} md={3} xl={3}
                        onClick={() => onSort('providerName')}
                    >
                        Provider
                        <SortingIndicator displayKey='providerName' sort={sort}/>
                    </CCol>
                </CRow>
                { Boolean(items?.length) && (
                    <div className='w-100'>
                        { sortedItems?.map((item, i, data) => (
                            <CRow key={`item-1-${item.dos?.toString()}-${i}`} className="table-data-row">
                                <CCol
                                    className={`pt-1 pb-1 pad-left-20 chart-table-body`}
                                    style={{ fontStyle: "normal", fontWeight: "normal" }}
                                    xs={3} md={3} xl={3}
                                >
                                    <OverflowToolTip
                                        title={<div style={{ textAlign: "center" }}>EncounterNum<br />{item.encounterNum}</div>}
                                        placement="bottom"
                                        arrow
                                    >
                                        <span>{getFormattedEncounterField(item, moment.utc(item.dos).format(DATE_FORMAT_PATIENT_CHART))}</span>
                                    </OverflowToolTip>
                                </CCol>
                                <CCol
                                    className={`pt-1 pb-1 chart-table-body`}
                                    style={{ fontStyle: "normal", fontWeight: "normal" }}
                                    xs={6} md={6} xl={6}
                                >
                                    <EncounterName
                                        isSignedEncounter={!!item.signedDate}
                                        isEncounterExists
                                        visitType={String(item.visitTypeRefId)}
                                        variant="table"
                                    >
                                        {getFormattedEncounterField(item, item.encounterType)}
                                    </EncounterName>
                                </CCol>
                                <CCol
                                    className={`pt-1 pb-1 chart-table-body`}
                                    style={{ fontStyle: "normal", fontWeight: "normal" }}
                                    xs={3} md={3} xl={3}
                                >
                                    {getFormattedEncounterField(item, item.providerName)}
                                </CCol>
                            </CRow>
                        ))}
                    </div>
                )}
            </CListGroup>
            
        </>
    );
};
