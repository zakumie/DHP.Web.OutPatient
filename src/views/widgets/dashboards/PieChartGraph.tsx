import { useMemo} from "react";
import { BreakdownGraphProps } from "./BreakdownGraph";
import { DashboardCensusType, DashboardViewType, DashboardEncounterCategory, DashboardEncounterValueType } from "services/OperationService";
import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import { FormControlLabel, FormGroup, styled, Switch } from "@mui/material"

const TypeBreakdownSwitch = styled(Switch)(({ theme }) => ({
    '& .MuiSwitch-switchBase.Mui-checked': {
        color: "white",
    },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
       backgroundColor: "#36BC9B",
       opacity: 1
    },
}));

const PieChartGraph = ({ encounterSummaryStats, encounterCategoryStats, filter, isTypeBreakdown, setIsTypeBreakdown, isLoading, totalEncounters }: BreakdownGraphProps) => {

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
            // const totalEncounters = getEncounterValueTypeCardValue(DashboardEncounterValueType.TotalEncounters) + getEncounterValueTypeCardValue(DashboardEncounterValueType.MissingNotes)
            const totalEncounters = getEncounterValueTypeCardValue(DashboardEncounterValueType.TotalEncounters)
            if (totalEncounters === 0) {
                return totalEncounters
            }
            const encounterValueTypeValue = getEncounterValueTypeCardValue(encounterValueType)
            return encounterValueTypeValue / totalEncounters * 100
        }
        return 0
    }
    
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
            // const totalEncounters = getEncounterCategoryCardValue(DashboardEncounterCategroy.AWV) + getEncounterCategoryCardValue(DashboardEncounterCategroy.Admissions) + getEncounterCategoryCardValue(DashboardEncounterCategroy.CCM) + getEncounterCategoryCardValue(DashboardEncounterCategroy.Discharges) + getEncounterCategoryCardValue(DashboardEncounterCategroy.FollowUps) + getEncounterCategoryCardValue(DashboardEncounterCategroy.LCSW)
            if (totalEncounters === 0) {
                return totalEncounters
            }
            const encounterCategoryCardPercentage = getEncounterCategoryCardValue(encounterCategory)
            return encounterCategoryCardPercentage / totalEncounters! * 100
        }
        return 0
    }

    const formattedEncounterSummaryStats = useMemo(() => ([
        { name: 'Total Encounters', value: getEncounterValueTypeCardValue(DashboardEncounterValueType.TotalEncounters), color: '#5DADE2', percentage: 0 },
        { name: 'Completed', value: getEncounterValueTypeCardValue(DashboardEncounterValueType.Completed), color: '#58B46F', percentage: getEncounterValueTypeCardPercentage(DashboardEncounterValueType.Completed).toFixed(2) },
        { name: 'Unsigned', value: getEncounterValueTypeCardValue(DashboardEncounterValueType.Unsigned), color: '#F55B53',  percentage: getEncounterValueTypeCardPercentage(DashboardEncounterValueType.Unsigned).toFixed(2) },
        { name: 'Missing Notes', value: getEncounterValueTypeCardValue(DashboardEncounterValueType.MissingNotes), color: '#F5B65C', percentage: getEncounterValueTypeCardPercentage(DashboardEncounterValueType.MissingNotes).toFixed(2) }
    ]), [encounterSummaryStats, isTypeBreakdown])
    
    const formattedEncounterCategoryStats = useMemo(() => ([
        { name: 'H&P / Consults', value: getEncounterCategoryCardValue(DashboardEncounterCategory.Admissions), color: '#5B9BD5', percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.Admissions).toFixed(2) },
        { name: 'Follow ups', value: getEncounterCategoryCardValue(DashboardEncounterCategory.FollowUps), color: '#4DB6AC', percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.FollowUps).toFixed(2) },
        { name: 'Behavioral', value: getEncounterCategoryCardValue(DashboardEncounterCategory.LCSW), color: '#A57DC2', percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.LCSW).toFixed(2) },
        { name: 'Discharges', value: getEncounterCategoryCardValue(DashboardEncounterCategory.Discharges), color: '#E57B8A', percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.Discharges).toFixed(2) },
        { name: 'AWV', value: getEncounterCategoryCardValue(DashboardEncounterCategory.AWV), color: '#F5B65C', percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.AWV).toFixed(2) },
        { name: 'CCM', value: getEncounterCategoryCardValue(DashboardEncounterCategory.CCM), color: '#E7D65E', percentage: getEncounterCategoryCardPercentage(DashboardEncounterCategory.CCM).toFixed(2) }
    ]), [encounterCategoryStats, isTypeBreakdown])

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

    const renderCenterText = (cx: number, cy: number) => {
        return (
            <>
                <circle 
                    cx={cx + 5}
                    cy={cy + 5}
                    r={50}
                    fill="#DDF6FF"
                    stroke="stroke"
                />
                <text
                    x={cx + 5}
                    y={cy - 20}
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{ fontSize: '14px'}}
                >
                    Total
                </text>
                <text
                    x={cx + 5}
                    y={cy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{ fontSize: '14px'}}
                >
                    Encounters
                </text>
                <text
                    x={cx + 5}
                    y={cy + 30}
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{ fontSize: '24px', fontWeight: 'bold' }}
                >
                    {formattedEncounterSummaryStats[0].value}
                </text>
            </>
        );
    }

    const filteredFormattedEncounterSummaryStats = formattedEncounterSummaryStats.filter(item => item.name !== "Total Encounters");
    const data = isTypeBreakdown ? formattedEncounterCategoryStats : filteredFormattedEncounterSummaryStats;
    const reversedData = [...data].reverse();

    const width = 300;
    const height = 300;
    const cx = width / 2;
    const cy = height / 2;

    return (
        <div>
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
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                
                <PieChart width={width} height={height}>
                    <Pie
                        data={reversedData}
                        cx={cx}
                        cy={cy}
                        labelLine={false}
                        outerRadius={120}
                        innerRadius={60}
                        fill="#8884d8"
                        dataKey="value"
                    >
                        {reversedData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    {renderCenterText(cx, cy)}
                    <Tooltip />
                </PieChart>
                <div style={{ marginLeft: '20px' }}>
                    {data.map((entry, index) => (
                        <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', border: '1px solid gray', padding: '10px 10px 10px 10px', backgroundColor: '#DDF6FF' }}>
                            <div style={{ width: '10px', height: '10px', borderRadius: '50%' ,backgroundColor: entry.color, marginRight: '10px' }}></div>
                            <div>{entry.name}: <strong>{entry.value}</strong> / {entry.percentage}%</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default PieChartGraph;