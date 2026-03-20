
import { CLoadingButton } from '@coreui/react-pro'

import { useMultiState } from 'hooks/useMultiState';
import { ProviderChatView } from 'constants/enums';
import ProviderChatService, { ChatItem, ChatMessage, MessagesPagingModel, PatientTopicItem } from 'services/ProviderChatService';
import { useEffect, useLayoutEffect } from 'react';
import debounce from "@mui/material/utils/debounce";
import { useService } from 'contexts/ServicesContext';
import { RedirectToPatient } from 'helpers/MenuHelper';
import { KeyValuePair } from 'services/AdministrationService';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';
import { useGlobalContext } from 'hooks/useCustomContexts';
import NewStickyNoteModal from './NewStickyNoteModal';
import ListStickyNotes from './ListStickyNotes';

interface PatientTopicsProps {
    patientTopicItem?: PatientTopicItem
    handleClickTopic: (topicId: string) => void
    topicDetail: ChatItem | null
    goBack: () => void
    forceRefresh: () => void,
    topicMessageReceived: ChatMessage | null,
    view: ProviderChatView
}

function PatientStickyNotes({ patientTopicItem, handleClickTopic, topicDetail, goBack, forceRefresh, topicMessageReceived, view }: PatientTopicsProps) {

    const pageSize = 50;
    const user = useSelector((state: RootState) => state.auth.user);
    const claims = user?.claims;
    const globalInfo = useGlobalContext();

    const initialState = {
        showModal: false,
        secureTopicMessages: [] as ChatMessage[],
        messagesPaging: { nextPage: 1, pageSize: pageSize, hasMoreData: true } as MessagesPagingModel,
        isLoadMore: false,
    }
    const { componentState, handleIndividualChange } = useMultiState(initialState);

    const providerChatService = useService(ProviderChatService);


    useEffect(() => {
        if (topicMessageReceived && topicMessageReceived.providerChatId === topicDetail?.id) {
            const messages = [...componentState.secureTopicMessages];
            const index = messages.findIndex(m => m.id === topicMessageReceived.id);

            if (index >= 0) {
                messages[index] = topicMessageReceived;
            } else {
                messages.push(topicMessageReceived);
            }
            handleIndividualChange(messages, 'secureTopicMessages');
        }
    }, [topicMessageReceived]);



    const loadTopicMessages = async (topicId: string, isResetData: boolean, isScroll: boolean) => {
        if (!isResetData) {
            return;
        }
        if (componentState.messagesPaging.hasMoreData || isResetData) {
            handleIndividualChange(true, 'isLoadMore')
            const pageNumber = isResetData ? 1 : componentState.messagesPaging.nextPage;
            const response = await providerChatService.getChatMessages(topicId, pageNumber, pageSize, topicDetail?.type);
            handleIndividualChange(false, 'isLoadMore')
            if (response) {
                if (!isResetData) {
                    handleIndividualChange([...response.data, ...componentState.secureTopicMessages], 'secureTopicMessages');
                } else {
                    handleIndividualChange(response.data, 'secureTopicMessages');
                }
                handleIndividualChange(response, 'messagesPaging');
            }
        }
    }

    useLayoutEffect(() => {
        loadTopicMessages(topicDetail?.id ?? '', false, false);
    }, [componentState.messagesPaging, topicDetail?.id]);

    const organizationpair: KeyValuePair = {
        key: patientTopicItem?.facilityId!,
        value: patientTopicItem?.facilityName!
    }

    return (
        <div className='list-topic-container p-2' style={{ height: '80vh', marginTop: 5 }}>
            {view === ProviderChatView.CHAT &&
                <div className='d-flex align-items-center justify-content-between'>
                    <span onClick={() => {
                        RedirectToPatient(
                            patientTopicItem?.patientId!,
                            organizationpair,
                            patientTopicItem?.patientFirstName!,
                            patientTopicItem?.patientLastName!,
                            claims,
                            globalInfo,
                            "chart",
                            "patient/Chart",
                            "PatientChart"
                        );
                    }} className='fw-semibold' style={{ textDecoration: 'underline', color: '#0000EE', fontSize: '16px', cursor: 'pointer' }}>{patientTopicItem?.patientFirstName}, {patientTopicItem?.patientLastName}</span>
                    <div className='topic-facility-card mt-1'>
                        <span>{patientTopicItem?.facilityName}</span>
                    </div>
                    <CLoadingButton
                        className="btn-main ms-2"
                        type="submit"
                        onClick={() => handleIndividualChange(true, 'showModal')}
                    >
                        New Sticky Note
                    </CLoadingButton>
                </div>
            }

            {
                view === ProviderChatView.CHAT &&
                <ListStickyNotes view={ProviderChatView.CHAT} topics={patientTopicItem?.topics ?? []} handleClickTopic={handleClickTopic} />
            }

            <NewStickyNoteModal
                visible={componentState.showModal}
                setVisible={(value) => handleIndividualChange(value, 'showModal')}
                patientId={patientTopicItem?.patientId}
                facilityId={patientTopicItem?.facilityId}
                forceRefresh={forceRefresh}
            />

        </div>
    )
}

export default PatientStickyNotes