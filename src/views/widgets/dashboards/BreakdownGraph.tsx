import { CCard, CCardBody, CCol, CRow, CSpinner } from "@coreui/react-pro"
import { FormControlLabel, FormGroup, styled, Switch } from "@mui/material"
import { useMemo } from "react"
import { DashboardCensusType, DashboardEncounterCategory, DashboardEncounterValueType, DashboardViewType, EncounterCategoryFilter, EnumStats } from "services/OperationService"

export interface BreakdownGraphProps {
    encounterSummaryStats: EnumStats<DashboardEncounterValueType>[] | undefined,
    encounterCategoryStats: EnumStats<DashboardEncounterCategory>[] | undefined,
    filter: EncounterCategoryFilter
    isTypeBreakdown: boolean
    setIsTypeBreakdown: (typeBreakdown: boolean) => void
    isLoading: boolean,
    totalEncounters?: number;
}

const TypeBreakdownSwitch = styled(Switch)(({ theme }) => ({
    '& .MuiSwitch-switchBase.Mui-checked': {
        color: "white",
    },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
       backgroundColor: "#36BC9B",
       opacity: 1
    },
}));

export const BreakdownGraph = ({ encounterSummaryStats, encounterCategoryStats, filter, isTypeBreakdown, setIsTypeBreakdown, isLoading }: BreakdownGraphProps) => {

    const getEncounterValueTypeCardValue = (encounterValueType: DashboardEncounterValueType) => {
        if (encounterSummaryStats) {
            const filteredEncoutnerSummaryStats = encounterSummaryStats.filter(p => p.key === encounterValueType)
            if (filteredEncoutnerSummaryStats.length === 1) {
                return filteredEncoutnerSummaryStats[0].value
            }
            return 0
        }
        return 0
    }

    const getEncounterValueTypeCardPercentage = (encounterValueType: DashboardEncounterValueType) => {
        if (encounterSummaryStats) {
            const totalEncounters = getEncounterValueTypeCardValue(DashboardEncounterValueType.TotalEncounters) + getEncounterValueTypeCardValue(DashboardEncounterValueType.MissingNotes)
            if (totalEncounters === 0) {
                return totalEncounters
            }
            const encounterValueTypeValue = getEncounterValueTypeCardValue(encounterValueType)
            return encounterValueTypeValue / totalEncounters * 100
        }
        return 0
    }

    const formattedEncounterSummaryStats = useMemo(() => ({
        "Total Encounters": {
            value: getEncounterValueTypeCardValue(DashboardEncounterValueType.TotalEncounters),
            percentage: 0,
            color: "#FFFFFF"
        },
        "Completed": {
            value: getEncounterValueTypeCardValue(DashboardEncounterValueType.Completed),
            percentage: getEncounterValueTypeCardPercentage(DashboardEncounterValueType.Completed).toFixed(2),
            color: "#36BC9B"
        },
        "Unsigned": {
            value: getEncounterValueTypeCardValue(DashboardEncounterValueType.Unsigned),
            percentage: getEncounterValueTypeCardPercentage(DashboardEncounterValueType.Unsigned).toFixed(2),
            color: "#ED5466"
        },
        "Missing Notes": {
            value: getEncounterValueTypeCardValue(DashboardEncounterValueType.MissingNotes),
            percentage: getEncounterValueTypeCardPercentage(DashboardEncounterValueType.MissingNotes).toFixed(2),
            color: "#F6BB43"
        }
    }), [encounterSummaryStats])

    const getEncounterCategoryCardValue = (encounterCategory: DashboardEncounterCategory) => {
        if (encounterCategoryStats) {
            const filteredEncounterCategoryStats = encounterCategoryStats.filter(p => p.key === encounterCategory)
            if (filteredEncounterCategoryStats.length === 1) {
                return filteredEncounterCategoryStats[0].value
            } 
            return 0
        }
        return 0
    }

    const getEncounterCategoryCardPercentage = (encounterCategory: DashboardEncounterCategory) => {
        if (encounterCategoryStats) {
            const totalEncounters = getEncounterCategoryCardValue(DashboardEncounterCategory.AWV) + getEncounterCategoryCardValue(DashboardEncounterCategory.Admissions) + getEncounterCategoryCardValue(DashboardEncounterCategory.CCM) + getEncounterCategoryCardValue(DashboardEncounterCategory.Discharges) + getEncounterCategoryCardValue(DashboardEncounterCategory.FollowUps) + getEncounterCategoryCardValue(DashboardEncounterCategory.LCSW)
            if (totalEncounters === 0) {
                return totalEncounters
            }
            const encounterCategoryCardPercentage = getEncounterCategoryCardValue(encounterCategory)
            return encounterCategoryCardPercentage / totalEncounters * 100
        }
        return 0
    }

    const formattedEncounterCategoryStats = useMemo(() => ({
        "Admissions": {
            value: getEncounterCategoryCardValue(DashboardEncounterCategory.Admissions),
            percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.Admissions).toFixed(2),
            color: "#0700C4"
        },
        "FollowUps": {
            value: getEncounterCategoryCardValue(DashboardEncounterCategory.FollowUps),
            percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.FollowUps).toFixed(2),
            color: "#0000FF"
        },
        "LCSW": {
            value: getEncounterCategoryCardValue(DashboardEncounterCategory.LCSW),
            percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.LCSW).toFixed(2),
            color: "#0052FF"
        },
        "Discharges": {
            value: getEncounterCategoryCardValue(DashboardEncounterCategory.Discharges),
            percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.Discharges).toFixed(2),
            color: "#007AFF"
        },
        "AWV": {
            value: getEncounterCategoryCardValue(DashboardEncounterCategory.AWV),
            percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.AWV).toFixed(2),
            color: "#00A3FF"
        },
        "CCM": {
            value: getEncounterCategoryCardValue(DashboardEncounterCategory.CCM),
            percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.CCM).toFixed(2),
            color: "#00CCFF"
        }
    }), [encounterCategoryStats])

    const getHeader = (): string => {
        let header: string = "";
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
                    header += "Annual Wellness Visit";
                    break;
                case DashboardEncounterCategory.CCM:
                    header += "Chronic Care Management";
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

    return (
        <CCard className="d-flex flex-row" style={{ margin: '5px', marginRight: 0 }}>
            <CCardBody style={{ padding: 5 }}>
                <CRow>
                    <CCol xs={12}>
                        <div className="d-flex align-items-center justify-content-between fw-bold" style={{ paddingBottom: "5px", fontSize: "14px" }}>
                            <span style={{ color: "#1D8AB5" }}>{getHeader()}</span>
                            <FormGroup>
                                <FormControlLabel 
                                    control={
                                        <TypeBreakdownSwitch
                                            checked={isTypeBreakdown}
                                            disabled={isLoading}
                                            onChange={() => setIsTypeBreakdown(!isTypeBreakdown)}
                                        />
                                    } 
                                    label="Type Breakdown" 
                                />
                            </FormGroup>
                        </div>
                    </CCol>
                </CRow>
                <CRow style={{ margin: 0, padding: 0, borderRadius: '5px' }} className="w-100">
                    <CCol className="fw-bold" xs={12} style={{ margin: 0, paddingRight: 0 }}>
                        {
                            isLoading ? 
                            <CSpinner color="primary" variant="grow" size="sm"/> :
                            isTypeBreakdown ?
                            <div className="d-flex flex-column w-100">
                                <div className="w-100 d-flex flex-row">
                                    {
                                        Object.entries(formattedEncounterCategoryStats).filter(entry => entry[1].value > 0).map((entry, index, arr) => (
                                            <div
                                                style={{ 
                                                    width: `${entry[1].percentage}%`, 
                                                    borderRight: index !== arr.length - 1 ? "1px solid white" : "", 
                                                    borderTopLeftRadius: index === 0 ? "5px" : 0, 
                                                    borderBottomLeftRadius: index === 0 ? "5px" : 0,
                                                    borderTopRightRadius: index === arr.length - 1 ? "5px" : 0,
                                                    borderBottomRightRadius: index === arr.length - 1 ? "5px" : 0,
                                                    minHeight: "20px",
                                                    backgroundColor: entry[1].color
                                                }}
                                            ></div>
                                        ))
                                    }
                                </div>
                                <div className="d-flex flex-row align-items-center justify-content-center">
                                    <div className="d-flex flex-column align-items-center justify-content-center" style={{ fontSize: "12px", padding: "6.5px 8px", margin: "5px" }}>
                                        <span style={{ color: formattedEncounterCategoryStats["Admissions"].color }}>H&P / Consults</span>
                                        <span>{formattedEncounterCategoryStats["Admissions"].value} / {formattedEncounterCategoryStats["Admissions"].percentage}%</span>
                                    </div>
                                    <div className="d-flex flex-column align-items-center justify-content-center" style={{ fontSize: "12px", padding: "6.5px 8px", margin: "5px" }}>
                                        <span style={{ color: formattedEncounterCategoryStats["FollowUps"].color }}>Follow-Ups</span>
                                        <span>{formattedEncounterCategoryStats["FollowUps"].value} / {formattedEncounterCategoryStats["FollowUps"].percentage}%</span>
                                    </div>
                                    <div className="d-flex flex-column align-items-center justify-content-center" style={{ fontSize: "12px", padding: "6.5px 8px", margin: "5px" }}>
                                        <span style={{ color: formattedEncounterCategoryStats["LCSW"].color }}>Behavioral</span>
                                        <span>{formattedEncounterCategoryStats["LCSW"].value} / {formattedEncounterCategoryStats["LCSW"].percentage}%</span>
                                    </div>
                                    <div className="d-flex flex-column align-items-center justify-content-center" style={{ fontSize: "12px", padding: "6.5px 8px", margin: "5px" }}>
                                        <span style={{ color: formattedEncounterCategoryStats["Discharges"].color }}>Discharges</span>
                                        <span>{formattedEncounterCategoryStats["Discharges"].value} / {formattedEncounterCategoryStats["Discharges"].percentage}%</span>
                                    </div>
                                    <div className="d-flex flex-column align-items-center justify-content-center" style={{ fontSize: "12px", padding: "6.5px 8px", margin: "5px" }}>
                                        <span style={{ color: formattedEncounterCategoryStats["AWV"].color }}>AWV</span>
                                        <span>{formattedEncounterCategoryStats["AWV"].value} / {formattedEncounterCategoryStats["AWV"].percentage}%</span>
                                    </div>
                                    <div className="d-flex flex-column align-items-center justify-content-center" style={{ fontSize: "12px", padding: "6.5px 8px", margin: "5px" }}>
                                        <span style={{ color: formattedEncounterCategoryStats["CCM"].color }}>CCM</span>
                                        <span>{formattedEncounterCategoryStats["CCM"].value} / {formattedEncounterCategoryStats["CCM"].percentage}%</span>
                                    </div>
                                </div>
                            </div> :
                            <div className="d-flex flex-column w-100">
                                <div className="w-100 d-flex flex-row">
                                    {
                                        Object.entries(formattedEncounterSummaryStats).slice(1).filter(entry => entry[1].value > 0).map((entry, index, arr) => (
                                            <div
                                                style={{ 
                                                    width: `${entry[1].percentage}%`, 
                                                    borderRight: index !== arr.length - 1 ? "1px solid white" : "", 
                                                    borderTopLeftRadius: index === 0 ? "5px" : 0, 
                                                    borderBottomLeftRadius: index === 0 ? "5px" : 0,
                                                    borderTopRightRadius: index === arr.length - 1 ? "5px" : 0,
                                                    borderBottomRightRadius: index === arr.length - 1 ? "5px" : 0,
                                                    minHeight: "20px",
                                                    backgroundColor: entry[1].color
                                                }}
                                            ></div>
                                        ))
                                    }
                                </div>
                                <div className="d-flex flex-row align-items-center justify-content-center">
                                    <div className="d-flex flex-column align-items-center justify-content-center" style={{ fontSize: "12px", padding: "6.5px 8px", margin: "5px" }}>
                                        <span style={{ color: "#5D738C" }}>Total Encounters</span>
                                        <span>{formattedEncounterSummaryStats["Total Encounters"].value}</span>
                                    </div>
                                    <div className="d-flex flex-column align-items-center justify-content-center" style={{ fontSize: "12px", padding: "6.5px 8px", margin: "5px" }}>
                                        <span style={{ color: "#36BC9B" }}>Completed</span>
                                        <span>{formattedEncounterSummaryStats["Completed"].value} / {formattedEncounterSummaryStats["Completed"].percentage}%</span>
                                    </div>
                                    <div className="d-flex flex-column align-items-center justify-content-center" style={{ fontSize: "12px", padding: "6.5px 8px", margin: "5px" }}>
                                        <span style={{ color: "#ED5466" }}>Unsigned</span>
                                        <span>{formattedEncounterSummaryStats["Unsigned"].value} / {formattedEncounterSummaryStats["Unsigned"].percentage}%</span>
                                    </div>
                                    <div className="d-flex flex-column align-items-center justify-content-center" style={{ fontSize: "12px", padding: "6.5px 8px", margin: "5px" }}>
                                        <span style={{ color: "#F6BB43" }}>Missing Notes</span>
                                        <span>{formattedEncounterSummaryStats["Missing Notes"].value} / {formattedEncounterSummaryStats["Missing Notes"].percentage}%</span>
                                    </div>
                                </div>
                            </div>
                        }
                    </CCol>
                </CRow>
            </CCardBody>
        </CCard>
    )

}