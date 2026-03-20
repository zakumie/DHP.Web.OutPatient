import { CCard, CCardBody, CCol, CRow } from "@coreui/react-pro";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { HasUserPermission } from "../../helpers/GlobalHelper";
import '../../scss/_patient.scss';
import configData from '../../config.json'
import { PatientHeader } from "../../views/patient/PatientHeader";
import { AppTabs, NewTabs } from "../../components/tabs/AppTabs"; 
import PatientChartBody from "../../views/patient/patientChartBody";
import { useGlobalContext } from "../../hooks/useCustomContexts";

function PatientChart(props: { patientId?: string, orgId?: string }) {
    const { id = props.patientId } = useParams()
    const { orgId = props.orgId } = useParams()
    const [activeTab] = useState(1);
    const globalInfo = useGlobalContext();
    const tabLabels = [
        "Patient Chart"
    ]
    const tabs = NewTabs(tabLabels)

    return (
        <CCard className="min-vh-100-calc">
            <CCardBody>
            {  (HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions) || HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions)) ?
                <CRow>
                    <CCol xs={12}>
                        <CCard>
                            <CCardBody>
                                <PatientHeader orgId={orgId} currentTab="Chart" providedPatientId={id!}/>
                                <AppTabs tabsClassName="header-tabs-caps" activeValue={activeTab} tabs={tabs} />
                                <PatientChartBody patientId={id} orgId={orgId}/>
                            </CCardBody>
                        </CCard>
                    </CCol>
                </CRow> : null }
            </CCardBody>
        </CCard>
    );
}

export default PatientChart;
