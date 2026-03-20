import { memo, useEffect, useRef, useState } from 'react';
import moment from 'moment';
import { CListGroup, CRow, CCol } from "@coreui/react-pro";
import CIcon from "@coreui/icons-react";
import { cilCheckCircle, cisCheckCircle } from "@coreui/icons-pro"
import { PrescriptionInterface } from "services/DrFirstService";
import { DATE_FORMAT_PATIENT_CHART } from "constants/globalConstants";
import OverflowToolTip from "components/tooltip/OverflowTooltip";

const PrescriptionsTable = ({prescriptionItems}:{prescriptionItems: PrescriptionInterface[]}) => {
    const divRef = useRef<HTMLDivElement>(null);
    const [toolTipWidth, setToolTipWidth] = useState(0);
    useEffect(() => {
        if (divRef.current) {
            setToolTipWidth(divRef.current.clientWidth);
        }
    }, []);

    return (
        <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
            <CRow>
                <CCol
                    className="pt-2 pb-2 pad-left-20 chart-table-header"
                    xs={9}
                    md={9}
                    xl={9}
                >
                    <CRow xs={{ gutter: 1 }} md={{ gutter: 1 }} xl={{ gutter: 1 }}>
                        <CCol xs={1} md={1} xl={1}></CCol>
                        <CCol>Medication</CCol>
                    </CRow>
                </CCol>
                <CCol
                    className="pt-2 pb-2 chart-table-header"
                    xs={3}
                    md={3}
                    xl={3}
                >
                    Start Date
                </CCol>
            </CRow>
            {prescriptionItems?.map((item, i) => (
                <CRow  key={`prescription-${item.id}`}>
                    <CCol
                        className={`pt-1 pb-1 pad-left-20 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                        xs={9}
                        md={9}
                        xl={9}
                    >
                        <OverflowToolTip
                            title={
                                <div style={{ maxWidth: `${toolTipWidth - 20}px`}}>
                                    <CRow>
                                        <CCol className="tooltip-label">Direction: </CCol>
                                        <CCol className="tooltip-value">
                                            <span>{`${item.dose} ${item.doseUnit}`}</span>
                                        </CCol>
                                    </CRow>                                            
                                    <CRow>
                                        <CCol className="tooltip-label">Route: </CCol>
                                        <CCol className="tooltip-value">
                                            <span>{item.route}</span>
                                        </CCol>
                                    </CRow>
                                    <CRow>
                                        <CCol className="tooltip-label">Quantity: </CCol>
                                        <CCol className="tooltip-value">
                                            <span>{`${item.quantity} ${item.quantityUnit}`}</span>
                                        </CCol>
                                    </CRow>
                                    <CRow>
                                        <CCol className="tooltip-label">Duration: </CCol>
                                        <CCol className="tooltip-value">
                                            <span>{item.duration}</span>
                                        </CCol>
                                    </CRow>
                                    <CRow>
                                        <CCol className="tooltip-label">Prescriber: </CCol>
                                        <CCol className="tooltip-value">
                                            <span>{`${item.providerFirstName} ${item.provideLastname}`}</span>
                                        </CCol>
                                    </CRow>
                                    <CRow>
                                        <CCol className="tooltip-label">Pharmacy: </CCol>
                                        <CCol className="tooltip-value">
                                            <span>{`${item.pharmacyName}`}</span>
                                        </CCol>
                                    </CRow>
                                    <CRow>
                                        <CCol className="tooltip-label">Status: </CCol>
                                        <CCol className="tooltip-value">
                                            <span>{`${item.status}`}</span>
                                        </CCol>
                                    </CRow>
                                </div>
                            }
                            placement="bottom"
                            arrow
                        >
                            <div>
                                <CRow xs={{ gutter: 1 }} md={{ gutter: 1 }} xl={{ gutter: 1 }}>
                                    <CCol xs={1} md={1} xl={1}>
                                        {item.status === 'Completed' ? (
                                            <CIcon size="sm" icon={cisCheckCircle} style={{ color:"#33d9b3" }} />
                                        ) : (
                                            <CIcon size="sm" icon={cilCheckCircle} style={{ color:"#33d9b3" }} />
                                        )}
                                    </CCol>
                                    <CCol>
                                        <u>{item.drugDescription}</u>
                                    </CCol>
                                </CRow>
                            </div>
                        </OverflowToolTip>
                    </CCol>
                    <CCol
                        className={`pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                        xs={3}
                        md={3}
                        xl={3}
                    >
                        {item.createdDate ? moment.utc(item.createdDate).format(DATE_FORMAT_PATIENT_CHART) : ""}
                    </CCol>              
                </CRow>
            ))}
        </CListGroup>
    )
}

export default memo(PrescriptionsTable);