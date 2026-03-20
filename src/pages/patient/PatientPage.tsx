import { memo, useState, useMemo, useEffect } from 'react';
import { useParams } from "react-router-dom";
import { t } from "i18next";

import { CCard, CCardBody, CCol, CRow, CSpinner, CTabContent, CTabPane, CTooltip } from "@coreui/react-pro";

import PatientChartBody from "../../views/patient/patientChartBody";
import PatientDetailsTab from "../../views/patient/PatientDetailsTab";
import Header from "../../views/patient/Header";
import Spinner from "../../components/loader/Spinner";
import { AppTabs, NewTabs } from "../../components/tabs/AppTabs";

import { usePatientPageFetch, usePatientIsHospice } from '../../hooks/usePatientData';
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { HasUserPermission } from "../../helpers/GlobalHelper";
import configData from '../../config.json';

import '../../scss/_patient.scss';
import { useCurrentUser } from "modules/current-user";
import { Encounter } from 'services/EncounterService';
import CIcon from '@coreui/icons-react';
import { cilExclamationCircle, cisCheckCircle } from '@coreui/icons-pro';
import { LogScreen } from 'services/AuditLogService';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';
import { ConditionDetectionTab } from 'views/patient/ConditionDetection/ConditionDetectionTab';
import { useCheckUserPermission } from 'hooks/useCheckUserPermission';
import { Avatar, Badge } from '@mui/material';
import { useService } from 'contexts/ServicesContext';
import ConditionDetectionService from 'services/ConditionDetectionService';
import { useMacros } from 'views/macros/hooks/useMacros';
import { writeAuditLog } from 'helpers/LogHelper';
import { Admission } from 'services/AdmissionService';
import DiscussionTab from 'views/patient/DiscussionTab';
import ProviderChatService, { ChatMessage, PatientTopicItem } from 'services/ProviderChatService';
import { ProviderChatType } from 'constants/enums';
import { useProviderChatContext } from 'pages/provider-chat/ProviderChatContext';
import { userSelector } from 'selectors/userSelectors';
import { Organization } from 'services/OrganizationService';

