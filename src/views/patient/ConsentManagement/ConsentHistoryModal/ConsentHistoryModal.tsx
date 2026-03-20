import { CButton, CCard, CCardBody, CCol, CFormLabel, CRow, CTableDataCell, CTooltip } from "@coreui/react-pro";
import { useMultiState } from "hooks/useMultiState";
import { t } from "i18next";
import { FC, memo, SyntheticEvent, useCallback, useEffect, useMemo } from "react";
import NewConsentModal from "../NewConsentModal";
import { useService } from "contexts/ServicesContext";
import ConsentService, { ConsentHistory } from "services/ConsentService";
import Grid from "components/grid/Grid";
import { formatFullName } from "helpers/GlobalHelper";
import ActionButton from "components/buttons/ActionButton";
import { DeleteModal } from "components/modals/DeleteModal";
import ModalDialog from "../ModalDialog";
import PreviewModal from "../PreviewModal/PreviewModal";
import { DialogProvider } from "contexts/DialogContext";
import CIcon from "@coreui/icons-react";
import { cilTrash } from "@coreui/icons";
import { RedirectToNote } from "helpers/MenuHelper";
import { useSelector } from "react-redux";
import { userSelector } from "selectors/rootSelectors";
import { useGlobalContext } from "hooks/useCustomContexts";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { useAlerts } from "hooks/useAlert";

type ConsentHistoryModalProps = {
    showModal: boolean;
    onClose: () => void;
    patientId: string;
    patientFirstName: string;
    patientLastName: string;
    providerId: string;
    facilityId: string;
}

