import { CCol, CForm, CFormInput, CFormLabel, CFormTextarea, CLoadingButton, CModal, CModalBody, CMultiSelect, CRow } from '@coreui/react-pro';
import { Option } from '@coreui/react-pro/dist/components/multi-select/CMultiSelect';
import { ModalFooter } from 'components/modals/ModalFooter';
import { ModalHeader } from 'components/modals/ModalHeader';
import { Severity } from 'components/notifications/GeneralSnackBar';
import { ProviderChatType } from 'constants/enums';
import { GlobalContext } from 'contexts/GlobalContext';
import { useService } from 'contexts/ServicesContext';
import { sortSelectOption } from 'helpers/GlobalHelper';
import { useMultiState } from 'hooks/useMultiState';
import { FormEvent, useContext, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';
import ProviderChatService, { TopicRequest } from 'services/ProviderChatService';
import { getErrorMessage } from 'utils/errorUtils';
import configData from '../../config.json';
import ReferenceService from 'services/ReferenceService';
import { messagingHelper } from 'views/messaging/MessagingHelper';


interface NewTopicModalProps {
    visible: boolean;
    setVisible: (value: boolean) => void;
    patientId?: string,
    facilityId?: string,
    forceRefresh?: () => void
}

function NewTopicModal({ visible, setVisible, patientId, facilityId, forceRefresh }: NewTopicModalProps) {
    const { t } = useTranslation();
    const messageInputRef = useRef<HTMLTextAreaElement>(null);
    const providerChatService = useService(ProviderChatService);
    const refService = useService(ReferenceService);
    const currentUser: any = useSelector((state: RootState) => state.auth.user);
    const globalInfo = useContext(GlobalContext);
    const topicType = ProviderChatType.TOPIC

    const initialState = {
        submitLoading: false,
        isSending: false,
        inputMessage: '',
        focus: false,
        title: '',
        providerOptions: [] as Option[],
        selectedProvider: [] as string[],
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
                title: componentState.title,
                type: topicType,
                patientId: patientId,
                facilityId: facilityId,
                description: componentState.inputMessage,
                participantIds: componentState.selectedProvider
            }
            const result = await providerChatService.createTopic(request);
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

    useEffect(() => {
        if (visible) {
            (async () => {
                const [providers, refSuffix] = await Promise.all([
                    facilityId && providerChatService.getProvidersByFacility(facilityId, ProviderChatType.TOPIC) || [],
                    refService.GetReferencesByTypeName(configData.REFERENCE_TYPES.SUFFIX),
                ])
                const providerOptions = providers.filter(p => p.userid !== currentUser.userid).map((provider) => ({
                    value: provider.userid,
                    label: `${provider.firstname} ${provider.lastname}${messagingHelper.getProviderSuffix(refSuffix, provider.suffix)}`,
                })).sort(sortSelectOption(`${currentUser.lastname}, ${currentUser.firstname}`));
                const options: Option[] = [];
                providerOptions.forEach((provider) => {
                    options.push({ value: provider.value, text: provider.label });
                })
                handleIndividualChange(options, 'providerOptions')
            })()
        }
    }, [visible, refService])

    return (
        <CModal size="lg" alignment="center" backdrop="static" visible={visible} onClose={handleClose}>
            <ModalHeader titleCode={'New Topic'} />
            {
                visible && <CForm className="row g-3 needs-validation mx-0" onSubmit={handleSubmit}>
                    <CModalBody>
                        <CRow className="g-3 mb-3">
                            <CCol md={12}>
                                <CFormLabel>Title*</CFormLabel>
                                <CFormInput
                                    type="text"
                                    value={componentState.title}
                                    maxLength={100}
                                    minLength={3}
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
                            <CCol md={12}>
                                <CFormLabel>Contributors</CFormLabel>
                                <CMultiSelect
                                    key={JSON.stringify(componentState.providerOptions)}
                                    onChange={(options) => handleIndividualChange(options.map(item => item.value as string), "selectedProvider")}
                                    defaultValue={componentState.selectedProvider}
                                    options={componentState.providerOptions}
                                    placeholder={'Select Provider'}
                                    optionsMaxHeight={300}
                                    id={"provider-select"}>
                                </CMultiSelect>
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
                                disabled={componentState.submitLoading}
                                className="btn-main ms-2"
                                type="submit"
                            >
                                {'Create'}
                            </CLoadingButton>
                        </>
                    </ModalFooter>
                </CForm>
            }
        </CModal>
    )
}

export default NewTopicModal