import { CButton, CSpinner, CTooltip } from "@coreui/react-pro";
import { useService } from "contexts/ServicesContext";
import { useMultiState } from "hooks/useMultiState";
import { useMemo, useRef } from "react";
import InsuranceVerificationService, { CoverageDetectionHistory, sortByCreatedDateDesc } from "services/InsuranceVerificationService";
import unchecked from 'assets/images/insurances/unchecked.svg'
import checked from 'assets/images/insurances/checked.svg'
import unknown from 'assets/images/insurances/unknown.svg'
import { useAlert } from "hooks/useAlert";
import { Severity } from "components/notifications/GeneralSnackBar";
import CoverageDetectionHistoryModal from "./CoverageDetectionHistoryModal";
import { t } from "i18next";
import { Tooltip } from "recharts";

interface CoverageStatusButtonProps {
    orgId?: string;
    patientId?: string;
    lastName?: string;
    firstName?: string;
    histories?: CoverageDetectionHistory[];
    insurances?: any[],
    setInsurances?: (insurances: any[]) => void;
    canView: boolean;
    canCheck: boolean
}

export default function CoverageStatusButton({ orgId, patientId, lastName, firstName, histories, canView, canCheck, insurances, setInsurances }: CoverageStatusButtonProps) {
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState({
        loading: false,
        newHistories: [] as CoverageDetectionHistory[],
        historyVisible: false
    })

    const modalRef = useRef<any>(undefined);
    const alert = useAlert();
    const insuranceVerificationService = useService(InsuranceVerificationService)

    const handleCoverageDetection = async () => {
        if (patientId) {
            handleIndividualChange(true, 'loading')
            const res = await insuranceVerificationService.CoverageDetection(patientId, orgId)
            if (res.succeeded) {
                alert(Severity.Success, t('coverageEligibility.notifications.coverageSuccess'));
                if (canView) {
                    const fetchedHistories = await insuranceVerificationService.GetCoverageHistories(patientId);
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
            if (sortedHistories[0].coverageStatus?.toUpperCase() === 'ACTIVE') {
                return checked;
            }
            return unknown;
        }
    }, [sortedHistories])

    return (
        <>
            {canView && <img src={statusIcon} className='cursor-pointer' onClick={() => handleIndividualChange(true, 'historyVisible')} />}
            {canCheck && <CButton
                            disabled={!patientId || componentState.loading}
                            color="primary"
                            variant="outline"
                            shape="square"
                            className="app-edit-btn ms-1"
                            size="sm"
                            onClick={handleCoverageDetection}
                        >
                            {componentState.loading && <CSpinner size="sm" className="me-1" />}
                            {t('coverageEligibility.buttons.checkCoverage')}
                        </CButton>
            }

            {
                sortedHistories && componentState.historyVisible && <CoverageDetectionHistoryModal
                    patientId={patientId ?? ''}
                    lastName={lastName ?? ''}
                    firstName={firstName ?? ''}
                    insurances={insurances}
                    setInsurances={setInsurances}
                    ref={modalRef}
                    onClose={() => handleIndividualChange(false, 'historyVisible')}
                    items={sortedHistories} />
            }
        </>
    );
}
