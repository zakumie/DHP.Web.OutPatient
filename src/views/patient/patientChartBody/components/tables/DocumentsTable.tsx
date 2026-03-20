import { useState, useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { t } from "i18next";
import moment from 'moment';
import { CListGroup, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CCol, CRow } from "@coreui/react-pro";

import HealthGorillaService, { IExportHGPatientDocumentRequest, IPatientDocument } from "services/HealthGorillaService";

import { useCheckUserPermissions } from "hooks/useCheckUserPermission"
import { useSortingByColumn } from 'modules/table-sorting/useSortingByColumn';
import { sortByDate, sortByString } from "modules/table-sorting/sorting";
import SortingIndicator from "modules/table-sorting/SortingIndicator";

import { modifyPdf } from 'components/healthGorilla/documents/helpers'
import { SelectOption } from "components/form/SelectControl";
import DocumentPreviewModal from './DocumentPreviewModal';
import { TableTitle } from "./TableTitle";
import { BaseTableProps } from "./Tables.type";

import hieChatAvailable from 'assets/images/aari/hieChatAvailable.svg';
import { DATE_FORMAT_PATIENT_CHART } from "constants/globalConstants";

const documentTypesOrderMap:Record<string, number> = {
    "history and physical": 1,
    "progress note": 2,
    "imported document": 3,
    "continuity of care document": 4,
    "referrals/prior auth": 5
}

interface TDocumentsTableProps extends BaseTableProps {
    patientName: string | null;
}

export const DocumentsTable = ({ patientId, patientName }: TDocumentsTableProps) => {
    const dispatch = useDispatch();

    const [aariPermission, aariStreamingPermission] = useCheckUserPermissions(["AARI", "AARI_STREAMING"])
    const hasAariPermission = useMemo(() => aariPermission || aariStreamingPermission, [aariPermission, aariStreamingPermission])

    const [documents, setDocuments] = useState<IPatientDocument[]>([]);
    const [documentTypeOptions, setDocumentTypeOptions] = useState<SelectOption[]>([]);
    const [selectedDocumentTypeName, setSelectedDocumentTypeName] = useState<string>("");
    const [documentToDisplay, setDocumentToDisplay] = useState<IPatientDocument | null>(null);
    const [documentData, setDocumentData] = useState<string | null>(null);
    const [loaded, setLoaded] = useState<boolean>(false);
    const {sort, onSort} = useSortingByColumn({key: 'recordedDate', order: 'desc'});

    const documentItems:IPatientDocument[] = useMemo(() => {
        if(selectedDocumentTypeName) {
            const filteredDocuments = documents.filter((document:IPatientDocument) => document.documentType === selectedDocumentTypeName);

            switch (sort.key) {
                case 'note':
                    return sortByString<IPatientDocument>(filteredDocuments, 'note', sort.order);
                case 'recordedDate':
                default:
                    return sortByDate<IPatientDocument>(filteredDocuments, 'recordedDate', sort.order);
            }
        } 
        return []
    },[selectedDocumentTypeName, documents, sort]);

    const documentName:string | undefined = useMemo(() => {
        return documents.length && documentToDisplay ? documentToDisplay.note : "";
    },[documentToDisplay, documents])

    useEffect(() => {
        const init = async (patientId:string) => {
            const healthGorillaService = new HealthGorillaService();
            const documents:IPatientDocument[] = await healthGorillaService.getPatientDocuments(patientId);

            if(documents.length) {
                setDocuments(documents);
                let documentGroupOptions:SelectOption[] = [];
                for(let document of documents) {
                    if(documentGroupOptions.find((option:SelectOption) => option.value === document.documentType)) continue;
                    documentGroupOptions.push({ value: document.documentType, label: document.documentType })
                }

                // sort document types options in drop down by custom order
                documentGroupOptions.sort((a:SelectOption, b:SelectOption) => {
                    const typeA = a.value?.toLowerCase();
                    const typeB = b.value?.toLowerCase();

                    const maxNumber = Object.keys(documentTypesOrderMap).length

                    const orderA = typeA ? (documentTypesOrderMap[typeA] ?? maxNumber) : maxNumber;
                    const orderB = typeB ? (documentTypesOrderMap[typeB] ?? maxNumber) : maxNumber;

                    return orderA - orderB;
                });

                setDocumentTypeOptions(documentGroupOptions);
                setSelectedDocumentTypeName(documentGroupOptions[0]?.value ?? "");
            }
        }
        if(patientId) init(patientId)
    }, [patientId])

    useEffect(() => {
        const fetchDocumentContent = async() => {
            const healthGorillaService = new HealthGorillaService();
            const filter:IExportHGPatientDocumentRequest = { hgdocumentReferenceId: documentToDisplay?.dataSourceId as string, documentId:  documentToDisplay?.id}
            const response:ArrayBufferLike = await healthGorillaService.exportHealthGorillaPatientPDF(filter);
            const modifiedPdf = await modifyPdf(response, patientName);
            
            setDocumentData(modifiedPdf);
            setLoaded(true);
        }
        if(documentToDisplay) {
            fetchDocumentContent()
        } else {
            setDocumentData(null)
        }
    },[documentToDisplay, patientName]);

    const onSelectDocumentType = (value:string) => {
        setSelectedDocumentTypeName(value)
    }
    
    const onSelectDocument = (document: IPatientDocument) => {
        setDocumentToDisplay(document)
    }

    const onClosePreview = () => {
        setDocumentData(null);
        setDocumentToDisplay(null);
        setLoaded(false);
    }

    return (
        <div className="chartTable">
            <CRow className="table-header-row align-items-center">
                <CCol xs={4} md={4} xl={4}>
                    <TableTitle title={t('patient.chart.documents')} count={documentItems ? documentItems.length : t('global.grids.loading').toString()} />
                </CCol>
                {Boolean(documentTypeOptions.length) && (
                    <CCol xs={8} md={8} xl={8}>
                        <div className="d-flex mw-100 mx-auto float-right">
                            <CDropdown variant="dropdown" style={{minWidth: 1}}>
                                <CDropdownToggle color="secondary" className="chart-table-dropdown-toggle mw-100 border border-dark text-truncate h-100">
                                    {selectedDocumentTypeName}
                                </CDropdownToggle>
                                <CDropdownMenu>
                                    {documentTypeOptions.map((option:SelectOption, i) => (
                                        <CDropdownItem key={`document-type-${i}`} onClick={() => onSelectDocumentType(option.value!)}>{option.label}</CDropdownItem>                        
                                    ))}
                                </CDropdownMenu>
                            </CDropdown>
                        </div>
                    </CCol>
                )}
            </CRow>
            <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
                <CRow>
                    <CCol
                        className="pt-2 pb-2 pad-left-20 chart-table-header"
                        xs={9}
                        md={9}
                        xl={9}
                        onClick={() => onSort('note')}
                    >
                        {t('healthgorilla.labels.documentname')}
                        <SortingIndicator displayKey='note' sort={sort}/>
                    </CCol>
                    <CCol
                        className="pt-2 pb-2 chart-table-header"
                        xs={3}
                        md={3}
                        xl={3}
                        onClick={() => onSort('recordedDate', 'desc')}
                    >
                        {t('healthgorilla.labels.recorded')}
                        <SortingIndicator displayKey='recordedDate' sort={sort}/>
                    </CCol>
                </CRow>
                { Boolean(documents.length) && (
                    <div className='w-100'>
                        { documentItems?.map((item, i) => (                      
                            <CRow  key={item.id}>
                                <CCol
                                    className={`pt-1 pb-1 pad-left-20 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    xs={9}
                                    md={9}
                                    xl={9}
                                >
                                    {(hasAariPermission && item.aiSyncDocStatus === 2) && <img className="me-1" src={hieChatAvailable} alt="hieChatAvailable" />}
                                    <u role="button"
                                        className={`fw-normal ${(!hasAariPermission || item.aiSyncDocStatus === 2) ? "ms-0" : "ms-3"}`}
                                        style={{color:'#0000ee', paddingLeft: `${(!hasAariPermission || item.aiSyncDocStatus === 2) ? "0px" : "2px"}`}}
                                        onClick={() => onSelectDocument(item)}
                                    >
                                        {item.note}
                                    </u>
                                </CCol>
                                <CCol
                                    className={`fw-normal pt-1 pb-1 chart-table-body ${i % 2 ? "table-background-dark" : "table-background-light"}`}
                                    xs={3}
                                    md={3}
                                    xl={3}
                                >
                                    {moment.utc(item.recordedDate).format(DATE_FORMAT_PATIENT_CHART)}
                                </CCol>              
                            </CRow>
                        ))}
                    </div>
                )}
            </CListGroup>
            <DocumentPreviewModal
                visible={Boolean(documentToDisplay?.dataSourceId)}
                onClose={onClosePreview}
                documentData={documentData}
                documentName={documentName}
                loaded={loaded}
            />
        </div>
    );
};
