import { CSSProperties, useEffect, useMemo, useRef, useState } from "react"
import { Chart } from 'chart.js';
import { CCard, CCardBody, CCol, CFormSelect, CRow, CSpinner, CTooltip } from "@coreui/react-pro";
import { CardHeader, DashboardLabel } from "../WidgetStyledComponents";
import moment from "moment";
import enablechevron from 'assets/images/dashboards/enablechevron.png'
import disablechevron from 'assets/images/dashboards/disablechevron.png'
import { SelectOption } from "components/form/SelectControl";
import { DashboardDateType, LabelDetail } from "services/OperationService";
import { monthNumberToShortenedString } from "constants/globalConstants";
import { Checkbox, FormControl, ListItemText, MenuItem, Select, SelectChangeEvent } from "@mui/material";

export const useDashboardGraph = (totals: Record<string, any>, isCollapsed: boolean) => {

    const graphRef = useRef<Chart>(null)
    const stepTransition = isCollapsed ? 12 : 6
    const [start, setStart] = useState(Object.keys(totals).length - stepTransition)
    const [offset, setOffset] = useState("")

    useEffect(() => {
        setStart(Object.keys(totals).length - stepTransition)
    }, [totals, isCollapsed])

    useEffect(() => {
        if (graphRef.current) {
            setOffset(`${graphRef.current.scales["y"].width - 15}px`)
        }
    }, [graphRef.current, isCollapsed])

    const handleBackChevronClick = () => setStart(start => start - 1)
    const handleForwardChevronClick = () => setStart(start => start + 1)

    return {
        graphRef,
        start,
        offset,
        stepTransition,
        handleBackChevronClick,
        handleForwardChevronClick
    }

}

interface DashboardGraphProps {
    title: string;
    isLoading: boolean;
    offset: string;
    children: JSX.Element;
    start: number;
    stepTransition: number;
    handleBackChevronClick: () => void;
    handleForwardChevronClick: () => void;
    updateStartDate: (date: Date) => void;
    updateBreakdownType?: (breakdownType: DashboardDateType) => void;
    totals: Record<string, any>;
    startDate: string;
    isDashboardLoading: boolean;
    graphStyle?: CSSProperties;
    dateType?: DashboardDateType;
    disableBreakDownSelector?: boolean;
}

export const DashboardGraph = ({
    title, 
    isLoading, 
    offset, 
    children, 
    start, 
    stepTransition, 
    handleBackChevronClick, 
    handleForwardChevronClick, 
    updateStartDate, 
    updateBreakdownType, 
    totals, 
    startDate, 
    isDashboardLoading, 
    graphStyle, 
    dateType,
    disableBreakDownSelector,
}: DashboardGraphProps) => {

    const formatDate = (date: string) => {
        if (dateType === DashboardDateType.CurrentWeek) {
            return date.substring(0, 5)
        } else if (dateType === DashboardDateType.CurrentMonth) {
            const extractedMonth = Number(date.substring(0, 2))
            return monthNumberToShortenedString[extractedMonth]
        } else {
            return ""
        }
    }

    const getDateRange = (date: string) => {
        if (dateType === DashboardDateType.CurrentWeek) {
            return `${moment(date).format("MM/DD/YY")} - ${moment(date).endOf("week").format("MM/DD/YY")}`
        } else if (dateType === DashboardDateType.CurrentMonth) {
            return `${moment(date).format("MM/DD/YY")} - ${moment(date).endOf("month").format("MM/DD/YY")}`
        } else {
            return ""
        }
    }

    return (
        <CCard className="d-flex flex-row me-0" style={{ margin: '5px', ...graphStyle }}>
            <CCardBody className="w-100" style={{ padding: 5 }}>
                <CRow>
                    <CCol xs={12}>
                        <CardHeader style={{
                            display:'flex',
                            justifyContent:'space-between',
                            }}>
                            <div style={{
                                display: 'flex',
                                }}>{title}
                            </div>
                            <div style={{display:'flex'}}>
                                <DashboardLabel>Breakdown Type:</DashboardLabel>
                                <div>
                                    <CFormSelect
                                        options={[
                                            { label: "12 Months", value: "month", },
                                            { label: "12 Weeks", value: "week", },
                                        ]}
                                        value={dateType === DashboardDateType.CurrentMonth ? 'month' : 'week'}
                                        onChange={event => {
                                            if(updateBreakdownType && event.target.value) {
                                                updateBreakdownType(event.target.value === 'month' ? 
                                                    DashboardDateType.CurrentMonth :
                                                    DashboardDateType.CurrentWeek
                                                    );
                                            }
                                        }}
                                        style={{ 
                                            paddingTop: "5px", 
                                            paddingBottom: "5px", 
                                            marginRight: "5px",
                                            fontSize: "10px",
                                            // display:'flex'
                                        }}
                                        disabled={disableBreakDownSelector}
                                        />
                                </div>
                            </div>
                        </CardHeader>
                    </CCol>
                </CRow>
                <CRow className="w-100" style={{ margin: 0, padding: 0, borderRadius: '5px' }}>
                    <CCol xs={12} className="m-0 pe-0">
                        <div style={{ backgroundColor: '#fff' }}>
                            {
                                isLoading ?
                                <CSpinner color="primary" variant="grow" size="sm"/> :
                                <>
                                    {children}
                                    {
                                        offset.length > 0 &&
                                        <div style={{ width: `calc(100% + ${offset})` }} className="mt-1 d-flex flex-row">
                                            {
                                                start !== 0 ? 
                                                <img src={enablechevron} style={{ padding: "5px 0", cursor: "pointer" }} onClick={handleBackChevronClick}/> :
                                                <img src={disablechevron} style={{ padding: "5px 0", transform: "rotate(180deg)" }}/>
                                            }
                                            <div className="w-100 d-flex flex-row text-center" style={{ marginLeft: offset }}>
                                                {
                                                    Object.keys(totals).slice(start, start + stepTransition).map(total => (
                                                        <div 
                                                            style={{ 
                                                                fontWeight: total === startDate ? 700 : "inherit", 
                                                                color: total === startDate ? "#2890B8" : "inherit", 
                                                                backgroundColor: total === startDate ? "#DDF6FF" : "#F5F6F7"
                                                            }}
                                                            className={`rvu-graph-date${isDashboardLoading ? "" : "-clickable"}`}
                                                            onClick={isDashboardLoading ? undefined : () => updateStartDate(moment(total).toDate())}
                                                        >
                                                            <CTooltip content={getDateRange(total)}>
                                                                <span>{formatDate(total)}</span>
                                                            </CTooltip>
                                                        </div>
                                                    ))
                                                }
                                            </div>
                                            {
                                                start !== Object.keys(totals).length - stepTransition ?
                                                <img src={enablechevron} style={{ transform: "rotate(180deg)", padding: "5px 0", cursor: "pointer" }} onClick={handleForwardChevronClick}/> :
                                                <img src={disablechevron} style={{ padding: "5px 0" }}/>
                                            }
                                        </div>
                                    }
                                </>
                            }
                        </div>
                    </CCol>
                </CRow>
            </CCardBody>
        </CCard>
    )

}

