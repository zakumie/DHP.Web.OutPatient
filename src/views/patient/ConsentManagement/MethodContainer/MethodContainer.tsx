import { FC, useEffect, useMemo } from "react";
import VerbalConsent from '../VerbalConsent';
import configData from 'config.json';
import { PersonDocument } from "services/PersonDocumentService";
import { UseDocumentManagerType } from "modules/PersonDocumentsManager/hooks/useDocumentManager";
import { useDialogContext } from "contexts/DialogContext";
import { CCol, CRow } from "@coreui/react-pro";
import { t } from "i18next";
import { DocumentManager } from "modules/PersonDocumentsManager/components/DocumentManager/DocumentManager";
import styles from 'modules/PersonDocumentsManager/styles.module.css';

const MethodsIdToName = {
  [configData.CONSENT_METHODS.VERBAL]: 'VERBAL',
  [configData.CONSENT_METHODS.ADD_DOCUMENT]: 'ADD_DOCUMENT',
} as const;

export type ConsentMethods = typeof MethodsIdToName[keyof typeof MethodsIdToName];
export const ConsentMethodsMap = MethodsIdToName as Readonly<Record<number, ConsentMethods>>;

export type MethodComponentProps = {
    key: string;
    consentType: number;
    patientId: string;
    status: string|string[];
    onStatusUpdate: (s: string) => void;
    onUpdateDocuments: (d: PersonDocument[]) => void;
    onConsentTypeChange: (id: number) => void;
    selectedEncounterId?: string;
}

export const MethodContainer: FC<MethodComponentProps & { method: ConsentMethods, documentManager: UseDocumentManagerType }> = ({ key, method, consentType, patientId, status, onStatusUpdate, onUpdateDocuments, onConsentTypeChange, selectedEncounterId, documentManager }) => {
    
    const addDocumentKey = `add-consent-document-${patientId}`;
    const verbalConsentKey = `verbal-consent-${patientId}`;
    const keyToUse = useMemo(() => method === "VERBAL" ? verbalConsentKey : addDocumentKey, [method, addDocumentKey, verbalConsentKey])
    const { register, unregister } = useDialogContext();

    const handleSave = async () => {
        const saveResult = await documentManager.actions.handleSave();
        return saveResult;
    }

    const validate = () => {
        let validationResult = (documentManager.state.pendingDocuments?.length ?? 0) > 0
        if (method === "VERBAL") {
            validationResult = validationResult || (selectedEncounterId !== undefined && selectedEncounterId.length > 0)
        }
        return validationResult;
    }

    useEffect(() => {
        register(keyToUse, validate, handleSave);
        return () => unregister(keyToUse)
    }, [key, documentManager.state, keyToUse]);

    useEffect(() => {
        documentManager.actions.handleReset();
        documentManager.state.pendingDocuments.length = 0;
    }, [method]);

    return (
        <>
            {
                method === "VERBAL" && (
                    <VerbalConsent
                        key={key}
                        consentType={consentType} 
                        patientId={patientId} 
                        status={status} 
                        onStatusUpdate={onStatusUpdate} 
                        onUpdateDocuments={onUpdateDocuments}
                        onConsentTypeChange={onConsentTypeChange}
                        selectedEncounterId={selectedEncounterId}
                        documentManager={documentManager}
                    />
                )
            }
            <CRow>
                <CCol>
                    <DocumentManager
                        patientId={patientId}
                        defaultMainCategory={configData.CONSENTS_ROOT}
                        disableMainCategory
                        defaultSubCategory={consentType}
                        disableSubCategory={false}
                        showAttachFromDocumentManager={false}
                        showEditAll={false}
                        title={t('patient.detail.consents.adddocumentstitle')}
                        className={styles.documentManagerInModal}
                        state={documentManager.state}
                        actions={documentManager.actions}
                        derived={documentManager.derived}
                        categories={documentManager.categories}
                        isCategoriesLoading={false}
                        cancelUpload={documentManager.cancelUpload}
                        onSubCategoryChange={onConsentTypeChange}
                    />
                </CCol>
            </CRow> 
        </>
    )

}

export default MethodContainer;