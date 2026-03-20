import { CCol, CForm, CFormInput, CFormLabel, CFormTextarea, CLoadingButton, CModal, CModalBody, CRow } from '@coreui/react-pro';
import { ModalFooter } from 'components/modals/ModalFooter';
import { ModalHeader } from 'components/modals/ModalHeader';
import { Severity } from 'components/notifications/GeneralSnackBar';
import { ProviderChatType } from 'constants/enums';
import { GlobalContext } from 'contexts/GlobalContext';
import { useService } from 'contexts/ServicesContext';
import { useMultiState } from 'hooks/useMultiState';
import { FormEvent, useContext, useRef } from 'react'
import { useTranslation } from 'react-i18next';
import ProviderChatService, { ChatItem, TopicRequest } from 'services/ProviderChatService';
import { getErrorMessage } from 'utils/errorUtils';


interface EditDicussionModalProps {
    visible: boolean;
    setVisible: (value: boolean) => void;
    item: ChatItem | undefined,
    description?: string,
    forceRefresh?: () => void
}

function EditDiscussionModal({ visible, setVisible, item, description, forceRefresh }: EditDicussionModalProps) {
    const { t } = useTranslation();

    const messageInputRef = useRef<HTMLTextAreaElement>(null);
    const providerChatService = useService(ProviderChatService);
    const globalInfo = useContext(GlobalContext);

    const initialState = {
        submitLoading: false,
        isSending: false,
        inputMessage: description,
        focus: false,
        title: item?.title,
    }


    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const handleCancel = () => {
        setVisible(false)
    }

    const handleClose = () => {
        setVisible(false)
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        handleIndividualChange(true, 'submitLoading');
        event.preventDefault();
        event.stopPropagation();
        try {
            handleIndividualChange(true, 'submitLoading');
            const request: TopicRequest = {
                title: componentState.title ?? '',
                type: item?.type,
                description: componentState.inputMessage ?? '',
                participantIds: [],
                id: item?.id
            }
            const result = await providerChatService.updateTopic(request);
            handleMultipleChange(initialState)
            if (result.status !== 200 && !result.succeeded) {
                handleIndividualChange(false, 'submitLoading');
                globalInfo?.setSeverityType(Severity.Error)
                globalInfo?.setNotificationMessage(getErrorMessage(result.errors))
            } else {
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('directMessaging.notifications.chatSendSuccessfully'))
            }
        } catch (err) {
            console.log(err);
        }
        setVisible(false)
        forceRefresh && forceRefresh()
        handleIndividualChange(false, 'submitLoading');
    }

    return (
        <CModal size="lg" alignment="center" backdrop="static" visible={visible} onClose={handleClose}>
            <ModalHeader titleCode={item?.type === ProviderChatType.STICKY_NOTE ? 'Edit Sticky Note' : "Edit Topic"} />
            {
                visible && <CForm className="row g-3 needs-validation mx-0" onSubmit={handleSubmit}>
                    <CModalBody>
                        <CRow className="g-3 mb-3">
                            <CCol md={12}>
                                <CFormLabel>Title*</CFormLabel>
                                <CFormInput
                                    type="text"
                                    value={componentState.title}
                                    maxLength={200}
                                    onChange={(e) => handleIndividualChange(e.target.value, 'title')}
                                    required
                                />
                            </CCol>
                            <CCol md={12}>
                                <CFormLabel>Description</CFormLabel>
                                <div className='message-input'>
                                    <div className={componentState.focus ? "message-input-container-focus" : "message-input-container"}>
                                        <CFormTextarea
                                            ref={messageInputRef}
                                            className={"message-input-area-normal"}
                                            autoComplete="false"
                                            onChange={(e) => handleIndividualChange(e.target.value, 'inputMessage')}
                                            id='messageInput'
                                            placeholder="Type a reply..."
                                            onFocus={e => handleIndividualChange(true, 'focus')}
                                            onBlur={e => handleIndividualChange(false, 'focus')}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    if (e.shiftKey) {
                                                    } else if (!componentState.isSending) {
                                                        e.preventDefault();
                                                    }
                                                }
                                            }}
                                            rows={1}
                                            value={componentState.inputMessage}
                                            maxLength={5000}
                                            required
                                        />
                                    </div>
                                </div>
                            </CCol>
                        </CRow>
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <CLoadingButton className="app-cancel-btn" onClick={handleCancel}>
                                {t('global.buttons.text.close')}
                            </CLoadingButton>
                            <CLoadingButton
                                loading={componentState.submitLoading}
                                className="btn-main ms-2"
                                type="submit"
                            >
                                {'Post'}
                            </CLoadingButton>
                        </>
                    </ModalFooter>
                </CForm>
            }
        </CModal>
    )
}

export default EditDiscussionModal