const PatientPage = (props: { patientId?: string, orgId?: string, openedTab?: number }) => {
  const { id = props.patientId } = useParams()
  const { orgId = props.orgId } = useParams()
  const globalInfo = useGlobalContext();
  const [activeTab, setActiveTab] = useState<number>(props.openedTab ?? 1);
  const [encounterData, setEncounterData] = useState<Encounter[] | undefined>([]);
  const userOrgId = useCurrentUser().orgid;
  const { initMacros } = useMacros()
  const connectedUser = useSelector((state: RootState) => state.auth.user);

  const hasConditionDetectionPermission = useCheckUserPermission("CONDITION_DETECTION")
  const [newConditionCount, setNewConditionCount] = useState(0)
  const [newDiscussionCount, setNewDiscussionCount] = useState<string[]>([])
  const [admission, setAdmission] = useState<Admission | undefined>(undefined)  
  const [organization, setOrganization] = useState<Organization | undefined>(undefined)  
  const conditionDetectionService = useService(ConditionDetectionService)
  const { signalRconnection } = useProviderChatContext();
  const [providerChatMessageReceived, setProviderChatMessageReceived] = useState<any>(undefined)
  const [createTopicReceived, setCreateTopicReceived] = useState<any>(undefined)
  const [messageMarkRead, setMessageMarkRead] = useState<any>(undefined)
  const [notificationDeletedReceived, setNotificationDeletedReceived] = useState<any>(undefined)
  const [removeContributorRecieved, setRemoveContributorRecieved] = useState<any>(undefined)
  const [addContributorRecieved, setAddContributorRecieved] = useState<any>(undefined)
  const user = useSelector(userSelector);

  useEffect(() => {
    const getNewConditionCount = async () => {
      if (id) {
        const newCount = await conditionDetectionService.GetNewConditionsCount(id)
        setNewConditionCount(newCount)
      }
    }
    if (hasConditionDetectionPermission) {
      getNewConditionCount()
    }
  }, [hasConditionDetectionPermission, id, conditionDetectionService])

  useEffect(() => {
    const getNewDiscussionCount = async () => {
      if (id) {
        const providerChatService = new ProviderChatService();
        const response = await providerChatService.getListPatientTopics(1, 100, '', [ProviderChatType.TOPIC.toString(), ProviderChatType.STICKY_NOTE.toString()], id, orgId);
        const topicPatientItems: PatientTopicItem[] = response.data
        const unreadTopic = topicPatientItems.flatMap(x => x.topics).filter(t => t.type === ProviderChatType.TOPIC && (t.unreadCount ?? 0) > 0).map(p => { return p.conversationId; });
        const unreadStickyNote = topicPatientItems.flatMap(x => x.topics).filter(t => t.type === ProviderChatType.STICKY_NOTE && (t.recipientIds.includes(user.userid) ? 0 : 1) > 0).map(p => { return p.conversationId; });
        setNewDiscussionCount([...unreadTopic, ...unreadStickyNote]);
      }
    }
    getNewDiscussionCount()
  }, [orgId, id])

  const {
    references,
    providedPatient = props.openedTab === 1 ? { id } : undefined,
    isReferenceLoading,
    isPatientLoading,
    getPatientDetail,
    fetchReferences,
    resetPatientPageData,
    renderKey
  } = usePatientPageFetch();
 
  const tabs = useMemo(() => {
    const tabLabels = [
      t('patient.tabs.patientChart'),
      t('patient.tabs.patientDetail'),
      <span>{t('patient.tabs.cqm')}
        <CTooltip
          content={
            <div style={{ alignItems: 'left' }}>
              <span><CIcon size="sm" icon={cisCheckCircle} style={{ color: "#33d9b3", backgroundColor: "#fff", margin: "4px 4px 0", borderRadius: "50%" }} />
                {t('patient.cqm.performanceMet')}</span>
              <br />
              <span><CIcon size="sm" icon={cisCheckCircle} style={{ color: "#ed6c02", backgroundColor: "#fff", margin: "4px 4px 0", borderRadius: "50%" }} />
                {t('patient.cqm.performanceNotMet')}</span>
              <br />
              <span><CIcon size="sm" icon={cilExclamationCircle} style={{ color: "red", backgroundColor: "#fff", margin: "4px 4px 0", borderRadius: "50%" }} />
                {t('patient.cqm.notAnswered')}</span>
            </div>
          }
          placement="bottom"
        >
          <CIcon size="sm" icon={cilExclamationCircle} style={{ color: "red", marginLeft: "5px" }} />
        </CTooltip>
      </span>,
      ...(hasConditionDetectionPermission ? [<div style={{ display: "flex", gap: "8px" }}>{t('patient.tabs.conditionDetection')}{newConditionCount > 0 && <Avatar sx={{ width: "16px", height: "16px", fontSize: "12px", backgroundColor: "#FF0000" }}>{newConditionCount}</Avatar>}</div>] : []),
      newDiscussionCount.length > 0 ? <div style={{ display: "flex", width: "6rem", }}>
        {t('patient.tabs.discussions')}
        <Badge badgeContent={newDiscussionCount.length <= 99 ? newDiscussionCount.length : '99+'} color="error" style={{ marginTop: "8px", marginLeft: "15px" }}/>
      </div> :
        <span>{t('patient.tabs.discussions')}</span>
    ]
    const changeActiveTab = (index: number) => {
      setActiveTab(index);
    }
    return NewTabs(tabLabels, changeActiveTab);
  }, [hasConditionDetectionPermission, newConditionCount, newDiscussionCount.length, ])

  useEffect(() => {
    if (activeTab && id && activeTab < 3) {
      fetchReferences()
    }
  }, [activeTab, fetchReferences])

  useEffect(() => {
    if (id) getPatientDetail(id);
  }, [id, getPatientDetail])

  useEffect(() => {
    initMacros()
  }, [initMacros])

  useEffect(() => {
    if (messageMarkRead) {
      switch (messageMarkRead.type) {
        case 0:
          break;
        case 1:
        case 2:
          if (messageMarkRead.recipientRead === user.userid && messageMarkRead.patientId === id && messageMarkRead.facilityId === orgId) {
            let values : string[] = [];
            if (messageMarkRead.isRead){
              values = newDiscussionCount.filter(p => p !== messageMarkRead.id);
            } else{
              values = newDiscussionCount.includes(messageMarkRead.id)
              ? newDiscussionCount
              : [...newDiscussionCount, messageMarkRead.id];
            }
            
            setNewDiscussionCount(values);
            setMessageMarkRead(null);
          }
          break;
      }
    }
  }, [messageMarkRead])

  useEffect(() => {
    if (createTopicReceived) {
      switch (createTopicReceived.Topic.type) {
        case 0:
          break;
        case 1:
          const contacts : any[]= createTopicReceived.Topic.contacts;
          if (createTopicReceived.patientId === id && createTopicReceived.facilityId === orgId && contacts.filter(p=>p.isDelete !== true).some(p=>p.id === user.userid) && createTopicReceived.Topic.createdBy !== user.userid) {
            const values = [createTopicReceived.Topic.id, ...newDiscussionCount];
            setNewDiscussionCount(values);
          }
          setCreateTopicReceived(null);
          break;
        case 2:
          if (createTopicReceived.patientId === id && createTopicReceived.facilityId === orgId && createTopicReceived.Topic.createdBy !== user.userid) {
            const values = [createTopicReceived.Topic.id, ...newDiscussionCount];
            setNewDiscussionCount(values);
          }
          setCreateTopicReceived(null);
          break;
      }
    }
  }, [createTopicReceived])
  useEffect(() => {
    if (providerChatMessageReceived) {
      switch (providerChatMessageReceived.type) {
        case 0:
          break;
        case 1:
        case 2:
          if (providerChatMessageReceived.providerChatPatientId === id && providerChatMessageReceived.providerChatFacilityId === orgId && providerChatMessageReceived.createdBy !== user.userid) {
            const values = newDiscussionCount.includes(providerChatMessageReceived.providerChatId)
              ? newDiscussionCount
              : [...newDiscussionCount, providerChatMessageReceived.providerChatId];
            setNewDiscussionCount(values);
          }
          setProviderChatMessageReceived(null);
          break;
      }
    }
  }, [providerChatMessageReceived])

  useEffect(()=>{
    if (notificationDeletedReceived){
      switch (notificationDeletedReceived.type) {
        case 0:
          break;
        case 1:
        case 2:
          if (notificationDeletedReceived.patientId === id && notificationDeletedReceived.facilityId === orgId) {
            const values = newDiscussionCount.filter(p => p !== notificationDeletedReceived.id);
            setNewDiscussionCount(values);
          }
          break;
      }
    }
  }, [notificationDeletedReceived])

  useEffect(()=>{
    if (removeContributorRecieved && removeContributorRecieved.patientId === id && removeContributorRecieved.facilityId === orgId){
      const values = newDiscussionCount.filter(p => p !== removeContributorRecieved.conversationId);
      setNewDiscussionCount(values);
    }
  }, [removeContributorRecieved])

  useEffect(()=>{
    if (addContributorRecieved && addContributorRecieved.patientId === id && addContributorRecieved.facilityId === orgId && addContributorRecieved.hasUnread){
      const index = newDiscussionCount.findIndex(p => p === addContributorRecieved.conversationId);
      if(index === -1){
        const values = [...newDiscussionCount, addContributorRecieved.conversationId];
        setNewDiscussionCount(values);
      }
    }
  }, [addContributorRecieved])

  useEffect(() => {
    const writeLog = async () => {
      const orgId = sessionStorage.getItem("sorgid");
      if (!orgId) return;
      let screenToLog: string | undefined;

      switch (activeTab) {
        case 1:
          screenToLog = LogScreen.PatientChart;
          break;
        case 2:
          screenToLog = LogScreen.PatientDetails;
          break;
        default:
          screenToLog = undefined;
      }
      if (screenToLog) {
        await writeAuditLog({
          userId: connectedUser.userid,
          userEmail: connectedUser.email,
          facilityId: orgId,
          patientId: props.patientId,
          screen: screenToLog
        });
      }
    };
    writeLog();
  }, [activeTab]);

  useEffect(() => {
    if (!signalRconnection) return;
    signalRconnection?.on("ProviderChatMessageReceived", (message) => {
      const obj = JSON.parse(message);
      if (obj) {
        setProviderChatMessageReceived(obj);
      }
    });
    signalRconnection?.on("CreateTopic", (message) => {
      const obj = JSON.parse(message);
      setCreateTopicReceived(obj)
    })
    signalRconnection?.on("MarkReadChatMessage", (message) => {
      const obj = JSON.parse(message);
      setMessageMarkRead(obj);
    })
    signalRconnection?.on("NotificationDeleted", (message) => {
      const obj = JSON.parse(message);
      setNotificationDeletedReceived(obj);
    })
    signalRconnection?.on("RemoveContributor", (message) => {
        const obj = JSON.parse(message);
        setRemoveContributorRecieved(obj);
    });
    signalRconnection?.on("AddContributor", (message) => {
        const obj = JSON.parse(message);
        setAddContributorRecieved(obj);
    });
  }, [signalRconnection]);

  return (
    <CCard className="min-vh-100-calc scroll-wrapper">
      <CCardBody>
        {(HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions)
          || HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions))
          ? (
            <CRow>
              {isReferenceLoading || isPatientLoading ? <Spinner /> : <></>}
              {
                references && (
                  <CCol xs={12}>
                    <Header
                      orgId={orgId}
                      providedPatientId={id!}
                      providedPatient={providedPatient}
                      references={references!}
                      getPatientDetail={getPatientDetail}
                      resetPatientPageData={resetPatientPageData}
                      setAdmission={setAdmission}
                      setOrganization={setOrganization}
                    />
                    <AppTabs labeluppercase={false} tabsClassName="patient-tabs" activeValue={activeTab} tabs={tabs} />
                    <CTabContent>
                      <CTabPane role="tabpanel" aria-labelledby="general-tab" visible={activeTab === 1}>
                        {(providedPatient) ?
                          <PatientChartBody
                            key={renderKey}
                            patientId={id}
                            orgId={orgId}
                            patient={providedPatient}
                            setEncounterData={setEncounterData}
                            admission={admission}
                            dataLookupEnabledByOrg={organization?.isDataLookup}
                            aiLabsEnabledByOrg={organization?.isAILabResult}
                          />
                        : null}
                      </CTabPane>
                      <CTabPane role="tabpanel" aria-labelledby="privacy-tab" visible={activeTab === 2}>
                        {(providedPatient && activeTab === 2) ? (
                          <PatientDetailsTab
                            references={references!}
                            patient={providedPatient}
                            id={id}
                            getPatientDetail={getPatientDetail}
                            orgId={orgId}
                            admissionDate={admission?.admissionDate}
                          />
                        ) : null}
                      </CTabPane>
                      {
                        hasConditionDetectionPermission &&
                        <CTabPane role='tabpanel' aria-labelledby='condition-detection-tab' visible={activeTab === 4}>
                          {
                            (providedPatient && activeTab === 4 && id) ?
                              <ConditionDetectionTab patientId={id} setNewConditionCount={setNewConditionCount} /> :
                              null
                          }
                        </CTabPane>
                      }
                      <CTabPane role="tabpanel" aria-labelledby="general-tab" visible={activeTab === (hasConditionDetectionPermission ? 5 : 4)}>
                        {(providedPatient && activeTab === (hasConditionDetectionPermission ? 5 : 4) && id) ?
                          <DiscussionTab patientId={id} orgId={orgId} />
                          : null}
                      </CTabPane>
                    </CTabContent>
                  </CCol>
                )
              }
            </CRow>
          ) : null
        }
      </CCardBody>
    </CCard>
  )
}

export default memo(PatientPage)
