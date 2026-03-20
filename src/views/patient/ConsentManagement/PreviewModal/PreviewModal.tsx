import { FC, useEffect, useMemo, useState } from 'react';
import ModalDialog from "../ModalDialog";
import { Button } from '@mui/material';
import { t } from 'i18next';
import { useService } from 'contexts/ServicesContext';
import ConsentService from 'services/ConsentService';
import { useMultiState } from 'hooks/useMultiState';
import PersonDocumentService, { PersonDocument } from 'services/PersonDocumentService';
import HealthGorillaDocumentPDFViewer, { PDFFile } from 'components/healthGorilla/components/HealthGorillaDocumentPDFViewer';
import { CCard, CCardBody, CCol, CFormLabel, CFormSelect, CRow } from '@coreui/react-pro';
import { isPDFFile, isSupportedImageUrl } from 'modules/PersonDocumentsManager/utils/file/isSupportedImage';

interface PreviewModalProps {
    showModal: boolean;
    onClose: () => any;
    consentId: string;
}

const PreviewModal: FC<PreviewModalProps> = ({
    showModal,
    onClose,
    consentId
}) => {
    const initialState = {
        isLoading: false,
        data: [] as PersonDocument[]
    };

    type PreviewType = 'pdf'|'image'|'unknown';

    const consentService = useService(ConsentService);
    const personDocumentService = useService(PersonDocumentService);
    const { componentState, handleMultipleChange, handleIndividualChange, } = useMultiState(initialState);
    const [file, setFile] = useState<Blob|null>(null);
    const [selectedDocument, setSelectedDocument] = useState<PersonDocument|undefined>(undefined);
    const [selectedFileType, setSelectedFileType] = useState<PreviewType>('unknown');
    const [documents, setDocuments] = useState<PersonDocument[]>([]);

    useEffect(() => {
        const load = async () => {
            if (consentId) {
                handleIndividualChange(true, "isLoading");
                try {
                    const result = await consentService.GetConsentDocuments(consentId);
                    if (result.success) {
                        handleIndividualChange(result.value, "data");

                        setDocuments(result.value);
                        setSelectedDocument(result.value[0]);
                    } else {
                        // Handle error case
                        console.error("Failed to load consent documents", result.errors);
                    }
                } catch (error) {
                    console.error("Error fetching consent documents", error);
                } finally {
                    handleIndividualChange(false, "isLoading");
                }
            }
        }

        load();
    }, [consentId]);

    useEffect(() => {
        const loadFile = async () => {
            if(selectedDocument) {
                const fileData = await personDocumentService.getDocumentFile(selectedDocument.id);
                if(fileData) {
                    const blob = fileData instanceof ArrayBuffer ?
                        new Blob([fileData], { type: selectedDocument.documentMimeType ?? 'application/pdf', }) :
                        fileData;

                    setFile(blob);
    
                    if(selectedDocument.documentUrl) {
                        if(isPDFFile(selectedDocument.documentUrl)) {
                            setSelectedFileType('pdf');
                        } else if(isSupportedImageUrl(selectedDocument.documentUrl)) {
                            setSelectedFileType('image');
                        } else {
                            setSelectedFileType('unknown');
                        }
                    } else {
                        setSelectedFileType('unknown');
                    }
                }
            } else {
                setFile(null);
                setSelectedFileType("unknown")
            }
        }

        loadFile();
    }, [selectedDocument])

    type FilePreviewProps = {
        fileType: PreviewType;
        file: PDFFile;
        width?: string | number;
        height?: string | number;
    }

    const FilePreview: FC<FilePreviewProps> = ({ fileType, file, width = '100%', height = 500 }) => {
        if (!file) return <p>{t('patient.detail.consents.previewmissing')}</p>;
        

        if (fileType === 'image') {
            return (
                <img
                    src={URL.createObjectURL(file as Blob)}
                    alt="Preview"
                    style={{
                        maxWidth: typeof width === 'number' ? `${width}px` : width,
                        maxHeight: typeof height === 'number' ? `${height}px` : height,
                        objectFit: 'contain',
                        border: '1px solid #ccc',
                    }}
                />
            );
        }

        if (fileType === 'pdf') {
            return (
                <HealthGorillaDocumentPDFViewer 
                    key={`doc-${selectedDocument?.id}}`}
                    // data={fileUrl} 
                    data={file} 
                    />
            );
        }

        return <p>{t('patient.detail.consents.previewunsopported')}</p>;
    }; 

    const fileOptions = useMemo(() => {
        const r = [
            { label: 'Select file...', value: '', },
            ...documents.map(x => ({ label: x.description!, value: x.id})),
        ];

        return r;
    }, [documents]);

    return (
        <ModalDialog
            show={showModal}
            onClose={onClose}
            title={t('patient.detail.consents.previewtitle')}
            size="xl"
            alignment="center"
            backdrop="static"
            modalClassName="new-consent-modal"
            bodyClassName="form-body"
        >
            <ModalDialog.Content>
                <CCard className="mh30rem">
                <CCardBody className="app-card-body">        
                <CRow>
                    <CCol md={6}>
                        <CFormLabel>
                            <label 
                                style={{ 
                                fontWeight: "bold", 
                                fontSize: '14px', 
                                color: "#000000", 
                                marginBottom: "0.5rem", 
                                whiteSpace: 'nowrap' 
                                }}
                                >
                                {selectedDocument?.description}
                            </label>
                        </CFormLabel>
                    </CCol>
                    <CCol md={6}>
                        {!componentState.isLoading && componentState.data.length > 0 && (
                            <CFormSelect 
                                value={selectedDocument?.id}
                                onChange={(e) => {
                                    const previewDocument = documents.find(x => x.id === e.target.value);
                                    setSelectedDocument(previewDocument);
                                }}
                                options={fileOptions}
                            />
                        )}
                    </CCol>
                </CRow>
                <CRow>
                    <div className="preview-content">
                        {/* <p>{`Preview on the documents attached to the consent ${consentId}`}</p> */}
                        {componentState.isLoading && <p>{t('common.loading')}</p>}
                        {file &&
                        <div className='document-patient-consent-pdf-preview'>
                            <FilePreview 
                                fileType={selectedFileType} 
                                file={file}
                                />
                        </div>
                        }
                    </div>
                </CRow>
                </CCardBody>
                </CCard>
            </ModalDialog.Content>
            <ModalDialog.FooterContent>
                <Button variant="contained" color="primary" onClick={onClose}>
                    {t('global.buttons.text.close')}
                </Button>
            </ModalDialog.FooterContent>
        </ModalDialog>
    );
};

export default PreviewModal;