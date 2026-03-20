import { CCard, CCardBody, CLoadingButton, CSmartPagination, CTooltip } from "@coreui/react-pro";
import { GridCell } from "views/widgets/WidgetStyledComponents";
import Grid from "components/grid/Grid";
import { CardHeader } from "./WidgetStyledComponents";
import OperationService, { PatientCPTInfo } from "services/OperationService";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import configData from 'config.json';
import { KeyValuePair } from "services/AdministrationService";
import moment from "moment";
import { useMultiState } from "hooks/useMultiState";
import { RedirectToNote, RedirectToPatient } from "helpers/MenuHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import { t } from "i18next";
import { cilCheckCircle, cisCheckCircle } from "@coreui/icons-pro";
import CIcon from "@coreui/icons-react";
import { useEffect, useState } from "react";
import { useFetchEncounter } from "modules/encounters/useFetchEncounter";
import { useFetchPatient } from "modules/patients/useFetchPatient";
import { DashboardCensusType, DashboardEncounterCategory, DashboardEncounterValueType, DashboardViewType, EncounterCategoryFilter } from "services/OperationService";
import { isSmallScreen } from "../../constants/globalConstants";

interface CPTComplianceProps {
    data: PatientCPTInfo[],
    isLoading: boolean,
    displayExportCSV?: boolean;
    filter: EncounterCategoryFilter;
    isOperations?: boolean;
    totalCount: number;
    pageIndex: number;
    totalPages: number;
    pageSize: number;
    handlePageIndexChange: ((index: number) => void);
    handlePageSizeChange: ((pageSize: number) => void);
    onColumnFilterChange: ((value: any) => void);
    onSorterChange: ((value: any) => void);
    inputClassName?: string;
}

type FormattedPatientCPTInfo = PatientCPTInfo & {
    patientname: string;
    providername: string;
} 

