import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CCard, CCardBody, CCol, CRow, CTabContent, CTabPane } from "@coreui/react-pro";
import { t } from "i18next";

import PersonService, { PersonModel } from "../../services/PersonService";
import ReferenceService, { Reference } from "../../services/ReferenceService";
import PatientAddress from "../../views/patient/Address";
import Communication from "../../views/patient/Communication";
import Contact from "../../views/patient/Contact";
import Insurance from "../../views/patient/Insurance";
import Detail from "../../views/patient/Detail";
import { HasUserPermission } from "../../helpers/GlobalHelper";
import { PatientHeader } from "../../views/patient/PatientHeader";
import { Identification } from "../../views/patient/Identification";
import { AppTabs, NewTabs } from "../../components/tabs/AppTabs";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import Spinner from "../../components/loader/Spinner";
import configData from '../../config.json'
import '../../scss/_patient.scss';
 
function PatientProfile(props: { patientId?: string, orgId?: string }) {
    const { id = props.patientId } = useParams()
    const { orgId = props.orgId } = useParams()
    const [activeTab, setActiveTab] = useState(1);
    const [references, setReferences] = useState<Reference[]>();
    const [patient, setPatient] = useState<any>();
    const [contacts, setContacts] = useState<any[]>([]);
    const [isReferenceLoading, setReferenceLoading] = useState(false);
    const [isContactLoading, setContactLoading] = useState(false);
    const [isPtientLoading, setPatientLoading] = useState(false);
    const globalInfo = useGlobalContext();
    const personService = new PersonService();
    const referencesService = new ReferenceService();

    const fetchReferences = async () => {
        setReferenceLoading(true);
        const references = await referencesService.GetReferences()
        setReferences(references)
        setReferenceLoading(false);
    }

    const fetchContacts = async (id: string) => {
        setContactLoading(true);
        const response = await personService.getContactByPerson(id)
        const data = response.data.filter((contact: any) => contact.isDeleted != true);
        setContacts(data)
        setContactLoading(false);
    }

    useEffect(() => {
        if (id) {
            fetchReferences()
            fetchContacts(id);
            getPatientDetail(id)
        }
    }, [id])

    useEffect(() => {
        if (isPtientLoading || isReferenceLoading || isContactLoading) {
            if (!document.getElementById("overlay")) {
                var div = document.createElement("div");
                div.className += "overlay";
                div.id = "overlay"
                document.body.appendChild(div);
            }            
        } else {
            var overlayDiv = document.getElementById("overlay");
            if (overlayDiv)
                document.body.removeChild(overlayDiv);
        }
    }, [isPtientLoading, isReferenceLoading, isContactLoading])

    const getPatientDetail = async (id: string):Promise<PersonModel> => {
        setPatientLoading(true);
        const response = await personService.getPatientDetail(id);
        setPatient(response.data);
        setPatientLoading(false);
        return response.data;
    }

    const changeActiveTab = (index: number) => {
        setActiveTab(index);
    }

    const tabLabels = [
        t('patient.tabs.patientDetail'),
        t('patient.tabs.address'),
        t('patient.tabs.communication'),
        t('patient.tabs.contact'),
        t('patient.tabs.insurance'),
        t('patient.tabs.identification')
    ]
    const tabs = NewTabs(tabLabels, changeActiveTab)

    return (
        <CCard className="min-vh-100-calc">
            <CCardBody>
            {  (HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions) || HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions)) ?
                <CRow>
                    {
                        isReferenceLoading || isPtientLoading || isContactLoading ?
                        <Spinner /> :
                        <></>
                    }
                    <CCol xs={12}>
                        <CCard>
                            <CCardBody>
                                <PatientHeader orgId={orgId} currentTab="Profile" providedPatientId={id!} providedPatient={patient} />
                                <AppTabs tabsClassName="tabs" activeValue={activeTab} tabs={tabs} />
                                <CCol xs={12}>
                                    {
                                        references &&
                                        <CTabContent>
                                            <CTabPane role="tabpanel" aria-labelledby="general-tab" visible={activeTab === 1}>
                                                {(patient) ? <Detail references={references} getPatientDetail={getPatientDetail} patient={patient} orgId={orgId}/> : null}
                                            </CTabPane>
                                            <CTabPane role="tabpanel" aria-labelledby="privacy-tab" visible={activeTab === 2}>
                                                {(patient && id  && activeTab === 2) ? <PatientAddress references={references} personId={id} /> : null}
                                            </CTabPane>
                                            <CTabPane role="tabpanel" aria-labelledby="preferences-tab" visible={activeTab === 3}>
                                                {(patient && id  && activeTab === 3) ? <Communication references={references} personId={id} patient={patient}/> : null}
                                            </CTabPane>
                                            <CTabPane role="tabpanel" aria-labelledby="password-tab" visible={activeTab === 4}>
                                                {(patient && id  && activeTab === 4) ? <Contact orgId={props.orgId} personContacts={contacts} references={references} personId={id} refreshContact={fetchContacts} patient={patient} /> : null}
                                            </CTabPane>
                                            <CTabPane role="tabpanel" aria-labelledby="languages-and-regions-tab" visible={activeTab === 5}>
                                                {(patient && activeTab === 5) ? <Insurance patient={patient} personContacts={contacts} references={references} getPatientDetail={getPatientDetail}/> : null}
                                            </CTabPane>
                                            <CTabPane role="tabpanel" aria-labelledby="identification-tab" visible={activeTab === 6}>
                                                {(patient && activeTab === 6) ? <Identification patient={patient} references={references}/> : null}
                                            </CTabPane>
                                        </CTabContent>
                                    }
                                </CCol>                           
                            </CCardBody>
                        </CCard>
                    </CCol>
                </CRow> : null }
            </CCardBody>
        </CCard>
    );
}

export default PatientProfile;
