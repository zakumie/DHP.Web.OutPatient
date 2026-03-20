import { useContext, useEffect, FormEvent, ChangeEvent, memo, useMemo, useRef } from 'react';
import { useSelector } from "react-redux";
import { t } from "i18next";
// style libraries
import {
  CCol,
  CForm,
  CModal,
  CModalBody,
  CFormLabel,
  CRow,
} from "@coreui/react-pro";
import AttachFileIcon from '@mui/icons-material/AttachFile';
// context
import { GlobalContext } from "../../../contexts/GlobalContext";
// types
import { ScreenshotType } from '../hooks/useScreenshot';
// components
import { SelectOption } from '../../../components/form/SelectControl';
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import CurrentDateTime from '../../../components/datetime/CurrentDateTime'
// services
import FeedbackService from "../../../services/FeedbackService";
import OrganizationService from "../../../services/OrganizationService";
import ReferenceService, { Reference } from "../../../services/ReferenceService";
// helpers and configs
import { useMultiState } from "../../../hooks/useMultiState";
import { GenericResult, IdentityError } from "../../../helpers/ErrorsHelper";
import { dataURLtoFile } from '../../../utils/fileUtils';
import configData from '../../../config.json';
import moment from 'moment';
import { getLocalTimeZoneAbbreviation } from 'helpers/GlobalHelper';
import { getUserClaimValueOrDefault } from 'helpers/UserHelper';
import { userSelector } from 'selectors/rootSelectors';
import { SelectDropdown } from 'components/dropdown/SelectDropdown';
import { SecondaryButton } from 'components/buttons/SecondaryButton';
import { PrimaryLoadingButton } from 'components/buttons/PrimaryButton';
import { InputFieldTag } from 'components/tags/InputFieldTag';
import { ClientSource } from 'constants/enums';
import { useService } from 'contexts/ServicesContext';

interface FeedbackModalInterface {
  screenshot: ScreenshotType,
  onClose: () => void,
  visible: boolean
}

