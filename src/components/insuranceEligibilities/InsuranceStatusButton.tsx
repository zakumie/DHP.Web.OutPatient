import { CButton, CSpinner, CTooltip } from "@coreui/react-pro";
import { useService } from "contexts/ServicesContext";
import { useMultiState } from "hooks/useMultiState";
import { useMemo, useRef } from "react";
import InsuranceVerificationService, { InsuranceEligibilityHistory, sortByCreatedDateDesc } from "services/InsuranceVerificationService";
import unchecked from 'assets/images/insurances/unchecked.svg'
import checked from 'assets/images/insurances/checked.svg'
import unknown from 'assets/images/insurances/unknown.svg'
import { useAlert } from "hooks/useAlert";
import { Severity } from "components/notifications/GeneralSnackBar";
import InsuranceEligibilityHistoryModal from "./InsuranceEligibilityHistoryModal";
import { t } from "i18next";

interface InsuranceStatusButtonProps {
    orgId?: string;
    insuranceId?: string;
    histories?: InsuranceEligibilityHistory[];
    canView: boolean;
    canCheck: boolean
}

export default function InsuranceStatusButton({ orgId, insuranceId, histories, canView, canCheck }: InsuranceStatusButtonProps) {
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState({
        loading: false,
        newHistories: [] as InsuranceEligibilityHistory[],
        historyVisible: false
    })

    const modalRef = useRef<any>(undefined);

    const alert = useAlert();

    const insuranceVerificationService = useService(InsuranceVerificationService)

    const handleCheckEligibility = async () => {
        if (insuranceId) {
            handleIndividualChange(true, 'loading')
            const res = await insuranceVerificationService.InsuranceVerification(insuranceId, orgId)
            if (res.succeeded) {
                alert(Severity.Success, t('coverageEligibility.notifications.eligibilitySuccess'));

                if (canView) {
                    const fetchedHistories = await insuranceVerificationService.GetEligibilityHistories(insuranceId);
                    const newHistories = sortByCreatedDateDesc(fetchedHistories);
                    handleMultipleChange({
                        newHistories,
                        historyVisible: true,
                    })

                    if (newHistories.length > 0 && modalRef.current) {
                        modalRef.current.handleViewDetailClick(newHistories[0]);
                    }
                }

            } else {
                alert(Severity.Error, res.errors.map(e => e.description).join(', '));
            }
            handleIndividualChange(false, 'loading')
        }
    }

    const sortedHistories = useMemo(() => {
        if (componentState.newHistories.length > 0) {
            return componentState.newHistories;
        }

        if (histories) {
            return sortByCreatedDateDesc(histories);
        }
        return [];
    }, [histories, componentState.newHistories]);

    const statusIcon = useMemo(() => {
        if (!sortedHistories || sortedHistories.length === 0) {
            return unchecked;
        } else {

            if (sortedHistories[0].insuranceStatus.toUpperCase() === 'ACTIVE') {
                return checked;
            }
            return unknown;
        }
    }, [sortedHistories])

    return (
        <>
            {canView && <img src={statusIcon} className='cursor-pointer' onClick={() => handleIndividualChange(true, 'historyVisible')} />}
            {canCheck && <CButton disabled={!insuranceId || componentState.loading}
                            color="primary"
                            variant="outline"
                            shape="square"
                            className='app-edit-btn ms-1'
                            size="sm"
                            onClick={handleCheckEligibility}>
                            {componentState.loading && <CSpinner style={{ width: '12px', height: '12px', fontSize: '8px' }} className="me-1" />}
                            {t('coverageEligibility.buttons.checkEligibility')}
                            </CButton>
            }

            {
                sortedHistories && componentState.historyVisible && <InsuranceEligibilityHistoryModal
                    ref={modalRef}
                    onClose={() => handleIndividualChange(false, 'historyVisible')}
                    items={sortedHistories} />
            }
        </>
    );
}
