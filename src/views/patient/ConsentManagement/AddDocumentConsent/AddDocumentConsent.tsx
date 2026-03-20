import { CCol, CRow } from '@coreui/react-pro';
import { FC, useEffect } from 'react';
import { MethodComponentProps } from '../MethodContainer/MethodContainer';
import configData from 'config.json';
import { DocumentManager } from 'modules/PersonDocumentsManager/components/DocumentManager/DocumentManager';
import styles from 'modules/PersonDocumentsManager/styles.module.css';
import { DocumentManagerConfig, useDocumentManager } from 'modules/PersonDocumentsManager/hooks/useDocumentManager';
import { useDialogContext, } from "contexts/DialogContext";
import { t } from 'i18next';

const AddDocumentConsent: FC<MethodComponentProps> = (props: MethodComponentProps) => {
    const key = `add-consent-document-${props.patientId}`;
    const { register, unregister, } = useDialogContext();

    const dmc: DocumentManagerConfig = {
        patientId: props.patientId,
        defaultMainCategory: configData.CONSENTS_ROOT,
        defaultSubCategory: props.consentType,
        disableMainCategory: false,
        disableSubCategory: false,
        showAttachFromDocumentManager: true,
    }

    const {
        state,
        actions,
        derived,
        categories,
        cancelUpload,
    } = useDocumentManager(
        dmc,
        (pendingDocuments) => {
            props.onUpdateDocuments(pendingDocuments);
        }
    );

    const handleSave = async () => {
        const saveResult = await actions.handleSave();
        return saveResult;
    }

    const validate = () => {
        const validationResult = (state.pendingDocuments?.length ?? 0) > 0;
        return validationResult;
    }

    useEffect(() => {
        register(key, validate, handleSave);

        return () => unregister(key);
    }, [props.key, state]);

    return (
        <CRow>
            <CCol>
                <DocumentManager
                    patientId={props.patientId}
                    defaultMainCategory={configData.CONSENTS_ROOT}
                    disableMainCategory={true}
                    defaultSubCategory={props.consentType}
                    disableSubCategory={false}
                    showAttachFromDocumentManager={false}
                    showEditAll={false}
                    title={t('patient.detail.consents.adddocumentstitle')}
                    className={styles.documentManagerInModal}
                    state={state}
                    actions={actions}
                    derived={derived}
                    categories={categories}
                    isCategoriesLoading={false}
                    cancelUpload={cancelUpload}
                    onSubCategoryChange={props.onConsentTypeChange}
                />
            </CCol>
        </CRow>
    );
};

export default AddDocumentConsent;