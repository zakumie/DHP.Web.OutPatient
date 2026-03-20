import { BarGraph } from "./BarGraph";
import { SorterIcon, useSortData } from "modules/data/data";
import { LineGraph } from "./LineGraph";
import { ChangeEvent, useMemo } from "react";
import { HeatMap } from "./HeatMap";
import { CFormSwitch, CSpinner } from "@coreui/react-pro";
import { LabelDetail } from "services/OperationService";

export enum ChartType {
    BAR,
    LINE,
    HEATMAP
}

interface GraphContainerProps {
    header: string;
    chartType: ChartType
    data: LabelDetail[]
    isLoading: boolean
    toggleValue?: boolean
    toggleText?: string
    onChangeToggle?: (e: ChangeEvent<HTMLInputElement>) => void 
    xAxis?: string;
    yAxis?: string;
    sortable?: boolean;
    sortByLabel?: boolean;
    graphClickableFn?: (...args: any[]) => void;
    countType?: string;
}

export const GraphContainer = ({header, chartType, data, isLoading, toggleValue, toggleText, onChangeToggle, xAxis, yAxis, sortable, sortByLabel, graphClickableFn, countType}: GraphContainerProps) => {

    const { sortState, handleSortStateDirectionChange } = useSortData({
        "graphSortDirection": 0
    })

    const sortedData = useMemo(() => {
        return [...data].sort((a, b) => {
            if (sortByLabel) {
                return sortState.graphSortDirection
            }
            const aSum = a.detail.map(el => el.value).reduce((sum, num) => sum + num, 0)
            const bSum = b.detail.map(el => el.value).reduce((sum, num) => sum + num, 0)
            return (aSum - bSum) * sortState.graphSortDirection
        })
    }, [data, sortState.graphSortDirection, sortByLabel])

    return (
        <div>
            <div className="d-flex align-items-center justify-content-between pb-2">
                <b>{header}</b> {sortable && <div onClick={() => handleSortStateDirectionChange("graphSortDirection")} data-testid="sortericon"><SorterIcon sorter={sortState.graphSortDirection}/></div>}
                {
                   toggleValue !== undefined && toggleText && onChangeToggle && <CFormSwitch checked={toggleValue} onChange={onChangeToggle} label={toggleText} id={`graphContainer${toggleText}`}/>
                }
            </div>
            {
                isLoading ? <CSpinner data-testid="graphContainerSpinner" color="primary" variant="grow" size="sm"/> : 
                chartType === ChartType.BAR ? <BarGraph data={sortedData} xAxis={xAxis} yAxis={yAxis} onClick={graphClickableFn}/> :
                chartType === ChartType.LINE ? <LineGraph data={data} onClick={graphClickableFn} countType={countType}/> :
                chartType === ChartType.HEATMAP ? <HeatMap data={data}/> :
                <></>
            }
        </div>
    )

}