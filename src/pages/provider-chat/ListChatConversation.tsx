import { CBadge, CCol, CFormInput, CListGroup, CListGroupItem, CRow, CSpinner } from "@coreui/react-pro";
import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import configData from '../../config.json'
import { SVN_DIRECT_MESSAGE_CHAT_ID } from "constants/globalConstants";
import { ChatItem } from "../../services/ProviderChatService";
import AvatarChat from "./AvatarChat";
import { SecondaryIconButton } from "components/buttons/SecondaryIconButton";
import TuneIcon from '@mui/icons-material/Tune';
import AddIcon from '@mui/icons-material/Add';
import { ProviderChatType } from "constants/enums";
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';
import { messagingHelper } from "views/messaging/MessagingHelper";
import GroupsIcon from '@mui/icons-material/Groups';

export type Recipient = {
  id: string,
  firstName: string,
  middleName: string,
  lastName: string,
  emailAddress: string
}
export interface ListChatItemsProps {
    conversationItems: ChatItem[];
    onClick: (id: string) => void;
    loadListChat: (pageNumber?: number, searchPhrase?: string, isResetData?: boolean, type?: ProviderChatType)  => Promise<void>;
    children?: React.ReactNode;
    isLoad: boolean,
    selectedId: string | null,
    currentPosition: number,
    setCurrentScrollPosition: (currentPosition: number) => void
    openNewChatModal: () => void
}
let userInputTimeout: number | undefined = undefined; 
function ListChatConversation({ conversationItems, onClick, isLoad, loadListChat, selectedId, setCurrentScrollPosition, currentPosition, openNewChatModal}: ListChatItemsProps){
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selected, setSelected] = useState<string | null>(selectedId);    
    const currentUser: any = useSelector((state: RootState) => state.auth.user);
    const listContainerRef = useRef<HTMLDivElement | null>(null);
    const [searchPhrase, setSearchPhrase ]= useState<string | undefined>(undefined);    
    const [updateTime, setUpdateTime] = useState(Date.now()); 
    const dateFormat = useMemo(
        () => currentUser?.claims?.find((claim: any) => claim.key === "date_format")?.value || configData.DEFAULT_DATE_FORMAT,
        [currentUser]
      );
      const timeFormat = useMemo(
        () => currentUser?.claims?.find((claim: any) => claim.key === "time_format")?.value || configData.DEFAULT_TIME_FORMAT,
        [currentUser]
      );
    const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
        searchChange(e.target.value);
        setSearchPhrase(e.target.value);
    };
    const searchChange = async (searchPhrase?: string): Promise<void> => {
        if (userInputTimeout) {
            clearTimeout(userInputTimeout);
            userInputTimeout = undefined;
        }  
        userInputTimeout = window.setTimeout(async () => {
            await loadListChat(1, searchPhrase, true);
        }, 500);
    };
    const handleScroll = async () => {             
        const container = listContainerRef.current;
        if (container) {
            const { scrollTop, scrollHeight, clientHeight } = container;
            if (scrollTop + clientHeight >= scrollHeight - 10) {
              setCurrentScrollPosition(scrollTop + clientHeight);
              await loadListChat(undefined, searchPhrase);
            }
          }
      };
    const handleOnClick = (id:string) => {
        setSelected(id);
        onClick(id);
        sessionStorage.setItem(SVN_DIRECT_MESSAGE_CHAT_ID, id ?? '')
    }
    useEffect(()=>{
        setSelected(selectedId);
    }, [selectedId])
    useEffect(()=>{
        if (listContainerRef.current) {
            listContainerRef.current.scrollTop = currentPosition;
          }
    }, [conversationItems.length])
    
    useEffect(() => {
        const interval = setInterval(() => {
          setUpdateTime(Date.now());
        }, 60000);
    
        return () => clearInterval(interval);
      }, []);

    const getTimeDisplay = (createdDate: string) => {
      return messagingHelper.getTimeDisplay(createdDate, timeFormat, dateFormat, false, updateTime);
    };

  const renderAddIcon = () => {
    return <AddIcon fontSize="small" style={{ color: '#249304', width: '0.75em', height: '0.75em' }} />
  }
  const renderFilterIcon = () => {
    return <TuneIcon fontSize="small" style={{ color: '#000', width: '0.75em', height: '0.75em' }} />
  }

    return (
        <div>
            <CRow>
              <CCol md={12} className="d-flex">
                <CFormInput
                  placeholder="Search"
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
                <div className="ms-1">
                   <SecondaryIconButton
                      tooltipContent={""}
                      icon={renderAddIcon()}
                      callback={() => openNewChatModal()}
                      showTooltip={false}
                    />
                </div>
              </CCol>
            </CRow>
            <div style={{ height: '80vh', overflowY: 'scroll', marginTop: 5 }} ref={listContainerRef} onScroll={handleScroll}>
                {!isLoad ? 
                    <CListGroup>
                    {conversationItems.map((item, index) => (
                        <CListGroupItem
                            key={item.id + index}
                            className={`justify-content-between 
                                        align-items-center 
                                        email-item ${selected === item.id ? 'direct-message-selected' : ''}`}
                onClick={() => handleOnClick(item.id)}
                style={{ marginLeft: 2, border: 'none', cursor: 'pointer' }}
              >
                <CRow>
                  <CCol md={2} style={{ display: 'flex', alignItems: 'center' }}>
                    {item.unreadCount > 0 && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: 4,
                          transform: 'translateY(-50%)',
                          backgroundColor: 'red',
                          borderRadius: '50%',
                          width: 8,
                          height: 8,
                        }}
                      ></div>)}
                      
                      {item.isMute ? (
                              <div className="chat-icon-containter">
                                <div className="chat-icon-inner">
                                  <NotificationsOffIcon style={{ width: 30, height: 30, opacity: 0.5 }} />
                                </div>
                              </div>
                            ) : item.isGroup ? (
                              <div className="chat-icon-containter">
                                <div className="chat-icon-inner">
                                  <GroupsIcon />
                                </div>
                              </div>
                            ) : (
                              <AvatarChat chatItem={item} />
                            )}
                  </CCol>
                  <CCol
                    md={8}
                    style={{
                      display: 'block',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <span
                      className="bold"
                      style={{ fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: selected === item.id ? '#0070e4' : 'black' }}
                      title={messagingHelper.getName(item, currentUser)}
                    >
                      {messagingHelper.getName(item, currentUser)}
                    </span>
                    <div
                      className={`text-truncate ${item.unreadCount > 0 ? 'bold' : ''}`}
                      style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      <span>{messagingHelper.getProvider(item.senderId, item.contacts, currentUser.userid)}</span>{messagingHelper.renderText(item.lastMessage, item.contacts, currentUser) ?? ""}
                    </div>
                  </CCol>
                  <CCol md={2}>
                    <div style={{whiteSpace: 'nowrap'}} className={`${item.unreadCount > 0 ? 'bold d-flex flex-row-reverse' : 'd-flex flex-row-reverse'}`}>
                      {getTimeDisplay(item.lastestDateMessage)}
                    </div>

                    {item.isUnreadMention && <span style={{
                          position: 'absolute',
                          right: 16,
                          color: '#ff0000',
                          fontWeight: 700
                        }}>@</span>}
                  </CCol>
                </CRow>
              </CListGroupItem>
            ))}
          </CListGroup>
          :
          <div style={{ alignContent: "center" }}>
            <CSpinner color="primary" variant="grow" />
            <CSpinner color="secondary" variant="grow" />
            <CSpinner color="success" variant="grow" />
          </div>
        }
      </div>
    </div>
  )
}
export default ListChatConversation;