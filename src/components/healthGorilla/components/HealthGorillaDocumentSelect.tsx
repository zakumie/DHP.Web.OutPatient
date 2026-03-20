import { Fragment, useMemo, useRef, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    CRow,
    CCol,
    CDropdown,
    CDropdownItem,
    CDropdownMenu,
    CDropdownToggle,
    CDropdownItemPlain
} from "@coreui/react-pro";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { IPatientDocument } from "services/HealthGorillaService";
import { useUserFormatDateTime } from 'modules/format-datetime';
import { sortByPropDESC } from 'helpers/GlobalHelper';
import { useCheckUserPermission, useCheckUserPermissions } from "hooks/useCheckUserPermission"
import hieChatAvailable from 'assets/images/aari/hieChatAvailable.svg';

type THealthGorillaDocumentSelectProps = {
    documents: IPatientDocument[];
    selectedId: string;
    onSelect: (item: IPatientDocument) => void;
}

type TDocumentGroup = {
    documentType:string;
    options: IPatientDocument[]
}

type TDocumentGroupProps = {
    group:TDocumentGroup;
    selectedId: string;
    expandedGroups: string[];
    onSelect: (item: IPatientDocument) => void;
    onToggleGroup: (documentType: string) => void;
    onToggleDropDown: () => void;
    hasAariPermission: boolean;
}

type TDocumentOptionProps = {
    item: IPatientDocument;
    selectedId: string;
    onSelect: (item: IPatientDocument) => void;
    onToggleDropDown: () => void;
    hasAariPermission: boolean;
}

const documentTypesOrderMap:Record<string, number> = {
    "history and physical": 1,
    "progress note": 2,
    "imported document": 3,
    "continuity of care document": 4,
    "referrals/prior auth": 5
}

const DocumentOptionTrigger = ({item}:{item:IPatientDocument}) => {
    const { t } = useTranslation();
    const formatDateTime = useUserFormatDateTime();

    return (
        <CDropdownItem>
            <CRow md={{ gutter: 2 }}>
                <CCol md={6}>
                    <CRow md={{ gutter: 2 }}>
                        <CCol md={4}>
                            <span className='text-nowrap'>{t('healthgorilla.labels.recordeddate')}:</span>
                        </CCol>
                        <CCol md={8} className='text-truncate'>
                            <span className='bold text-nowrap text-truncate'>{formatDateTime(item.recordedDate)}</span>
                        </CCol>
                    </CRow>
                </CCol>
                <CCol md={6}>
                    <CRow md={{ gutter: 2 }}>
                        <CCol md={4}>
                            <span className='text-nowrap'>{t('healthgorilla.labels.documentname')}:</span>
                        </CCol>
                        <CCol md={8} className='text-truncate'>
                            <span className='bold text-nowrap'>{item.note}</span>
                        </CCol>
                    </CRow>
                </CCol>
                <CCol md={6}>
                    <CRow md={{ gutter: 2 }}>
                        <CCol md={4}>
                            <span className='text-nowrap'>{t('healthgorilla.labels.documenttype')}:</span>
                        </CCol>
                        <CCol md={8} className='text-truncate'>
                            <span className='bold text-nowrap'>{item.documentType}</span>
                        </CCol>
                    </CRow>
                </CCol>
            </CRow>
        </CDropdownItem>
    )
}

const DocumentOption = ({hasAariPermission, item, onSelect, onToggleDropDown, selectedId}:TDocumentOptionProps) => {
    const { t } = useTranslation();
    const formatDateTime = useUserFormatDateTime();
    const onClick = () => {
        onSelect(item);
        onToggleDropDown()
    }

    return (
        <CDropdownItem
            as="button"
            role="button"
            onClick={onClick}
            active={item.id === selectedId}
        >
            <CRow md={{ gutter: 2 }}>
                <CCol md={1} className='d-flex flex-row-reverse'>
                    {(hasAariPermission && item.aiSyncDocStatus === 2) && (
                        <img className="me-1" src={hieChatAvailable} alt="hieChatAvailable" />
                    )}
                </CCol>
                <CCol md={11}>
                    <CRow>
                        <CCol md={5}>
                            <CRow md={{ gutter: 2 }}>
                                <CCol md={4}>
                                    <span className='text-nowrap'>{t('healthgorilla.labels.recordeddate')}:</span>
                                </CCol>
                                <CCol md={8} className='text-truncate'>
                                    <span className='bold text-nowrap text-truncate'>{formatDateTime(item.recordedDate)}</span>
                                </CCol>
                            </CRow>
                        </CCol>
                        <CCol md={7}>
                            <CRow md={{ gutter: 2 }}>
                                <CCol md={3}>
                                    <span className='text-nowrap'>{t('healthgorilla.labels.documentname')}:</span>
                                </CCol>
                                <CCol md={9} className='text-truncate'>
                                    <span className='bold text-nowrap'>{item.note}</span>
                                </CCol>
                            </CRow>
                        </CCol>
                    </CRow>
                </CCol>
            </CRow>
        </CDropdownItem>
    )
}

