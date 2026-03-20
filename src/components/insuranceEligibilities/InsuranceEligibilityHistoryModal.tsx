import { CModal, CModalBody } from "@coreui/react-pro";
import Grid from "components/grid/Grid";
import { ModalHeader } from "components/modals/ModalHeader";
import { useMultiState } from "hooks/useMultiState";
import { t } from "i18next";
import { forwardRef, useEffect, useImperativeHandle } from "react";
import { InsuranceEligibilityHistory } from "services/InsuranceVerificationService";
import { formatDateTime } from "utils/dateUtils";
import EligibilityHistoryDetailModal from "./EligibilityHistoryDetailModal";

interface InsuranceEligibilityHistoryModalProps {
    items?: InsuranceEligibilityHistory[];
    onClose: () => void
}

const InsuranceEligibilityHistoryModal = forwardRef(function InsuranceEligibilityHistoryModal(
    { items, onClose }: InsuranceEligibilityHistoryModalProps,
    ref
) {
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState({
        detailVisible: false,
        visible: false,
        selectedItem: undefined as InsuranceEligibilityHistory | undefined,
    })

    const handleViewDetailClick = (item: InsuranceEligibilityHistory) => {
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
        { key: 'verifiedDate', label: t('coverageEligibility.labels.verifiedDate'), filter: false },
        { key: 'status', label: t('coverageEligibility.labels.status'), filter: false },
        { key: 'detail', label: t('coverageEligibility.labels.detail'), filter: false, sorter: false },
    ];

    const scopedColumns = {
        verifiedDate: (item: InsuranceEligibilityHistory) => {
            return <td>
                {formatDateTime(item.createdDate)}
            </td>
        },
        status: (item: InsuranceEligibilityHistory) => {
            const color = item.insuranceStatus.toUpperCase() === 'ACTIVE' ? "green" : "red";
            const statusText = item.insuranceStatus.charAt(0).toUpperCase() + item.insuranceStatus.slice(1).toLowerCase();
            return <td style={{ color }} >{statusText}</td>
        },
        detail: (item: InsuranceEligibilityHistory) => {
            return <td>
                <a
                    onClick={() => {
                        handleViewDetailClick(item);
                    }}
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
                <ModalHeader titleCode={t('coverageEligibility.titles.eligibilityHistory')} />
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
                componentState.detailVisible && componentState.selectedItem && <EligibilityHistoryDetailModal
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

export default InsuranceEligibilityHistoryModal;
