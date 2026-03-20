import { useRef, useEffect, useState, CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import moment from 'moment';
import { CDropdownToggle, CDropdownMenu, CDropdownItem, CDropdown, CRow, CCol, CSpinner } from "@coreui/react-pro";
import { Grid } from "@mui/material";
import { TableTitle } from "../TableTitle";
import { ColumnWrapper } from "../ColumnWrapper";
import { TPatientAILabPanelType } from 'services/PatientLabResultService';
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { useCheckUserPermission } from 'hooks/useCheckUserPermission';
import { DATE_FORMAT_PATIENT_CHART, DATASOURCE_AARISTA_HEALTH_GORILLA } from "constants/globalConstants";
import aiAarista from 'assets/images/aari/aiAarista.svg'

type TAILabTableHeaderProps = {
    panelTypes: TPatientAILabPanelType[],
    selectedPanelType: TPatientAILabPanelType,
    healthGorillaId?: number | null,
    setSelectedPanelTypes: (panels:TPatientAILabPanelType[]) => void,
    toggleOutSourceDataOpened: () => void;
    loading: boolean
}

const AILabTableHeader = ({
    panelTypes,
    selectedPanelType,
    healthGorillaId,
    setSelectedPanelTypes,
    toggleOutSourceDataOpened,
    loading
}: TAILabTableHeaderProps) => {
    const { t } = useTranslation();
    const ddRef = useRef<HTMLDivElement>(null);
    const canFetchHIE = useCheckUserPermission('FETCH_HIE');
    const canViewHIE = useCheckUserPermission('VIEW_HIE');
    const canHIE = canFetchHIE || canViewHIE;

    const [show, setShow] = useState<boolean>(false);
    const [styleAttr, setStyleAttr] = useState<CSSProperties>({maxHeight: 'auto'});

    useEffect(() => {
        if(!show) return;
        const labsTableHeight = document?.getElementById('patient-chart-labs-table')?.offsetHeight;
        const radsTableHeight = document?.getElementById('patient-chart-radiology-table')?.offsetHeight;
        const styleAttr:CSSProperties = { maxHeight: labsTableHeight && radsTableHeight ? `${labsTableHeight + (radsTableHeight / 2)}px` : 'auto' }
        setStyleAttr(styleAttr)
    },[show]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ddRef.current && !ddRef.current.contains(event.target as Node)) {
                setShow(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [ddRef]);

    const onToggleDropDown = () => setShow(show => !show)
    const onSelect = (panel:TPatientAILabPanelType) => {
        setSelectedPanelTypes([panel])
        setShow(false);
    }

    return (
        <>
            <CRow className="d-flex align-items-center justify-content-between">
                <CCol xs={2} md={2} xl={2}>
                    <TableTitle
                        title={t('patient.chart.labs')}
                        actions={<img className='ms-1' src={aiAarista} alt="Aarista AI"/>} />
                </CCol>
                <CCol className="d-flex justify-content-end align-items-center labs-dropdown" xs={10} md={10} xl={10}>
                    {(!loading && !panelTypes.length) && (
                        <div className='text-end w-100 fw-bold me-2'>
                            No Lab Panels to Display
                        </div>
                    )}
                    {/* {(canHIE && healthGorillaId) && (
                        <CCol className="d-inline-flex flex-row-reverse">
                            <HealthGorillaDataButton onClick={toggleOutSourceDataOpened}/>
                        </CCol>
                    )} */}
                    {Boolean(panelTypes.length) && (
                        <CDropdown ref={ddRef} variant="dropdown" className="mw-100 mx-auto mt-0 me-0 float-right" visible={show}>
                            <CDropdownToggle
                                onClick={onToggleDropDown}
                                color="secondary"
                                className="chart-table-dropdown-toggle mw-100 p-2 border app-form-input text-truncate"
                            >{selectedPanelType?.panelType}</CDropdownToggle>
                            <CDropdownMenu>
                                <div className='labs-panels-dropdown-scroll-wrapper' style={styleAttr}>
                                    {panelTypes.map((panel:TPatientAILabPanelType) => {
                                        return (
                                            <CDropdownItem
                                                key={`dropdown-${panel.panelType}`}
                                                onClick={() => onSelect(panel)}
                                            >
                                                <div className='d-flex justify-content-between'>
                                                    <span>{panel.panelType}</span>
                                                    <span className='ms-2'>{moment.utc(panel.issuedDateTime).format(DATE_FORMAT_PATIENT_CHART)}</span>
                                                </div>
                                            </CDropdownItem> 
                                        )
                                    })}
                                </div>
                            </CDropdownMenu>
                        </CDropdown>
                    )}
                    {loading && <CSpinner size="sm" color="primary" aria-hidden="true" className='ms-2 mt-2 mb-2' />}
                </CCol>
            </CRow>
            <Grid item xl={12} md={12} xs={12}>
                <ColumnWrapper width={"100%"} color="#107DAC">
                    <div className="column-wrapper-label">
                        {selectedPanelType?.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA ? (
                            <OverflowToolTip
                                title={`${t('healthgorilla.tooltips.informationexchange')}`}
                                placement="right"
                                arrow
                            >
                                <span className="table-background-light">{selectedPanelType?.panelType}&nbsp;&nbsp;</span>
                            </OverflowToolTip>
                        ) : (
                            <span className="table-background-light">{selectedPanelType?.panelType}&nbsp;&nbsp;</span>
                        )}
                    </div>
                </ColumnWrapper>
            </Grid>
        </>
    )
}

export default AILabTableHeader;