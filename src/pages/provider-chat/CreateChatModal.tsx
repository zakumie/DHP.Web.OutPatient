import { CCol, CForm, CFormLabel, CFormTextarea, CLoadingButton, CModal, CModalBody, CMultiSelect, CRow } from "@coreui/react-pro";
import { ModalHeader } from "components/modals/ModalHeader";
import { t } from "i18next";
import { IdentityError } from "helpers/ErrorsHelper";
import { useMultiState } from "hooks/useMultiState";
import { ChangeEvent, FormEvent, useContext, useEffect, useRef, useState } from "react";
import ErrorAlertsContainer from "components/containers/ErrorAlertsContainer";
import { ModalFooter } from "components/modals/ModalFooter";
import { providerChatService } from "../../services/ProviderChatService";
import { GlobalContext } from "contexts/GlobalContext";
import attachmenticon from '../../assets/images/provider-chat/attachment.svg'
import configData from '../../config.json';
import { Severity } from "components/notifications/GeneralSnackBar";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import { sortSelectOption } from "helpers/GlobalHelper";
import fileIcon from '../../assets/images/provider-chat/file.svg'
import { ProviderChatType } from "constants/enums";
import { messagingHelper } from "views/messaging/MessagingHelper";
import { useService } from "contexts/ServicesContext";
import ReferenceService from "services/ReferenceService";
export interface CreateChatModalProps {
    handleCloseModal: (objectReturn: any) => void,
    handleConversationCreateError?: (id: string|null) => void,
    providerPatient?: any,
    facilityId?: string,
    encounterId?: string,
    admissionId?: string
}
function CreateChatModal({handleCloseModal, handleConversationCreateError, providerPatient, facilityId, encounterId, admissionId}: CreateChatModalProps){
    const globalInfo = useContext(GlobalContext);
    const initialState = {
        newMail: false as boolean,
        validated: false as boolean,
        errors: [] as IdentityError[],
        isSubmitting: false as boolean,
        selectedProvider: [] as string[],
        isLoad: false,
        attachments: [] as File[],
        inputMessage: "" as string,
        providerOptions: [] as Option[],
      }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);
    const currentUser: any = useSelector((state: RootState) => state.auth.user);
    const messageInputRef = useRef<HTMLTextAreaElement>(null);
    const refService = useService(ReferenceService)
    const [focus, setFocus] = useState(false);
    useEffect(()=>{
      (async() => {
        const [providers, refSuffix] = await Promise.all([
            providerChatService.getProvidersByOrgId(currentUser.orgid, facilityId ?? ''),
            refService.GetReferencesByTypeName(configData.REFERENCE_TYPES.SUFFIX)
        ])
        const providerOptions = providers.filter(p=>p.userid !== currentUser.userid).map((provider) => ({
          value: provider.userid,
          label: `${provider.firstname} ${provider.lastname}${messagingHelper.getProviderSuffix(refSuffix, provider.suffix)}`,
        })).sort(sortSelectOption(`${currentUser.lastname}, ${currentUser.firstname}`));
        const options: Option[] = [];
                      providerOptions.forEach((provider) => {
                          options.push({ value: provider.value, text: provider.label});
                      })
        handleIndividualChange(options,"providerOptions");
      })()
    },[])
    const onCloseModal = (objectReturn?: any) =>{
        handleCloseModal(objectReturn);
    }
    const getTitle = (values: string[]) : string => {
      if(values.length === 1){
        return "";
      }
      let titles:any[] = [];
      values.forEach(value => {
        titles.push(componentState?.providerOptions?.find(p=>p.value === value)?.text?.replace(',', ''));
      })
      return titles.join(', ');
    }
    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        const form = event.currentTarget
        event.preventDefault();
        event.stopPropagation();
        if(componentState.selectedProvider.length === 0){
          const errors: IdentityError[] = [];
          errors.push({ description: 'Recipient is required'})
          handleIndividualChange(errors, "errors")
          return;
        }
        if(!componentState.inputMessage && componentState.attachments.length === 0){
          const errors: IdentityError[] = [];
          errors.push({ description: 'Message or Attachments is required'})
          handleIndividualChange(errors, "errors")
          return;
        }
        if (form.checkValidity()) {
          await submitForm();
        }
    }
    const submitForm = async ():Promise<void> => {
        const result = messagingHelper.isAttachmentSizeValid(componentState.attachments);
        handleIndividualChange(result.errors, "errors");
        if(!result.isNotExceed){          
          return;
        } else {
          handleIndividualChange(true,'isSubmitting');
          const attachments = [...(componentState.attachments.length ? componentState.attachments.map((file) => file) : [])
          ];
          const formData = new FormData();
          for (let i = 0; i < attachments.length; i++) {
            formData.append('Attachments', attachments[i] as File);
          }
          const { v4: uuidv4 } = require('uuid');
          const objectReturn = {
            id: uuidv4(),
            title: getTitle(componentState.selectedProvider),
            recipientId: componentState.selectedProvider,
            lastMessage:  componentState.inputMessage,
            unreadCount: 0,
            type: ProviderChatType.CHAT       
          }
          let messagePatient = '';
          if (providerPatient){
            formData.append("patientId", providerPatient.id);
          }
          if (facilityId){
            formData.append("facilityId", facilityId);
          }
          if (encounterId) {
            formData.append("encounterId", encounterId);
          }
          if (admissionId) {
            formData.append("admissionId", admissionId);
          }
          formData.append("Id", objectReturn.id);
          // formData.append("Title", getTitle(componentState.selectedProvider));
          formData.append("Type", objectReturn.type.toString())
          componentState.selectedProvider.forEach((recipientId) => {
            formData.append("RecipientIds", recipientId);
          });
          formData.append("Body", componentState.inputMessage + messagePatient);
          try{      
            const response = await providerChatService.createProviderChat(formData);          
            handleMultipleChange(initialState)
            objectReturn.id = response.entityid;
            handleCloseModal(objectReturn)
            handleIndividualChange(false,'isSubmitting');
            if (response.status !== 200 && !response.succeeded){
              globalInfo?.setSeverityType(Severity.Error)
              globalInfo?.setNotificationMessage(getErrorMessage(response.errors))
              if(handleConversationCreateError)
               handleConversationCreateError(response?.entityid)
            }else{
              globalInfo?.setSeverityType(Severity.Success)
              globalInfo?.setNotificationMessage(t('directMessaging.notifications.chatSendSuccessfully'))
            }
          }
          catch(e){
            console.log(e);
          }
        }        
    }  
    const getErrorMessage= (errors: any[]) => {
      return errors?.[0]?.description || "";
    }
    const onRecipientValueChange = (options: Option[]) => {
      handleIndividualChange(options.map(item => item.value as string), "selectedProvider");
    }
    const handleChangeMessage = (event: ChangeEvent<HTMLTextAreaElement>):void => {
      handleIndividualChange(event.target.value, "inputMessage");
    };
    const handleChangeAttachments = (event:ChangeEvent<HTMLInputElement>):void => {
      const { target: { files } } = event;
      if (files) {       
        const filesArray = [];
        for (let i = 0; i < files.length; i++) {
          if(configData.MAX_DIRECT_MESSAGING_ATTACHMENTS === filesArray.length){
            const errors: IdentityError[] = [];
            const opt = {
              maxFileAttachment: configData.MAX_DIRECT_MESSAGING_ATTACHMENTS.toString()
            }
            errors.push({ description: t('directMessaging.notifications.maxFileAttachment', opt) });
            handleIndividualChange(errors, "errors");
            event.target.value = '';
            return;
          }
          if(messagingHelper.isValidFile(files[0])){
            filesArray.push(files[i]);
          }          
        }
        handleIndividualChange(filesArray, "attachments");
        event.target.value = '';
      }
      messageInputRef.current?.focus();
    }
    const handleRemoveAttachment = (index: number) => {
      const prevAttachments = componentState.attachments.filter((_, i) => i !== index)
      handleIndividualChange(prevAttachments, "attachments");
    };
    const handleAttachmentClick = () => {
      document.getElementById('file-input-secure-conversation-model')?.click();
    };
    useEffect(()=>{
      const result = messagingHelper.isAttachmentSizeValid(componentState.attachments);
      handleIndividualChange(result.errors, "errors");     
    }, [componentState.attachments])
    return (
        <CModal unmountOnClose={true} size="lg" alignment="center" backdrop="static"  visible={true} className='feedback-modal' onClose={onCloseModal}>
          <ModalHeader titleCode="directMessaging.titleChat" />
          <CForm className="row g-3 needs-validation mx-0"  validated={componentState.validated} onSubmit={handleSubmit}>
            <CModalBody className="form-body">
              <CRow>
                <CCol md={12} className='text-align-left'>
                  <CFormLabel htmlFor='directmessaging-modal-recipient'>
                    {t('directMessaging.labels.toRecipient')}
                  </CFormLabel>
                  <CCol md={12}>
                      <CMultiSelect
                          key={JSON.stringify(componentState.providerOptions)}
                          onChange={onRecipientValueChange}
                          defaultValue={componentState.selectedProvider}
                          options={componentState.providerOptions}
                          placeholder={'Select Provider'}
                          optionsMaxHeight={300}
                          id={"provider-select"}>
                      </CMultiSelect>
                    </CCol>           
                </CCol>
              </CRow>
              <CRow>
                <CCol md={12}>  
                  <CRow>
                    <CCol md={12} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', }} >
                      <CFormLabel htmlFor="messageInput" style={{ display: 'flex', alignItems: 'center', margin: 0, fontSize: '14px', }}>
                        {t('feedback.labels.message')}
                      </CFormLabel>
                      <div style={{ display: 'flex', alignItems: 'center', }}>
                        <input
                          id="file-input-secure-conversation-model"
                          type="file"
                          multiple
                          style={{ display: 'none' }}
                          accept=".png, .jpg, .jpeg, .bmp, .xls, .xlsx, .csv, .pdf, .ppt, .pptx, .doc, .docx, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document, .xml"
                          onChange={handleChangeAttachments}
                        />
                        <img
                          src={attachmenticon}
                          style={{ height: 20, cursor: 'pointer', }}
                          className="secure-conversation-attachment"
                          alt="attachment"
                          onClick={handleAttachmentClick}
                        />
                      </div>
                    </CCol>
                  </CRow>                  
                  <CRow >
                    <CCol md={12}>
                    <div className="message-input">   
                      <div className={focus ? "message-input-container-focus" : "message-input-container"}>
                        {componentState.attachments.length > 0 && (                    
                          <div className="attachments-container">
                            <ul>
                              {componentState.attachments.map((file, index) => (
                                <li key={index} className="attachment-item">
                                  <img style={{ marginRight: 10, marginLeft: 5 }} src={fileIcon} />
                                  <span>{file.name}</span>
                                  <button type='button' onClick={() => handleRemoveAttachment(index)}>✕</button>
                                </li>
                              ))}
                            </ul>
                            <button type='button' onClick={() => { handleIndividualChange([], "attachments");}} className="close-quote">✕</button>
                          </div>            
                          )}                          
                          <CFormTextarea
                              ref={messageInputRef}
                              className={(componentState.attachments.length > 0)  ? "message-input-area-reply" : "message-input-area-normal"}
                              autoComplete="false"
                              onChange={handleChangeMessage}
                              id='messageInput'
                              placeholder="Type a reply..."
                              onFocus={e => {setFocus(true)}}
                              onBlur={e => {setFocus(false)}}
                              style={{paddingRight:100}}
                              rows={1}
                              value={componentState.inputMessage}
                              maxLength={5000}
                            />
                        </div>           
                    </div>
                    </CCol>
                  </CRow>                            
                </CCol>
              </CRow>
              <ErrorAlertsContainer errors={componentState.errors} />
            </CModalBody>
            <ModalFooter>
              <>
                <CLoadingButton className="provider-send-button-cancel" type="button" onClick={onCloseModal}>{"Cancel"}</CLoadingButton>
                <CLoadingButton className="provider-send-button-send" type="submit" disabled={componentState.isSubmitting} loading={componentState.isSubmitting}>{"Send"}</CLoadingButton>
              </>          
            </ModalFooter>
          </CForm>
        </CModal>
    )
}
export default CreateChatModal;