const ConsentHistoryModal : FC<ConsentHistoryModalProps> = (props: ConsentHistoryModalProps) => {
    const { showError, showSuccess, } = useAlerts();
    const initialState = {
        isLoading: false,
        showNewConsentModal: false,
        showPreviewModal: false,
        reloadRequired: 0,
        showDeleteModal: false,
        activeItem: null as ConsentHistory | null,

        data: [] as ConsentHistory[]
    };

    type ConsentItem = ConsentHistory & {
        consentDateFormatted: string;
        providerFullName: string;
        hasLinkedDocuments: boolean;
    }

    const consentService = useService(ConsentService);
    const { componentState, handleMultipleChange, handleIndividualChange } = useMultiState(initialState);
    const user = useSelector(userSelector)
    const globalContext = useGlobalContext()

    const loadConsentHistory = useCallback(async () => {
        handleIndividualChange(true, "isLoading");
        // Load any necessary data here, e.g., consent history
        const r = await consentService.LoadConsentHistory(props.patientId)
        if(r.success) {
            handleMultipleChange({
                isLoading: false,
                data: r.value,
            });
            showSuccess('Consent history loaded successfully');
        } else {
            showError('Error loading consent history');
            handleMultipleChange({
                isLoading: false,
            });
        }
    }, []);


    useEffect(() => {
        loadConsentHistory();
    }, [props.patientId, consentService, componentState.reloadRequired]);

    const gridItems = useMemo(() => {
        if(componentState.data.length === 0) {
            return [] as ConsentItem[];
        }
        return componentState.data.map(item => ({
            ...item,
            consentDateFormatted: new Date(item.consentDate).toLocaleDateString(),
            providerFullName: formatFullName(item.providerFirstName, item.providerLastName),
        })) as ConsentItem[];
    }, [componentState.data]);

    const columns = [
        { 
            key: 'consentDateFormatted', 
            label: t('patient.detail.consents.historyconsentdate'), 
        },
        { 
            key: 'consentTypeName', 
            label: t('patient.detail.consents.historyconsenttype'), 
        },
        { 
            key: 'status', 
            label: t('patient.detail.consents.historyconsentstatus'), 
        },
        { 
            key: 'consentMethodName', 
            label: t('patient.detail.consents.historyconsentmethod'), 
        },
        { 
            key: 'providerFullName', 
            label: t('patient.detail.consents.historyconsentprovidername'), 
        },
        {
            key: 'linkedEncounter',
            label: "Linked Encounter"
        },
        {
            key: 'actions', 
            label: t('global.grids.header.actions'),
            filter: false,
            sorter: false,
        }
    ];

    const ActionsCell = (item: ConsentItem) => (
        <CTableDataCell>
            <CButton
                color="danger"
                variant="ghost"
                size="sm"
                onClick={(e) => { 
                    e.stopPropagation(); 
                    handleMultipleChange({
                        showDeleteModal: true,
                        activeItem: item,
                    });
                }} 
            >
            <CTooltip content={t('patient.detail.consents.historydeletetooltip')}>
                <CIcon icon={cilTrash} />
            </CTooltip>
            </CButton>
            {
                item.hasLinkedDocuments &&
                <ActionButton 
                    onClick={(e) => { 
                        e.stopPropagation(); 
                        handleMultipleChange({
                            showPreviewModal: true,
                            activeItem: item,
                        });
                    }} 
                    inputClassName="app-edit-btn fs-6"
                    text={t('patient.detail.consents.consentpreview')}
                    isOutline
                    tooltipText={t('patient.detail.consents.consentpreviewtooltip')}
                />
            }

        </CTableDataCell>
    );

    const LinkedEncounterCell = (item: ConsentItem) => {
        const linkedEncounter = item.linkedEncounter;
        return (
            <CTableDataCell>
                {
                    linkedEncounter === null ? <span></span> : 
                    <div 
                        onClick={() => RedirectToNote(
                            user.claims,
                            linkedEncounter.encounterId,
                            linkedEncounter.encounterTypeRefId.toString(),
                            props.patientFirstName,
                            props.patientLastName,
                            props.patientId,
                            globalContext
                        )}
                        className="fw-bold active-link"
                    >
                        {linkedEncounter.linkedEncounter}
                    </div>
                }
            </CTableDataCell>
        )
    }

    const scopedColumns = {
        actions: ActionsCell,
        linkedEncounter: LinkedEncounterCell
    }
    
    const onShowNewConsent = () => {
        handleIndividualChange(true, "showNewConsentModal");
    };
    
    const onCloseNewConsentModal = () => {
        loadConsentHistory();
        handleIndividualChange(false, "showNewConsentModal");
    };

    const entityName = useMemo(() => ({
        entityName: `${componentState.activeItem?.consentTypeName} -- ${componentState.activeItem?.consentDate}`,
    }), [componentState.activeItem]);

    return (
    <>
    {props.showModal &&
        <ModalDialog
            show={props.showModal}
            onClose={props.onClose}
            title={t('patient.detail.consents.historymodaltitle')}
            size="xl"
            alignment="center"
            backdrop="static"
            modalClassName="consent-history-modal"
            bodyClassName="form-body"
        >
            <ModalDialog.Content>
                <CCard className="mh30rem">
                <CCardBody className="app-card-body">        
                <CRow>
                    <CCol md={6}>
                        <CFormLabel>
                            <label style={{ 
                                fontWeight: "bold", 
                                fontSize: '14px', 
                                color: "#000000", 
                                marginBottom: "0.5rem", 
                                whiteSpace: 'nowrap' 
                                }}
                                >
                                {t('patient.detail.consents.historylabel')}
                            </label>
                        </CFormLabel>
                    </CCol>
                    <CCol md={6}>
                        <div className="d-flex align-items-right justify-content-end gap-3">
                            <ActionButton 
                                onClick={onShowNewConsent}
                                inputClassName="app-edit-btn fs-6"
                                text={t('patient.detail.consents.newconsentlabel')}
                                isOutline
                            />
                        </div>
                    </CCol>
                </CRow>
                <CRow>
                    <CCol md={12}>
                        <Grid 
                            columns={columns}
                            scopedColumns={scopedColumns}
                            sortingColumn={'patientLastName'}
                            sortingDirection={'asc'}
                            loading={componentState.isLoading}
                            items={gridItems}
                            responsive
                            striped={false}
                            pagination={true}
                            tableClassName="white-bg"
                            bodyClassName="white-bg"
                            inputClassName="table-ccm sticky-header"
                        />
                    </CCol>
                </CRow>
                </CCardBody>
                </CCard>
            </ModalDialog.Content>
            <ModalDialog.FooterContent>
                <TertiaryButton className="me-2" onClick={props.onClose}>
                    {t('global.buttons.text.close')}
                </TertiaryButton>
            </ModalDialog.FooterContent>
        </ModalDialog>
    }
    {componentState.showNewConsentModal &&
    <DialogProvider>
        <NewConsentModal 
            showModal={componentState.showNewConsentModal}
            onClose={onCloseNewConsentModal}
            patientId={props.patientId}
            providerId={props.providerId}
            facilityId={props.facilityId}
            />
    </DialogProvider>
    }
    {componentState.showPreviewModal &&
    <PreviewModal 
        showModal={componentState.showPreviewModal}
        onClose={() => handleIndividualChange(false, "showPreviewModal")}
        consentId={componentState.activeItem?.id || ''}
        />
    }
    {componentState.showDeleteModal &&
      <div onClick={(e: SyntheticEvent) => e.stopPropagation()}>
        <DeleteModal
            visible={componentState.showDeleteModal}
            handleVisible={(b: boolean) => (handleIndividualChange(b, "showDeleteModal"))}
            deleteFunction={async (e: string) => {
                if(componentState.activeItem === null) {
                    return Promise.resolve({
                        succeeded: false,
                        errors: [],
                    });
                }

                handleIndividualChange(true, "isLoading");

                await consentService.DeleteConsent(componentState.activeItem!.id);
                await loadConsentHistory();

                handleMultipleChange({
                    showDeleteModal: false,
                    activeItem: null,
                    isLoading: false,
                });
                return {
                    succeeded: true,
                    errors: [],
                };
            }}
            notificationMessage={t('global.notification.deleted', entityName)}
            itemToDelete={componentState.activeItem}
            callback={async () => {}}
            deleteText={t('global.modals.deleteText', entityName)}
            deleteTitle={t('global.modals.deleteTitle', entityName)}
        />
      </div>
    }
    </>
  );
}

export default memo(ConsentHistoryModal);
