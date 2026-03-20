import CommonApi from './CommonApi';
import endpoints from './endpoints.json'
import { GenericResult, GetErrorsInfoFromException } from '../helpers/ErrorsHelper';
import axios, { CancelToken } from 'axios';
import { ProviderResponse } from './ProviderService';
import appsettings from 'appsettings';
import configData from '../config.json';
import SignalRService from "./SignalRService";
import { ProviderChatView } from 'constants/enums';
import { CancelKey, CancelTokenManager } from 'utils/cancelTokenManager';

export type ChatItem = {
  id: string
  title: string
  isGroup: boolean,
  recipientIds: string[]
  recipientCategory: string
  conversationId: string
  createdDate: string
  createdBy: string
  lastMessage: string
  lastestDateMessage: string
  senderId?: string
  unreadCount: number
  secureConversationMessages: ChatMessage[],
  contacts: any[],
  type: number,
  isMute: boolean,
  isUnreadMention: boolean,
  patient: any,
  isResolved: boolean,
  facilityId?: string,
  physicianGroupId?: string,
  description?: string
}

export type StickyNoteItem = {
  stickyNoteItems: ChatItem[],
  totalUnreadCount: number,
  totalCount: number
}

export type PatientTopicItem = {
  patientId: string,
  patientFirstName: string,
  patientLastName: string,
  facilityId: string,
  facilityName: string,
  topics: ChatItem[]
}

export type ChatMessage = {
  id?: string
  providerChatId?: string
  message?: string | null
  createdDate?: string
  createdBy?: any
  providerChatAttachments?: ChatAttachment[],
  replyMessage?: ChatMessage,
  encounter?: any,
  admission?: any,
  providerChatMessagesRecipients?: ProviderChatMessagesRecipients[],
  isSystemGenerate?: boolean,
  providerName?: string,
  type?: number,
  providerChatFacilityId?: string,
  patient?: PatientTopicItem,
  isRenderFile?: boolean,
  ignoreUnreadCount?: boolean
}

export type ProviderChatMessagesRecipients = {
  recipientId: string,
  isRead: boolean,
  isMention: boolean
}

export type MessagesPagingModel = {
  nextPage: number,
  pageSize: number,
  hasMoreData: boolean,
}

export type ChatAttachment = {
  id: string
  secureConversationMessageId: string
  name: string
  createdDate: string
  createdBy: any
  updatedDate: any
  mimeType?: string
}
export interface TopicRequest {
  title: string,
  type?: number,
  patientId?: string,
  description: string,
  facilityId?: string,
  participantIds: string[],
  id?: string,
}

export interface ProviderSignOutSummaryResponse {
  state: string,
  facilityResponses: ProviderSignOutFacilityResponse[]
}

export interface ProviderSignOutFacilityResponse {
  facilityId: string,
  facilityName: string,
  unreadCount: number
}

export interface ProviderSignOutByMonthResponse {
  signOutDate: Date,
  total: number,
  totalUnread: number,
}

export interface ProviderPatientSignOutResponse {
    onCallPatientId: string,
    patientId: string,
    firstName: string,
    lastName: string,
    middleName: string,
    dob: Date,
    room: string,
    signOutDate: Date,
    signOutSummary: string,
    isFollowUp: boolean,
    isUnread: boolean,
    state: string,
    facilityName: string,
    facilityId: string
}

export enum NavigateContainer  {
  PROVIDER_BASED = 0,
  PATIENT_DISCUSSIONS = 1,
  SIGNOUTS = 2,
}

export enum NavigateTabs  {
  CHAT = 1,
  TOPIC = 2,
  STICKY_NOTE = 3,
  SIGNOUTS = 4,
}

export const getRecentMonths = () => {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  return monthNames.map((month, index) => ({
    value: (index + 1).toString(),
    label: month
  }));
}

export const getBadgeContributor = (isContributor?: boolean, isOwner?: boolean, view?: string) => {
        if (isContributor) {
            return <span style={{
                border: '1px solid transparent',
                padding: '3px 5px',
                fontWeight: '600',
                borderRadius: '10px',
                backgroundColor: '#E9FFF0',
                color: '#279500'
            }}>
                {view === ProviderChatView.PATIENT_CHART ? 'Contrib' : 'Contributor'}
            </span>
        } else if (isOwner) {
            return <span
                style={{
                    border: '1px solid transparent',
                    padding: '3px 5px',
                    fontWeight: '600',
                    borderRadius: '10px',
                    backgroundColor: '#F8F0FF',
                    color: '#8252AD'
                }}
            >
                Owner
            </span>
        } else {
            return null
        }
}
export const AARISTA_MESSAGING_MENTION = '@_AARISTA_MENTION_@';
export default class ProviderChatService extends CommonApi {
  private cancelManager = new CancelTokenManager();

