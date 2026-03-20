import { useState, CSSProperties, useEffect, useRef } from 'react';
import moment from 'moment';
import { CDropdownToggle, CDropdownMenu, CDropdownItem, CDropdown, CCol, CRow } from "@coreui/react-pro";
import { PatientLabPanel } from "services/PatientLabResultService";
import HealthGorillaDataButton from "components/healthGorilla/buttons/HealthGorillaDataButton";
import { HasUserPermission } from "helpers/GlobalHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import { DATE_FORMAT_PATIENT_CHART } from "constants/globalConstants";
import configData from 'config.json';
import { TableTitle } from '../TableTitle';
import { t } from 'i18next';

type TLabTableHeaderProps = {
    panels: PatientLabPanel[],
    selectedPanel: PatientLabPanel | null,
    setSelectedPanel: (panel:PatientLabPanel) => void,
    toggleOutSourceDataOpened?: () => void;
    healthGorillaId?: number | null;
    isAILabsSupported: boolean
}

const LabTableHeader = ({
    panels,
    selectedPanel,
    setSelectedPanel,
    toggleOutSourceDataOpened,
    healthGorillaId,
    isAILabsSupported
}:TLabTableHeaderProps) => {
    const globalContext = useGlobalContext();
    const canFetchHIE = HasUserPermission(configData.PERMISSIONS.FETCH_HIE, globalContext?.Permissions) || HasUserPermission(configData.PERMISSIONS.VIEW_HIE, globalContext?.Permissions);
    const ddRef = useRef<HTMLDivElement>(null);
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
    const onSelect = (panel:PatientLabPanel) => {
        setSelectedPanel(panel)
        setShow(false);
    }

    return (
        <CRow className="d-flex align-items-center justify-content-between">
            <CCol xs={1} md={1} xl={1}>
                <TableTitle title={t('patient.chart.labs')}/>
            </CCol>
            <CCol className="d-flex justify-content-end align-items-center labs-dropdown" xs={11} md={11} xl={11}>
                {(canFetchHIE && healthGorillaId) && (
                    <div style={{ marginLeft: '-5px' }}>
                        <HealthGorillaDataButton onClick={toggleOutSourceDataOpened ? toggleOutSourceDataOpened : () => {} }/>
                    </div>
                )}
                {(!panels.length) ? (
                    <div className="ms-2 mt-2 mb-2 fw-bold">
                        No Labs
                    </div>
                ) : (
                    <CDropdown ref={ddRef} variant="dropdown" className="mx-auto mt-0 me-0 float-right" visible={show} style={{ maxWidth: isAILabsSupported ? '50%' : '100%'}}>
                        <CDropdownToggle
                            onClick={onToggleDropDown}
                            color="secondary"
                            className="chart-table-dropdown-toggle mw-100 p-2 border app-form-input text-truncate"
                        >{selectedPanel?.panelName}</CDropdownToggle>
                        <CDropdownMenu>
                            <div className='labs-panels-dropdown-scroll-wrapper' style={styleAttr}>
                                {panels.map((panel:PatientLabPanel) => {
                                    return (
                                        <CDropdownItem
                                            key={`dropdown-${panel.panelName}`}
                                            onClick={() => onSelect(panel)}
                                        >
                                            <div className='d-flex justify-content-between'>
                                                <span>{panel.panelName}</span>
                                                <span className='ms-2'>{moment.utc(panel.issuedDateTime).format(DATE_FORMAT_PATIENT_CHART)}</span>
                                            </div>
                                        </CDropdownItem> 
                                    )
                                })}
                            </div>
                        </CDropdownMenu>
                    </CDropdown>
                )}
            </CCol>
        </CRow>
    )
}

export default LabTableHeader;
