import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import NotificationIcon from "assets/images/provider-chat/chat-bubble.png"
import { CBadge, CCardBody, CCollapse, CListGroup, CListGroupItem } from "@coreui/react-pro";


export interface MessagingLeftPanelProps {
    visibleIds: string[],
    visibleComponent: number,
    sectionChange: (sectionId: string) => void,
    visibleChange: (id: number) => void,
    sections: {
        id: string;
        title: string;
        items: {
            index: number;
            label: string;
            unread: number;
        }[];
    }[];
}
export default function MessagingLeftPanel({ visibleIds, visibleComponent, sectionChange, visibleChange, sections }: MessagingLeftPanelProps) {
    const headerFontSize = 18;  

    return (
        <div style={{ width: "100%" }}>
            {sections.map((section) => (
                <>
                    <span
                        onClick={() =>
                            sectionChange(section.id)
                        }
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            cursor: "pointer",
                        }}
                    >
                        <strong style={{ fontSize: headerFontSize, marginLeft: 10, marginTop: 10 }}>
                            {section.title}
                        </strong>

                        {!visibleIds.includes(section.id) ? (
                            <ArrowDropUpIcon className="arrow-icon" />
                        ) : (
                            <ArrowDropDownIcon className="arrow-icon" />
                        )}
                    </span>

                    <CCollapse visible={visibleIds.includes(section.id)}>
                        <CCardBody className="p-0">
                            <CListGroup flush>
                                {section.items.map((item) => (
                                    <CListGroupItem
                                        key={item.index}
                                        component="button"
                                        onClick={() =>
                                            visibleChange(item.index)
                                        }
                                        className={`d-flex align-items-center justify-content-between messaging-item ${visibleComponent === item.index
                                            ? "selected"
                                            : ""
                                            }`}
                                    >
                                        <div className="d-flex align-items-center">
                                            <img
                                                src={NotificationIcon}
                                                width="20"
                                                height="20"
                                                style={{ marginRight: 10 }}
                                                alt="Notification"
                                            />
                                            {item.label}
                                        </div>
                                        {item.unread > 0 &&
                                            <CBadge color="danger">
                                                {item.unread}
                                            </CBadge>}
                                    </CListGroupItem>
                                ))}
                            </CListGroup>
                        </CCardBody>
                    </CCollapse>
                </>
            ))}
        </div>
    );
}