  maxSizeInMB = configData.MAX_SIZE_DIRECT_MESSAGING_ATTACHMENT;
  maxSizeInBytes = this.maxSizeInMB * 1024 * 1024;

  // ================== CREATE / UPDATE ==================

  createProviderChat = async (formData: FormData): Promise<any> =>
    this.safePost(endpoints.POST_CREATE_PROVIDER_CHAT, formData);

  createTopic = async (request: TopicRequest): Promise<any> =>
    this.safePost(endpoints.POST_CREATE_TOPIC, request);

  updateTopic = async (request: TopicRequest): Promise<any> =>
    this.safePost(endpoints.POST_UPDATE_TOPIC, request);

  // ================== GET LIST ==================

  getListChat = async (
    pageNumber: number,
    pageSize: number,
    searchPhrase?: string
  ): Promise<any> =>
    this.cancelableGet(
      'listChat',
      endpoints.GET_LIST_PROVIDER_CHAT,
      { searchPhrase, pageNumber, pageSize }
    );

  getListPatientTopics = async (
    pageNumber: number,
    pageSize: number,
    searchPhrase?: string,
    types?: string[],
    patientId?: string,
    facilityId?: string,
    ignoreCache?: boolean
  ): Promise<any> => {
    let key = 'patientTopicStickyNote';
    if (types?.length === 1){
      if(types[0] === '2'){
        key = 'patientStickyNote';
      } else if(types[0] === '1'){
        key = 'patientTopic';
      }      
    }
    return this.cancelableGet(
      key as CancelKey,
      endpoints.GET_PATIENT_LIST_TOPICS,
      { searchPhrase, pageNumber, pageSize, types, patientId, facilityId },
      ignoreCache
    );
  }
    

  getChatMessages = async (
    chatId: string,
    pageNumber: number,
    pageSize: number,
    type?: number
  ): Promise<any> =>
    this.cancelableGet(
      'chatMessages',
      endpoints.GET_CHAT_MESSAGE,
      { chatId, type, pageNumber, pageSize }
    );

  getUnreadChatCount = async (): Promise<any> =>
    this.cancelableGet(
      'unreadChatCount',
      endpoints.GET_UNREAD_CHAT_COUNT
    );

  getUnreadChatMessages = async (numberChatShow: number): Promise<any> =>
    this.cancelableGet(
      'unreadMessages',
      `${endpoints.GET_UNREAD_CHAT_MESSAGE}?numberChatShow=${numberChatShow}`
    );

  getProviderChat = async (id: string): Promise<any> =>
    this.cancelableGet(
      'providerChat',
      endpoints.GET_PROVIDER_CHAT,
      { id }
    );

  getListExistChatGroup = async (): Promise<any> =>
    this.cancelableGet(
      'existChatGroup',
      endpoints.GET_LIST_EXIST_CHAT_GROUP
    );

  searchProvider = async (searchPhrase: string): Promise<ProviderResponse[]> => {
    try {
      return await this.cancelableGet(
        'searchProvider',
        endpoints.GET_CHAT_PROVIDERS,
        { searchPhrase }
      );
    } catch {
      return [];
    }
  };

  // ================== ACTIONS ==================

  sendProviderMessage = async (formData: FormData): Promise<GenericResult> =>
    this.safePost(endpoints.SEND_CHAT_MESSAGE, formData);

  markReadChat = async (data: any) =>
    this.safePost(endpoints.MARK_READ_CHAT_MESSAGE, data);

  markReadStikyNote = async (data: any) =>
    this.safePost(endpoints.MARK_READ_STICKY_NOTE, data);

  addPeopleToChat = async (data: any) =>
    this.safePost(endpoints.ADD_PEOPLE_TO_CHAT, data);

  removePeopleToChat = async (data: any) =>
    this.safePost(endpoints.REMOVE_PEOPLE_TO_CHAT, data);

  updateProviderChatByHub = async (data: any) =>
    this.safePost(endpoints.UPDATE_PROVIDER_CHAT_BY_HUB, data);

  deleteProviderChat = async (chatId: string) => {
    return await this.delete(`${endpoints.DELETE_PROVIDER_CHAT}/${chatId}`)
      .then(response => {
        return response.data;
      })
  }
    

  leaveGroupChat = async (data: any) =>
    this.safePost(endpoints.LEAVE_GROUP_PROVIDER_CHAT, data);

  muteConversation = async (data: any) =>
    this.safePost(endpoints.MUTE_CONVERSATION, data);

