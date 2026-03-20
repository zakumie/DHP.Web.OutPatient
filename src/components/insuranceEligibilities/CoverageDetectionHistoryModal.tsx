import { CModal, CModalBody } from "@coreui/react-pro";
import Grid from "components/grid/Grid";
import { ModalHeader } from "components/modals/ModalHeader";
import { useMultiState } from "hooks/useMultiState";
import { t } from "i18next";
import { forwardRef, useEffect, useImperativeHandle } from "react";
import { CoverageDetectionHistory } from "services/InsuranceVerificationService";
import { formatDateTime } from "utils/dateUtils";
import CoverageHistoryDetailModal from "./CoverageHistoryDetailModal";

interface CoverageDetectionHistoryModalProps {
    patientId: string;
    lastName: string,
    firstName: string,
    items?: CoverageDetectionHistory[];
    insurances?: any[];
    setInsurances?: (insurances: any[]) => void;
    onClose: () => void;
}
const CoverageDetectionHistoryModal = forwardRef(function CoverageDetectionHistoryModal(
    { patientId, lastName, firstName, items, insurances, onClose, setInsurances }: CoverageDetectionHistoryModalProps,
    ref
) {
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState({
        detailVisible: false,
        visible: false,
        selectedItem: undefined as CoverageDetectionHistory | undefined,
    })

    const handleViewDetailClick = (item: CoverageDetectionHistory) => {
        handleMultipleChange({
            detailVisible: true,
            selectedItem: item
        })
    };

    useImperativeHandle(ref, () => ({
        handleViewDetailClick
    }))

    useEffect(() => {
        handleIndividualChange(true, 'visible')
    }, [handleIndividualChange])

    const columns = [
        { key: 'createdDate', label: t('coverageEligibility.labels.verifiedDate'), filter: false },
        { key: 'coverageStatus', label: t('coverageEligibility.labels.status'), filter: false },
        { key: 'detail', label: t('coverageEligibility.labels.detail'), filter: false, sorter: false },
    ];

    const scopedColumns = {
        createdDate: (item: CoverageDetectionHistory) => {
            return <td>
                {formatDateTime(item.createdDate)}
            </td>
        },
        coverageStatus: (item: CoverageDetectionHistory) => {
            const isActive = item.coverageStatus.toUpperCase() === 'ACTIVE';
            const color = isActive ? "green" : "red";
            const statusText = item.coverageStatus.charAt(0).toUpperCase() + item.coverageStatus.slice(1).toLowerCase();
            return (
                <td style={{ color }} >
                    {statusText}
                </td>
            );
        },
        detail: (item: CoverageDetectionHistory) => {
            return <td>
                <a
                    onClick={() => {
                        handleViewDetailClick(item);
                    }}
                    role="button"
                    className="cursor-pointer"
                >
                    {t("coverageEligibility.labels.viewDetail")}
                </a>
            </td>
        }
    };

    return (
        <>
            <CModal
                size="lg"
                alignment="center"
                visible={componentState.visible}
                onClose={onClose}
            >
                <ModalHeader titleCode={t('coverageEligibility.titles.coverageDetectionHistory')} />
                <CModalBody>
                    <Grid
                        items={items}
                        sortingColumn=""
                        sortingDirection={0}
                        scopedColumns={scopedColumns}
                        columns={columns}
                        allowFilter={false}
                        inputClassName="max-60-vh sticky-header"
                    />
                </CModalBody>
            </CModal>

            {
                componentState.detailVisible && componentState.selectedItem && <CoverageHistoryDetailModal
                    insurances={insurances}
                    patientId={patientId}
                    lastName={lastName}
                    firstName={firstName}
                    setInsurances={setInsurances}
                    selectedItem={componentState.selectedItem}
                    onClose={() => handleMultipleChange({
                        selectedItem: undefined,
                        detailVisible: false
                    })}
                />
            }
        </>
    );
})


export default CoverageDetectionHistoryModal;