export default memo(function FeedbackModal({ onClose, screenshot, visible }: FeedbackModalInterface) {
  // to get user emai and name
  const user = useSelector(userSelector);
  const orgId = sessionStorage.getItem("sorgid");
  const showScreenshot = useMemo(() => !getUserClaimValueOrDefault<boolean>(user.claims, "disable_automatic_feedback_screen_capture"), [user.claims])

  // to display the message after submit
  const globalInfo = useContext(GlobalContext);
  const organizationService = useService(OrganizationService);
  const referenceService = useService(ReferenceService);
  const feedbackService = useService(FeedbackService);

  // state
  const initialState = {
    validated: false as boolean,
    errors: [] as IdentityError[],
    organization: "" as string,
    subjectOptions: [] as SelectOption[],
    subjectRefId: "" as string,
    message: "" as string,
    attachments: [] as File[],
    isSubmitting: false as boolean,
    subject: ""
  }

  const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.preventDefault()
    e.stopPropagation()
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const newAttachments = [...componentState.attachments, file]
      handleIndividualChange(newAttachments, "attachments")
    }
  };

  // fetch data
  useEffect(() => {
    const fetchData = async () => {
      const [subjectTypeRef, organization] = await Promise.all([
        referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.FEEDBACK_SUBJECT),
        user.organizationpairs.some(o => o.key === orgId) ? user.organizationpairs.find(o => o.key === orgId)?.value : (await organizationService.GetOrganizationById(orgId!)).name
      ])
      const subjectOptions = subjectTypeRef.sort((a, b) => a.orderby! - b.orderby!).map(({ value, id }: Reference):SelectOption => ({label: value, value: `${id}` }))
      
      handleMultipleChange({
        organization: organization,
        subjectOptions: subjectOptions,
        subjectRefId: (subjectOptions?.[8]?.value ?? '') as string // Question option set as default
       })
    }
    if (orgId && visible) {
      fetchData()
    }
  }, [orgId, handleMultipleChange, visible, organizationService, referenceService])

  // validation
  const isValid = ():boolean => {
    const validationErrors: IdentityError[] = [];
    if ((componentState.message??"") === "") {
        validationErrors.push({description: t('feedback.notifications.messagerequired')})
    }
    handleIndividualChange(validationErrors, "errors");
    return validationErrors.length === 0;
  }

  // submit
  const sendFeedback = async () => {
    handleIndividualChange(true,'isSubmitting');
    const screenshotFile = dataURLtoFile(screenshot, 'screenshot.jpeg');
    const attachments = [...(screenshotFile ? [screenshotFile] : []), ...componentState.attachments];
    const freshDeskData = new FormData();
    for (let i = 0; i < attachments.length; i++) {
      freshDeskData.append('Attachments', attachments[i] as File);
    }
    const date = new Date()
    // Fresh Desk Data
    freshDeskData.append("SubjectRefId", componentState.subjectRefId)
    freshDeskData.append("Message", componentState.message)
    freshDeskData.append("Subject", componentState.subject)
    freshDeskData.append("OrgName", componentState.organization)
    freshDeskData.append("SourceRefId", ClientSource.Web.toString())
    // Issue Date
    const issueDate = `${moment().format("LLL")} ${getLocalTimeZoneAbbreviation(date)}`
    freshDeskData.append("IssueDate", issueDate)
    const freshDeskResult: GenericResult = await feedbackService.CreateFreshDeskTicket(freshDeskData);

    handleIndividualChange(false,'isSubmitting');
    if (freshDeskResult.succeeded) {
      globalInfo?.setSeverityType(Severity.Success)
      globalInfo?.setNotificationMessage(t('feedback.notifications.confirmsending'))
      handleCloseModal()
      handleMultipleChange({
        validated: false,
        errors: [],
        subjectRefId: "",
        message: "",
        attachments: [],
        subject: ""
      })
    } else {
      if (freshDeskResult.errors) {
        handleIndividualChange(freshDeskResult.errors, "errors")
      }
      handleIndividualChange(false, "validated")
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget
    event.preventDefault();
    event.stopPropagation();
    if (form.checkValidity() && isValid()) {
      await sendFeedback();
    }
  }

  const handleChangeMessage = (event: ChangeEvent<HTMLTextAreaElement>):void => {
    handleIndividualChange(event.target.value, "message");
  };

  const handleCloseModal = ():void => onClose();
  
  const removeFile = (title: string) => {
    handleIndividualChange(componentState.attachments.filter(({name}) => name !== title), "attachments")
  }

  return (
    <CModal unmountOnClose={true} size="lg" alignment="center" backdrop="static" visible={visible} className='feedback-modal' onClose={handleCloseModal}>
      <ModalHeader titleCode="feedback.modals.title" />
      <CForm className="row g-3 needs-validation mx-0" validated={componentState.validated} onSubmit={handleSubmit}>
        <CModalBody className="form-body">
          <CRow className='mb-2'>
            <CCol md={4}>
              <CFormLabel htmlFor='feedback-modal-name'>
                <b>Name: {user.firstname} {user.lastname}</b>
              </CFormLabel>
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor='feedback-modal-email'>
                <b>{t('feedback.labels.email')}: {user.email}</b>
              </CFormLabel>
            </CCol>
          </CRow>
          <CRow className='mb-2'>
            <CCol md={4}>
              <CFormLabel htmlFor='feedback-modal-facility'>
                <b>{t('feedback.labels.facility')}: {componentState.organization}</b>
              </CFormLabel>
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor='feedback-modal-datetime'>
                <b>{t('feedback.labels.currentdatetime')}: <CurrentDateTime component='span'/></b>
              </CFormLabel>
            </CCol>
          </CRow>
          <CRow className='mb-2'>
            <CCol md={4}>
              <CFormLabel htmlFor='feedbackCategorySelection'>
                {t('feedback.labels.category')}
              </CFormLabel>
              <SelectDropdown value={componentState.subjectRefId} onChange={e => handleIndividualChange(e.target.value, "subjectRefId")} id="feedbackCategorySelection">
                {
                  componentState.subjectOptions.map((subjectOption, index) => (
                    <option key={index} value={subjectOption.value!}>{subjectOption.label!}</option>
                  ))
                }
              </SelectDropdown>
            </CCol>
            <CCol md={8}>
              <CFormLabel htmlFor='feedbackSubjectInput'>
                {t('feedback.labels.subject')}
              </CFormLabel>
              <input  
                required
                className='macro-text-area'
                autoComplete="false"
                onChange={e => handleIndividualChange(e.target.value, "subject")}
                id='feedbackSubjectInput'
                value={componentState.subject}
                maxLength={255}
              />
            </CCol>
          </CRow>
          <CRow className='mb-2'>
            <CCol md={12}>
              <CFormLabel htmlFor='feedbackMessageInput'>
                {t('feedback.labels.message')}
              </CFormLabel>
              <textarea
                required
                className='macro-text-area'
                onChange={handleChangeMessage}
                id='feedbackMessageInput'
                value={componentState.message}
                maxLength={2000}
                rows={9}
              />
            </CCol>
          </CRow>
          <CRow>
            <CCol xs={12} className='d-flex align-items-center' style={{ gap: "8px" }}>
              <SecondaryButton onClick={handleClick} disabled={componentState.attachments.length >= configData.MAX_FEEDBACK_ATTACHMENTS} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <AttachFileIcon sx={{ width: "12px", height: "12px" }} />
                Add attachment 
              </SecondaryButton>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              <div>Authorized files: .xls, .xlsx, .csv, .png, .jpg, .jpeg, .bmp, .pdf, .docx, .ppt</div>
            </CCol>
          </CRow>
          <CRow className={`mt-2${componentState.errors && ' mb-2'}`}>
            <CCol md={12}>
              <div className='d-flex' style={{ gap: "12px" }}>
                {
                  (showScreenshot && [{name: "screenshot.png"}] || []).concat(componentState.attachments).map((attachment, index) => (
                    <InputFieldTag key={index} title={attachment.name} clearable={!(showScreenshot && index === 0)} removeTag={!(showScreenshot && index === 0) ? name => removeFile(name) : undefined}/>
                  ))
                }
              </div>
              {
                showScreenshot && <div className='mt-2'>{t('feedback.labels.automatic_screen_capture_disclaimer')}</div>
              }
            </CCol>
          </CRow>
          <ErrorAlertsContainer errors={componentState.errors} />
        </CModalBody>
        <ModalFooter>
          <PrimaryLoadingButton
            type="submit"
            disabled={componentState.isSubmitting}
            loading={componentState.isSubmitting}
          >
            {t('global.buttons.text.submit')}
          </PrimaryLoadingButton>
        </ModalFooter>
      </CForm>
    </CModal>
  )
})