  resolvedTopic = async (data: any) =>
    this.safePost(endpoints.RESOLVED_TOPIC, data);

  updateChatTitle = async (data: any) =>
    this.safePost(endpoints.UPDATE_PROVIDER_CHAT, data);

  // ================== OTHERS ==================

  getProvidersByOrgId = async (
    id: string,
    facilityId: string
  ): Promise<ProviderResponse[]> =>
    this.get(`${endpoints.GET_CHAT_PROVIDERS_BY_ORGID}/${id}?facilityId=${facilityId}`)
      .then(r => r.data)
      .catch(GetErrorsInfoFromException);

  getProvidersByFacility = async (
    facilityId: string,
    type: number
  ): Promise<ProviderResponse[]> =>
    this.get(`${endpoints.GET_CHAT_PROVIDERS_BY_FACILITY}?facilityId=${facilityId}&type=${type}`)
      .then(r => r.data)
      .catch(GetErrorsInfoFromException);

  getStickyNotesByPatient = async (
    patientId: string,
    facilityId: string,
    pageSize: number
  ): Promise<StickyNoteItem> =>
    this.get(
      `${endpoints.GET_STICKY_NOTES_BY_PATIENT}?patientId=${patientId}&facilityId=${facilityId}&pageSize=${pageSize}`
    ).then(r => r.data);

  downloadProviderChatAttachment = async (
    attachmentId: string,
    fileName: string
  ) => {
    const response = await this.getWithBlob(
      endpoints.DOWNLOAD_ATTACHMENT_CHAT_MESSAGE,
      { attachmentId }
    );
    const blob = new Blob([response.data], {
      type: response.headers['content-type'],
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  buildConnection = () =>
    new SignalRService().BuildConnection(
      `${appsettings.API_URL}/SecureConversationHub`
    );

  // ================== HELPERS ==================

  private cancelableGet = async (
    key: CancelKey,
    url: string,
    params?: any,
    ignoreCache?: boolean
  ) => {
    const source = this.cancelManager.create(key);
    try {
      const response = await this.getWithCancellationToken(
        url,
        source.token,
        params,
        ignoreCache
      );
      return response.data;
    } catch (error) {
      if (axios.isCancel(error)) return;
      throw this.buildHttpError(key, error);
    }
  };

  private safePost = async (url: string, data: any) =>
    this.post(url, data)
      .then(r => r.data)
      .catch(e =>
        e.response?.data?.errors
          ? e.response.data
          : GetErrorsInfoFromException(e)
      );

  private buildHttpError(context: string, error: any): Error {
    if (axios.isAxiosError(error)) {
      return new Error(
        `${context}: ${error.response?.status ?? ''} ${error.message}`
      );
    }
    return new Error(`${context}: Unknown error`);
  }

  getProviderSignoutSummary = async (cancelToken: CancelToken): Promise<ProviderSignOutSummaryResponse[]> => {
    const url = `${endpoints.GET_SIGNOUT_SUMMARY}`;
    return await this.getWithCancellationToken(url, cancelToken)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  getSignoutByFacilityId = async(facilityId: string, month: number, year: number, userTimeZone: string): Promise<ProviderSignOutByMonthResponse[]> => {
    const url = `${endpoints.GET_SIGNOUT_BY_FACILITYID}?facilityId=${facilityId}&month=${month}&year=${year}&userTimeZone=${encodeURIComponent(userTimeZone)}`;
    return await this.get(url)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  getSignoutReportByDate = async(facilityId: string, signOutDateLocal: Date | null, userTimeZone: string): Promise<ProviderPatientSignOutResponse[]> => {
    const url = `${endpoints.GET_SIGNOUT_REPORT_BY_DATE}?facilityId=${facilityId}&signOutDateLocal=${signOutDateLocal}&userTimeZone=${encodeURIComponent(userTimeZone)}`;
    return await this.get(url)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  clearSignoutNotifications = async(facilityIds: string[]): Promise<GenericResult> => {
    return await this.post(endpoints.CLEAR_SIGNOUT_NOTIFICATIONS, { facilityIds })
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  // cutOffIncident = async (incidentId: string, onCallPatients: OnCallPatientUpdateRequest[]): Promise<GenericResult> => {
  //   const url = `${endpoints.CUT_OFF_INCIDENT}?incidentId=${incidentId}`;
  //   return await this.post(url, onCallPatients)
  //     .then(response => {
  //       return response.data;
  //     })
  //     .catch((error: any) => {
  //       return GetErrorsInfoFromException(error);
  //     });
  // }
}

export const providerChatService = new ProviderChatService();