const DocumentGroup = ({group, onSelect, selectedId, onToggleGroup, expandedGroups, onToggleDropDown, hasAariPermission}:TDocumentGroupProps) => {
    const { options, documentType }: {options: IPatientDocument[], documentType: string} = group;
    const isGroupExpanded = expandedGroups.includes(documentType);
    const isGroupSelected = group.options.some((document:IPatientDocument) => document.id === selectedId);
    return (
        <>
            <CDropdownItemPlain
                role="button"
                className={`${isGroupSelected && 'selected-group'}`}
                onClick={() => onToggleGroup(group.documentType)}
            >
                {group.documentType}
            </CDropdownItemPlain>
            {isGroupExpanded && options.map((item:IPatientDocument) => {
                return <DocumentOption
                    key={item.id}
                    item={item}
                    onSelect={onSelect}
                    onToggleDropDown={onToggleDropDown}
                    selectedId={selectedId}
                    hasAariPermission={hasAariPermission}
                />
            })}
        </>
    )
}

const HealthGorillaDocumentSelect = ({
    documents,
    selectedId,
    onSelect
}: THealthGorillaDocumentSelectProps) => {
    const [aariPermission, aariStreamingPermission] = useCheckUserPermissions(["AARI", "AARI_STREAMING"])
    const hasAariPermission = useMemo(() => aariPermission || aariStreamingPermission, [aariPermission, aariStreamingPermission])
    const { t } = useTranslation();
    const [ expandedGroups, setExpandedGroups ] = useState<string[]>([]);
    const [ show, setShow ] = useState<boolean>(false);
    const ddRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ddRef.current && !ddRef.current.contains(event.target as Node)) {
                setShow(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [ddRef]);

    const selectedDocument = documents.find((option:IPatientDocument) => option.id === selectedId);

    const groups:TDocumentGroup[] = useMemo(() => {
        if(!documents.length) return [];

        const docGroups = documents.reduce((documentGroups:TDocumentGroup[], document:IPatientDocument) => {
            const groupIndex = documentGroups.findIndex(group => group.documentType === document.documentType);
            if (groupIndex !== -1) {
                documentGroups[groupIndex].options.push(document);
                documentGroups[groupIndex].options.sort(sortByPropDESC<IPatientDocument>('recordedDate'));
            } else {
                const group:TDocumentGroup = { documentType: document.documentType, options: [document] };
                documentGroups.push(group);
            }
            return documentGroups;
        }, []);

        // sort document groups to display them in the custom order (see order in documentTypesOrderMap)
        docGroups.sort((a:TDocumentGroup, b:TDocumentGroup) => {
            const typeA = a.documentType?.toLowerCase();
            const typeB = b.documentType?.toLowerCase();

            const maxNumber = Object.keys(documentTypesOrderMap).length

            const orderA = typeA ? (documentTypesOrderMap[typeA] ?? maxNumber) : maxNumber;
            const orderB = typeB ? (documentTypesOrderMap[typeB] ?? maxNumber) : maxNumber;

            return orderA - orderB;
        });

        return docGroups
    },[documents]);

    const onToggleGroup = (documentType:string) => {
        if(expandedGroups.includes(documentType)) {
            setExpandedGroups(expandedGroups => expandedGroups.filter((expandedGroupname) => expandedGroupname !== documentType))
        } else {
            setExpandedGroups(expandedGroups => [...expandedGroups, documentType])
        }
    }

    const onToggleDropDown = () => setShow(show => !show);

    return (
        <CDropdown ref={ddRef} className="w-100" autoClose="outside" visible={show}>
            <CDropdownToggle
                shape='rounded'
                color="secondary"
                caret={false}
                variant="outline"
                size="lg"
                className='document-select-toggle text-start'
                onClick={onToggleDropDown}
            >
                {selectedDocument ? (
                    <DocumentOptionTrigger item={selectedDocument} />
                ) : (
                    <span>{t('healthgorilla.labels.selectdocument')}</span>
                )}
                <ExpandMoreIcon />
            </CDropdownToggle>
            <CDropdownMenu className="document-select-options w-100">
                {groups.map((group, i) => {
                    return (
                        <Fragment key={i}>
                            <DocumentGroup
                                group={group}
                                selectedId={selectedId}
                                onSelect={onSelect}
                                onToggleGroup={onToggleGroup}
                                onToggleDropDown={onToggleDropDown}
                                expandedGroups={expandedGroups}
                                hasAariPermission={hasAariPermission}
                            />
                        </Fragment>
                    )
                })}
            </CDropdownMenu>
        </CDropdown>
    )
}

export default HealthGorillaDocumentSelect;