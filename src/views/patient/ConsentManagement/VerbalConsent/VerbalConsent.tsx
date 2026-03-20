import { CCol, CRow } from '@coreui/react-pro';
import { FC, useEffect, useRef, useState } from 'react';
import { t } from 'i18next';
import ModalDialog from '../ModalDialog';
import VerbalConsentDocument, { VerbalPdfRef } from '../VerbalConsentDocument/VerbalConsentDocument';
import { MethodComponentProps } from '../MethodContainer/MethodContainer';
import { useService } from 'contexts/ServicesContext';
import PersonService from 'services/PersonService';
import { formatFullName } from 'helpers/GlobalHelper';
import configData from 'config.json';
import { UseDocumentManagerType } from 'modules/PersonDocumentsManager/hooks/useDocumentManager';
import { createPendingDocument, generateTempId } from 'modules/PersonDocumentsManager/utils/documentHelpers';
import { INPUT_TEXT_MAX_LENGTH } from 'constants/globalConstants';
import { SecondaryButton } from 'components/buttons/SecondaryButton';
import { TertiaryButton } from 'components/buttons/TertiaryButton';
import { PrimaryLoadingButton } from 'components/buttons/PrimaryButton';
import TextAreaControl from 'components/form/TextAreaControl';

const VerbalConsent: FC<MethodComponentProps & { documentManager: UseDocumentManagerType }> = (props) => {
    const personService = useService(PersonService);
    const documentRef = useRef<VerbalPdfRef>(null);
    const [showPreview, setShowPreview] = useState(false);
    const [greeting, setGreeting] = useState('');
    const [patientName, setPatientName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    
    const handlePreview = () => {
        setShowPreview(true);
    }

    const handleDMSave = async () => {        
        if(!documentRef.current) {
            // TODO: report missing file
            return;
        }

        setIsSaving(true);

        const toSave = await documentRef.current?.getDocument();
        const fileName = `${patientName} -- verbal consent.pdf`;
        const fileId = generateTempId(5);
        const file = new File([toSave], fileName, { type: toSave.type});
        const pendinggDoc = createPendingDocument(
            fileId,
            file,
            configData.CONSENTS_ROOT,
            props.consentType,
            props.patientId,
            ''
        );
        // props.documentManager.state.pendingDocuments.push(pendinggDoc);
        props.documentManager.actions.handleDocumentsProcessed([pendinggDoc])

        setIsSaving(false);
        setShowPreview(false);
    }

    useEffect(() => {
        (async () => {
            const p = await personService.getPatientDetail(props.patientId);
            if(p.data) {
                const patientModel = p.data;
                setPatientName(formatFullName(patientModel.firstname, patientModel.lastname));
            } else {
                console.error('Error loading patient details', p);
            }
        })();
    }, [personService, props.patientId]);

    return (
        <>

        <CRow>
            <CCol>
                <SecondaryButton type='button' onClick={handlePreview}>
                    {t('patient.detail.consents.verbalpreparedocument')}
                </SecondaryButton>             
            </CCol>
        </CRow>

        <CRow>
            <CCol md={12}>
                <TextAreaControl
                        value={greeting}
                        maxLength={INPUT_TEXT_MAX_LENGTH}
                        style={{
                            width: "100%",
                            marginTop: '7px',
                            marginBottom: '7px'
                        }}
                        id="input-el-disclaimer"
                        onChange={(e) => setGreeting(e.target.value)}
                        data-keyphrase={''}
                        data-functionid={''}
                        disabled={false} inputId="input-el-disclaimer" inputLabel={t('patient.detail.consents.verbaldisclaimer')} />
            </CCol>
        </CRow>
        {showPreview &&
        <ModalDialog 
            show={showPreview}
            onClose={() => setShowPreview(false)}
            title={t('patient.detail.consents.verbalpreviewtitle', { username: patientName })}
        >
            <ModalDialog.Content>
                <VerbalConsentDocument 
                    ref={documentRef}
                    userName={patientName} 
                    greeting={greeting} 
                />
            </ModalDialog.Content>
            <ModalDialog.FooterContent>
                <TertiaryButton onClick={() => setShowPreview(false)}>
                    {t('global.buttons.text.close')}
                </TertiaryButton>
                <PrimaryLoadingButton onClick={handleDMSave} className='ms-2' type='submit' loading={isSaving} disabled={isSaving}>
                    {t('global.buttons.text.update')}
                </PrimaryLoadingButton>
            </ModalDialog.FooterContent>
        </ModalDialog>
        }
        </>
    );
};

export default VerbalConsent;