const CPTCompliance: React.FC<CPTComplianceProps> = ({ data, isLoading, displayExportCSV = true, filter, 
    isOperations, totalCount, pageIndex, totalPages, pageSize, handlePageIndexChange, handlePageSizeChange, onColumnFilterChange, onSorterChange, inputClassName }) => {

    const operationService = new OperationService();

    const [isExporting, setExporting] = useState(false);
    const [formattedPatientData, setFormattedPatientData] = useState<FormattedPatientCPTInfo[]>([])
    const columns = [
        { key: 'dos', label: 'DOS', _style: { width: '140px' }, filter: false },
        { key: 'encounternum', label: 'Encounter#', _style: { width: '170px' } },
        { key: 'patientname', label: 'Patient Name', _style: { width: '220px' } },
        { key: 'facilityname', label: 'Facility Name' },
        { key: 'encountertype', label: 'Encounter Type', _style: { width: '270px' } },
        { key: 'providername', label: 'Provider Name', _style: { width: '190px' } },
        { key: 'cptcodebilled', label: 'CPT Code Billed', _style: { width: '190px' }, sorter: false }
    ];
    const lastSeenColumns = [
        { key: 'dos', label: 'DOS', _style: { width: '170px' }, filter: false },
        { key: 'patientname', label: 'Patient Name', _style: { width: '200px' } },
        { key: 'facilityname', label: 'Facility Name', _style: { width: '200px' } },
    ];
    const connectedUser = useSelector((state: RootState) => state.auth.user);
    const claims = connectedUser?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const globalInfo = useGlobalContext();
    const initialState = {
        previewEncounterId: undefined as string | undefined,
        previewPatientId: undefined as string | undefined,
    };

    const formatProviderName = (item: PatientCPTInfo) => {
        return `${item.providerlastname}, ${(isSmallScreen && item.providerfirstname && item.providerfirstname.length > 0) ? (item.providerfirstname.substring(0, 1) + '.') : ((item.providerfirstname ?? ''))}`;
    };

    const formatPatientName = (item: PatientCPTInfo) => {
        return `${item.patientlastname}, ${(isSmallScreen && item.patientfirstname && item.patientfirstname.length > 0) ? (item.patientfirstname.substring(0, 1) + '.') : (item.patientfirstname ?? "")} `;
    };

    useEffect(() => {
        setFormattedPatientData(data?.map(el => ({
            ...el,
            patientname: formatPatientName(el),
            providername: formatProviderName(el)
        })))
    }, [data])

    const exportCSV = () => {
        setExporting(true);
        try {
            if (!totalCount) {
                alert("No data is available.");
                setExporting(false);
                return;
            }

            const filteredObject = { ...{ exportCsv: true }, ...filter };

             operationService.ExportCPTComplianceCsv(filteredObject)
                .then((result) => {
                    var binaryData = [];
                    binaryData.push(result);

                    const href =  window.URL.createObjectURL(new Blob(binaryData, {type: "text/csv"}))

                    const link = document.createElement('a');
                    const now = new Date();
                    link.href = href;

                    const name = `CPT_Compliance_${now.getUTCMonth()}_${now.getUTCDay()}_${now.getUTCFullYear()}.csv`;

                    link.setAttribute('download', name);
                    document.body.appendChild(link);

                    link.click();
                    
                    document.body.removeChild(link);
                    URL.revokeObjectURL(href);
                })
                .finally(() => {
                    setExporting(false);
                });
        } catch (_) {
            setExporting(false);
        }
    };

    const PatientNameCell = (item: PatientCPTInfo) => {
        return (
            <CTooltip content={`Patient MRN: ${item.patientmrn}`}>
                <td
                    className={item.notcontracted ? "red-link" : "default-link"}
                    onClick={() => {
                        RedirectToPatient(
                            item.patientid!,
                            {
                                key: item.facilityid,
                                value: item.facilityname
                            },
                            item.patientfirstname!,
                            item.patientlastname!,
                            claims,
                            globalInfo,
                            "chart",
                            "patient/Chart",
                            "PatientChart"
                        );
                    }
                    }
                >
                    {formatPatientName(item)}
                </td>
            </CTooltip>
        );
    };

    const { componentState, handleMultipleChange } = useMultiState(initialState);
    const { previewEncounterId, previewPatientId } = componentState;
    const [previewEncounter] = useFetchEncounter(previewEncounterId);
    const [previewPatient] = useFetchPatient(previewPatientId);

    const getEncounterDetailsLabel = (props: { item: PatientCPTInfo; }) => {

        const handleClick = async () => {
            if (props.item.signaturedate !== null) {
                handleMultipleChange({
                    previewEncounterId: props.item.encounterid,
                    previewPatientId: props.item.patientid,
                });
            } else {
                RedirectToNote(
                    claims,
                    props.item.encounterid,
                    props.item.encountertyperefid.toString(),
                    props.item.patientfirstname,
                    props.item.patientlastname,
                    props.item.patientid,
                    globalInfo
                );
            }
        };

        return <CTooltip content={<span>
            {t('progressnote.labels.dos')}: <b>{moment.utc(props.item.dos).format(dateFormat)}</b>
            <br />
            {t('progressnote.labels.encountertype')}: <b>{props.item.encountertype}</b>
        </span>} placement="bottom">
            <span onClick={handleClick}>
                <CIcon size="sm" icon={(props.item.signaturedate !== null) ? cisCheckCircle : cilCheckCircle} style={{ color: "#33d9b3", cursor: "pointer" }} /> <span className="default-link">{props.item.encountertype}</span>
            </span>
        </CTooltip>;
    };

    const scopedColumns = {
        dos: (item: PatientCPTInfo) => { return <td>{moment.utc(item.dos).format(dateFormat)}</td>; },
        encounternum: (item: PatientCPTInfo) => { return <td>{item.encounternum}</td>; },
        patientname: (item: PatientCPTInfo) => { return PatientNameCell(item); },
        facilityname: (item: PatientCPTInfo) => { return <GridCell>{item.facilityname}</GridCell>; },
        encountertype: (item: PatientCPTInfo) => { return <GridCell>{getEncounterDetailsLabel({ item })}</GridCell>; },
        providername: (item: PatientCPTInfo) => { return <td>{formatProviderName(item)}</td>; },
        cptcodebilled: (item: PatientCPTInfo) => {
            return ((item.cptcodebilled ?? "").length > 0)
                ? <CTooltip content={item.cptcodebilled}><GridCell>{item.cptcodebilled}</GridCell></CTooltip>
                : <GridCell>{item.cptcodebilled}</GridCell>;
        },
    };

    const lastSeenScopedColumns = {
        dos: (item: PatientCPTInfo) => { return <td>{moment.utc(item.dos).format(dateFormat)}</td>; },
        patientname: (item: PatientCPTInfo) => { return PatientNameCell(item); },
        facilityname: (item: PatientCPTInfo) => { return <GridCell>{item.facilityname}</GridCell>; },
    };

    const getHeader = (): string => {
        let header: string = "Encounters - ";
        const separator: string = " / ";
        switch (filter.viewType) {
            case DashboardViewType.Organization:
                header += `Organization${separator}`;
                break;
            case DashboardViewType.Building:
                header += `Building${separator}`;
                break;
            case DashboardViewType.State:
                header += `State${separator}`;
                break;
            case DashboardViewType.Provider:
                header += `Provider${separator}`;
                break;
            case DashboardViewType.Region:
                header += `Region${separator}`;
                break;
        }
        if(filter.viewLabel.length > 0){
            header += filter.viewLabel + separator;
        }        
        switch (filter.cencusType) {
            case DashboardCensusType.TotalCensus:
                header += "Total Census";
                break;
            case DashboardCensusType.LTC:
                header += "LTC";
                break;
            case DashboardCensusType.SNF:
                header += "SNF";
                break;
            case DashboardCensusType.ALF:
                header += "ALF";
                break;
            case DashboardCensusType.Discharged:
                header += "Discharged";
                break;
            case DashboardCensusType.Outpatient:
                header += "Outpatient";
                break;
            case DashboardCensusType.LastSeen30Days:
                header += "Last Seen >30 Days";
                break;
        }
        header += separator;
        switch (filter.encounterType) {
            case DashboardEncounterValueType.TotalEncounters:
                header += "Total Encounters";
                break;
            case DashboardEncounterValueType.Completed:
                header += "Completed";
                break;
            case DashboardEncounterValueType.Unsigned:
                header += "Unsigned";
                break;
        }

        if (filter.category !== DashboardEncounterCategory.Unset) {
            header += separator;
            switch (filter.category) {
                case DashboardEncounterCategory.Admissions:
                    header += "Admissions & H&P";
                    break;
                case DashboardEncounterCategory.AWV:
                    header += "AWV";
                    break;
                case DashboardEncounterCategory.CCM:
                    header += "CCM";
                    break;
                case DashboardEncounterCategory.FollowUps:
                    header += "Follow-Ups";
                    break;
                case DashboardEncounterCategory.Discharges:
                    header += "Discharges";
                    break;
                case DashboardEncounterCategory.LCSW:
                    header += "LCSW";
                    break;
            }
        }

        return header;
    }

    return (<>
        <CCard className="d-flex flex-row cpt-compliance-container">
            <CCardBody style={{ backgroundColor: '#f5f6f7', margin: 0, padding: '5px' }} >
                <CardHeader>
                    <table style={{ width: '100%' }}>
                        <tbody>
                            <tr>
                                <td style={{ textAlign: 'left', paddingRight: '10px' }}>{isOperations ? getHeader() : "CPT Compliance"}</td>
                                <td style={{ textAlign: 'right' }}>
                                    {displayExportCSV && (
                                        <CLoadingButton
                                            color="primary"
                                            style={{ width: "140px", height: "30px" }}
                                            onClick={exportCSV}
                                            disabled={isExporting}
                                            loading={isExporting}
                                        >
                                            Export CSV
                                        </CLoadingButton>
                                    )}
                                    <span style={{ color: '#555', paddingLeft: '10px' }}>{totalCount} Encounter(s)</span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </CardHeader>
                <Grid columns={(filter.cencusType === DashboardCensusType.LastSeen30Days) ? lastSeenColumns : columns}
                    sortingColumn="DOS"
                    sortingDirection="desc"
                    scopedColumns={(filter.cencusType === DashboardCensusType.LastSeen30Days) ? lastSeenScopedColumns : scopedColumns}
                    loading={isLoading}
                    allowFilter={{external: true}}
                    items={isLoading ? [] : formattedPatientData}
                    responsive
                    pagination={true}
                    inputClassName={inputClassName}
                    tableClassName="white-bg"
                    bodyClassName="white-bg"
                    itemsPerPage={pageSize}
                    onItemsPerPageChange={handlePageSizeChange}
                    onColumnFilterChange={onColumnFilterChange}
                    onSorterChange={onSorterChange}
                />
                { 
                    !isLoading ?
                    <div className='default-grid'>
                        {totalPages > 1 ? <CSmartPagination
                            align='center'
                            activePage={pageIndex}
                            pages={totalPages}
                            onActivePageChange={handlePageIndexChange}
                        /> : null}
                    </div> : null
                }
            </CCardBody>
        </CCard>
    </>
    );
};

export default CPTCompliance;
