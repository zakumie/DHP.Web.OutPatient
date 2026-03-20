import { CModal, CModalBody } from "@coreui/react-pro";
import { t } from "i18next";

import { ModalHeader } from "components/modals/ModalHeader";
import HealthGorillaDocumentPDFViewer from 'components/healthGorilla/components/HealthGorillaDocumentPDFViewer';
import Spinner from "components/loader/Spinner";

type TDocumentPreviewModal = {
    visible: boolean;
    onClose: () => void;
    documentData: string | null,
    documentName?: string,
    loaded: boolean
}

const DocumentPreviewModal = ({visible, onClose, documentData, documentName, loaded}:TDocumentPreviewModal) => {
    return (
        <CModal size="xl" alignment="center" backdrop="static" visible={visible} onClose={onClose}>
            <ModalHeader titleCode={`${t('healthgorilla.labels.documentname')}: ${documentName}`}/>
            {!loaded && <Spinner className='window-spinner'/>}
            <CModalBody>
                {documentData && <div className='document-patient-chart-pdf-preview'>
                    <HealthGorillaDocumentPDFViewer data={documentData}/>
                </div>}
            </CModalBody>
        </CModal>
    )
}

export default DocumentPreviewModal;
