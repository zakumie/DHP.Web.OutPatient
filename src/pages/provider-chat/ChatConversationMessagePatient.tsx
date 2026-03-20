import { ChatMessage} from "services/ProviderChatService";
import { RootState } from "reducers";
import { useSelector } from "react-redux";
import configData from '../../config.json'
import { useContext, useMemo } from "react";
import moment from "moment";
import { GlobalContext } from "contexts/GlobalContext";
import { RedirectToNote, RedirectToPatient } from "helpers/MenuHelper";
import { t } from "i18next";
import { KeyValuePair } from "services/AdministrationService";

export interface ChatConversationMessagePatientProps{
    message: ChatMessage  
}
function ChatConversationMessagePatient({message}: ChatConversationMessagePatientProps){
    const userSelector = (state: RootState) => state.auth.user;
    const user = useSelector(userSelector);    
    const globalInfo = useContext(GlobalContext);
    const claims = user?.claims;
    const dateFormat = useMemo(
      () => user?.claims?.find((claim: any) => claim.key === "date_format")?.value || configData.DEFAULT_DATE_FORMAT,
      [user]
    );   
    const OpenPatitent = (message: ChatMessage) => {
        if(message.admission?.personOrg.person.id){
          const organizationpair: KeyValuePair = {
            key: message.admission?.personOrg.org?.id,
            value: message.admission?.personOrg.org?.name
          };
          RedirectToPatient(
            message.admission?.personOrg.person.id,
            organizationpair!,
            message.admission?.personOrg.person.firstname!,
            message.admission?.personOrg.person.lastname!,
            claims,
            globalInfo,
            "chart",
            "patient/Chart",
            "PatientChart"
          );        
        }
    }
    const OpenNote = (message: ChatMessage) =>{
          if(message.admission?.personOrg.person.id){
            RedirectToNote(
              claims,
              message.encounter.id,
              message.encounter.encounterTypeRefId.toString(),
              message.admission?.personOrg.person.firstname!,
              message.admission?.personOrg.person.lastname!,
              message.admission?.personOrg.person.lastname!,
              globalInfo
            )
          }
    }
    const getPatientName = (message: ChatMessage) =>{
      if (message.admission?.personOrg.person?.middlename){
        return `${message.admission?.personOrg.person?.firstname}, ${message.admission?.personOrg.person?.middlename}, ${message.admission?.personOrg.person?.lastname}`
      }
      return `${message.admission?.personOrg.person?.firstname}, ${message.admission?.personOrg.person?.lastname}`
    }
    if (!message) return null;    
    return (
        <div className="patient">
          <span className="patient-row" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e9e8e8', paddingBottom: '4px', marginBottom: '4px', marginTop: '10px' }}>
            <span style={{ textAlign: 'start', color:"#888" }}>{t('directMessaging.labels.facility')}:</span>
            <span style={{ textAlign: 'end' }}>{message.admission?.personOrg.org?.name}</span>
          </span>
          <span className="patient-row" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e9e8e8', paddingBottom: '4px', marginBottom: '4px' }}>
            <span style={{ textAlign: 'start', color:"#888" }}>{t('directMessaging.labels.patientName')}:</span>
            <span style={{ textAlign: 'end' }}>
              <a
                href="#"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  OpenPatitent(message);
                }}
              >
                {getPatientName(message).toUpperCase()}
              </a>
            </span>
          </span>
          {message.encounter ? <span
            className="patient-row"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #e9e8e8',
              paddingBottom: '4px',
              marginBottom: '4px',
            }}
          >
            <span style={{ fontWeight: 'normal', color:"#888" }}>DOB:</span>
            <span>{moment(message.admission?.personOrg.person.dob).format(dateFormat).toString()}</span>
            <span style={{ fontWeight: 'normal', marginLeft: '16px', color:"#888" }}>{t('directMessaging.labels.admitted')}:</span>
            <span>{moment(message.admission?.admissionDate).format(dateFormat).toString()}</span>
            {message.encounter &&(
              <><span style={{ fontWeight: 'normal', marginLeft: '16px', color: "#888" }}>DOS:</span>
                <span>{moment(message.encounter?.dos).format(dateFormat).toString()}</span>
              </>)}
          </span> : <span
            className="patient-row"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: '4px',
              marginBottom: '4px',
            }}
          >
            <span style={{ fontWeight: 'normal', color:"#888" }}>DOB:</span>
            <span>{moment(message.admission?.personOrg.person?.dob).format(dateFormat).toString()}</span>
            <span style={{ fontWeight: 'normal', marginLeft: '16px', color:"#888" }}>{t('directMessaging.labels.admitted')}:</span>
            <span>{moment(message.admission?.admissionDate).format(dateFormat).toString()}</span>
            {message.encounter &&(
              <><span style={{ fontWeight: 'normal', marginLeft: '16px', color: "#888" }}>DOS:</span>
                <span>{moment(message.encounter?.dos).format(dateFormat).toString()}</span>
              </>)}
          </span>}
          {message.encounter && <span className="patient-row" style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '4px', marginBottom: '4px' }}>
              <span style={{ textAlign: 'start', color:"#888", marginRight: 4 }}>{t('directMessaging.labels.encounter')}:</span>
              <span style={{ textAlign: 'end'}}>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    OpenNote(message);
                  }}
                >
                  {message.encounter?.encounterTypeRef?.value}
                </a>
              </span>
            </span>}
        </div>
      );
}
export default ChatConversationMessagePatient;