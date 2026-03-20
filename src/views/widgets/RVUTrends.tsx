import { CCard, CCardBody, CCardHeader, CProgress, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow } from "@coreui/react-pro";
import { t } from "i18next";
import { CChartBar } from '@coreui/react-chartjs'
import { calculatePercentage } from "../../helpers/GlobalHelper";

export default function RVUTrends() {
    const tableExample = [
        {
            period: 'October 2022',
            cases: 16,
            completed: 143,
            billed: 97,
            total: 256
        },
        {
            period: 'November 2022',
            cases: 55,
            completed: 246,
            billed: 389,
            total: 690
        },
        {
            period: 'December 2022',
            cases: 134,
            completed: 289,
            billed: 389,
            total: 812
        }
    ]

    const PercentageValue = (props: { value: number, total: number, color: string }) => {
        return (<>
            <div className="clearfix">
                <div className="float-start">
                    <strong>{props.value}</strong>
                </div>
                <div className="float-end">
                    <small className="text-medium-emphasis">{calculatePercentage(props.value, props.total)}%</small>
                </div>
            </div>
            <CProgress
                thin
                color={props.color}
                value={calculatePercentage(props.value, props.total)}
            />
        </>
        )
    }

    return <>
        <CCard style={{minHeight: '520px'}} className={"border"}>
            <CCardHeader className='fs-5 fw-semibold' style={{textAlign: 'center'}} >{t("home.rvu")}</CCardHeader>
            <CCardBody>
                <CChartBar
                height={65}
                    data={{
                        labels: tableExample.map(item => item.period),
                        datasets: [
                            {
                                label: 'Cases',
                                backgroundColor: '#8dbfde',
                                data: tableExample.map(item => item.cases),
                            },
                            {
                                label: 'Completed',
                                backgroundColor: '#107dac',
                                data: tableExample.map(item => item.completed),
                            },
                            {
                                label: 'Billed',
                                backgroundColor: '#365179',
                                data: tableExample.map(item => item.billed),
                            },
                            {
                                label: 'Total',
                                backgroundColor: '#1abcd7',
                                data: tableExample.map(item => item.total),
                            },
                        ],
                    }}
                    options={{plugins: {
                        legend: {
                          display: true,
                        },
                      }}}
                    type={'bar'}
                />
                <br />
                <CTable align="middle" className="mb-0 border" hover responsive>
                    <CTableHead color="light">
                        <CTableRow>
                            <CTableHeaderCell className="text-center">Period</CTableHeaderCell>
                            <CTableHeaderCell style={{ width: '25%' }} className="text-center">Cases</CTableHeaderCell>
                            <CTableHeaderCell style={{ width: '25%' }} className="text-center">Completed wRVUs</CTableHeaderCell>
                            <CTableHeaderCell style={{ width: '25%' }} className="text-center">Billed wRVUs</CTableHeaderCell>
                            <CTableHeaderCell className="text-center">Total</CTableHeaderCell>
                        </CTableRow>
                    </CTableHead>
                    <CTableBody>
                        {tableExample.map((item, index) => (
                            <CTableRow v-for="item in tableItems" key={index}>
                                <CTableDataCell className="text-center">
                                    {item.period}
                                </CTableDataCell>
                                <CTableDataCell className="text-center">
                                    <PercentageValue value={item.cases} total={item.total} color={'warning-gradient'} />
                                </CTableDataCell>
                                <CTableDataCell className="text-center">
                                    <PercentageValue value={item.completed} total={item.total} color={'#107dac'} />
                                </CTableDataCell>
                                <CTableDataCell className="text-center">
                                    <PercentageValue value={item.billed} total={item.total} color={'dark-gradient'} />
                                </CTableDataCell>
                                <CTableDataCell className="text-center">
                                    {item.total}
                                </CTableDataCell>
                            </CTableRow>
                        ))}
                    </CTableBody>
                </CTable>
            </CCardBody>
        </CCard>
    </>
}