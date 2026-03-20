import { CModal, CSpinner } from "@coreui/react-pro";
import { ModalHeader } from "components/modals/ModalHeader";
import { useService } from "contexts/ServicesContext";
import { useMultiState } from "hooks/useMultiState";
import { useEffect } from "react";
import InsuranceVerificationService, { InsuranceEligibilityHistory, InsuranceHistoryResponse, sanitizeHtml } from "services/InsuranceVerificationService";
import ShadowHtmlView from "./ShadowHtmlView";
import { t } from "i18next";
import { useAlert } from "hooks/useAlert";
import { Severity } from "components/notifications/GeneralSnackBar";

interface EligibilityHistoryDetailModalProps {
    selectedItem: InsuranceEligibilityHistory,
    onClose: () => void
}

export default function EligibilityHistoryDetailModal({ selectedItem, onClose }: EligibilityHistoryDetailModalProps) {
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState({
        detailVisible: false,
        history: undefined as InsuranceHistoryResponse | undefined,
        loading: false
    })
    const alert = useAlert();
    const insuranceService = useService(InsuranceVerificationService);

    const fetchDetail = async (id: string) => {
        handleMultipleChange({
            loading: true,
            detailVisible: true
        })
        await insuranceService
            .GetEligibilityHistoryDetail(id)
            .then((res) => {
                if (!res) {
                    alert(Severity.Error, t('coverageEligibility.notifications.eligibilityFetchError'));
                    handleIndividualChange(false, 'detailVisible')
                    return;
                }

                res.htmlContent = sanitizeHtml(res);
                handleIndividualChange(res, 'history');
            })
            .catch((error) => {
                alert(Severity.Error, t('coverageEligibility.notifications.fetchEligibilityFailed'));
            })
            .finally(() => {
                handleIndividualChange(false, 'loading');
            });
    };

    useEffect(() => {
        fetchDetail(selectedItem.id);
    }, [selectedItem.id])

    return (
        <>
            <CModal
                size="xl"
                alignment="center"
                backdrop="static"
                visible={componentState.detailVisible}
                onClose={onClose}
            >
                <ModalHeader titleCode={t('coverageEligibility.titles.eligibilityHistory')} />
                {componentState.loading ? (
                    <div className="p-3 d-flex justify-content-center">
                        <CSpinner color="primary" variant="grow" />
                    </div>
                ) : (
                    <div style={{ height: '70vh', overflow: 'scroll' }}>
                        <ShadowHtmlView html={componentState.history?.htmlContent || ''} />
                    </div>
                )}
            </CModal>
        </>
    );
}