export const useDashboardCollapse = (isCollapsedSessionStorageKey: string) => {

    const isCollapsedSessionStorageValue = sessionStorage.getItem(isCollapsedSessionStorageKey)
    const [isCollapsed, setIsCollapsed] = useState(isCollapsedSessionStorageValue ? isCollapsedSessionStorageValue === "true" : true)

    const toggleIsCollapsed = () => {
        sessionStorage.setItem(isCollapsedSessionStorageKey, JSON.stringify(!isCollapsed))
        setIsCollapsed(!isCollapsed)
    }

    return {
        isCollapsed,
        toggleIsCollapsed
    }

}

export const useFilterRTHData = (selectedCareTypeFilter: string[], rthData: LabelDetail[]) => {
    
    const filteredRTHData = useMemo(() => {
        return rthData.map(data => ({
            ...data,
            detail: data.detail.filter(({key}) => selectedCareTypeFilter.includes(key.toUpperCase()))
        }))
    }, [selectedCareTypeFilter, rthData])

    return filteredRTHData;

}

interface MUIMultiSelectProps {
    options: SelectOption[];
    selectedOptions: string[];
    setSelectedOptions: (options: string[]) => void;
    disabled?: boolean;
    fullWidth?: boolean;
    height?: string;
    selectMarginTop?: string;
}

export const MUIMultiSelect = ({options, selectedOptions, setSelectedOptions, disabled, fullWidth, height = "20px", selectMarginTop = "5px"}: MUIMultiSelectProps) => {

    const handleChange = (event: SelectChangeEvent<typeof selectedOptions>) => {
        const {
            target: { value },
        } = event;
        setSelectedOptions(typeof value === 'string' ? value.split(',') : value)
    }

    return (
        <div className={fullWidth ? "w-100" : ""} style={{ marginTop: "1px" }}>
            <FormControl size="small" fullWidth hiddenLabel>
                <Select
                    displayEmpty
                    aria-label="Test Label"
                    onChange={handleChange}
                    renderValue={(selected) => (<span>{selected.length} item(s) selected</span>)}
                    inputProps={{ 'aria-label': 'Without label' }}
                    multiple
                    style={{width: "100%", height: height, marginTop: selectMarginTop, paddingBottom: "3px"}}
                    value={selectedOptions}
                    disabled={disabled}
                    sx={{
                        fontSize: "12px",
                        "& fieldset": {
                            borderColor: "#D9D9D9",
                        },
                        "& span": {
                            marginTop: "-2.5px"
                        },
                        "& svg": {
                            height: "19.25px"
                        }
                    }}          
                >
                    {options.map((option) => (
                        <MenuItem
                            key={option.value!}
                            value={option.value!}
                            disabled={disabled}
                            sx={{
                                fontSize: "12px"
                            }}
                        >
                            <Checkbox size="small" checked={selectedOptions.includes(option.value!)}/>
                            <ListItemText primary={option.label!}/>
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
        </div>
    )

}

export const truncateString = (string: string, length: number) => {
    if (string.length <= length) {
        return string
    }
    return string.substring(0, length - 3) + "..."
}

export const useIsDashboardLoading = (isLoadingBools: boolean[]) => {

    const [isDashboardLoading, setIsDashboardLoading] = useState(false)

    useEffect(() => {
        setIsDashboardLoading(isLoadingBools.some(Boolean))
    }, [isLoadingBools])

    return isDashboardLoading

}
