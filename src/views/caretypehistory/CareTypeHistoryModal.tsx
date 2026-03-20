import { CCol, CModal, CRow } from "@coreui/react-pro"
import { ModalHeader } from "components/modals/ModalHeader";
import { useEffect, useState } from "react";
import AdmissionService, { CareTypeHistoryItem } from "services/AdmissionService";
import { careTypeRefIdToLabelHashmap, sortCareTypeHistoryItem } from "./utils";
import moment from "moment";
import addcaretype from "assets/images/actions/addcaretype.png"
import { CareTypeHistoryModalBody } from "./CareTypeHistoryModalBody";
import { t } from "i18next";
import { AddCareTypeHistoryModal } from "./AddCareTypeHistoryModal";
import { HasUserPermission } from "helpers/GlobalHelper";
import configData from "config.json"
import { useGlobalContext } from "hooks/useCustomContexts";

interface CareTypeHistoryPreviewProps {
    admissionId: string;
    orgId: string;
    showModal: boolean;
    handleCloseModal: () => void;
    createdBy: string;
    refreshParentData?: () => any;
    patientName?: string;
    notDischarged?: boolean;
}

enum CareTypeHistoryModalStep {
    PREVIEW,
    EDIT,
    ADD
}

export const CareTypeHistoryModal = ({ admissionId, orgId, showModal, handleCloseModal, createdBy, refreshParentData, patientName, notDischarged = true }: CareTypeHistoryPreviewProps) => {

    const [careTypeHistory, setCareTypeHistory] = useState<CareTypeHistoryItem[]>([])
    const [careTypeHistoryModalStep, setCareTypeHistoryModalStep] = useState<CareTypeHistoryModalStep>(CareTypeHistoryModalStep.PREVIEW)
    const globalInfo = useGlobalContext()
    const canEditCareType = HasUserPermission(configData.PERMISSIONS.UPDATE_CARETYPE, globalInfo?.Permissions) && notDischarged

    const fetchCareTypeHistory = async (admissionId: string) => {
        const admissionService = new AdmissionService()
        const careTypeHistory = await admissionService.GetCareTypeHistoryByAdmissionId(admissionId)
        const sortedHistory = careTypeHistory.sort(sortCareTypeHistoryItem)
        setCareTypeHistory(sortedHistory)
    }
    
    useEffect(() => {
        if (showModal && admissionId.length > 0) {
            fetchCareTypeHistory(admissionId)
        }
    }, [admissionId, showModal])

    const handleClose = () => {
        setCareTypeHistoryModalStep(CareTypeHistoryModalStep.PREVIEW)
        handleCloseModal()
    }

    const reset = () => {
        setCareTypeHistoryModalStep(CareTypeHistoryModalStep.PREVIEW)
        fetchCareTypeHistory(admissionId)
        if (refreshParentData) {
            refreshParentData()
        }
    }

    return (
        <>
            <CModal id="care-type-history-modal" size="lg" alignment="center" backdrop="static" visible={showModal} onClose={handleClose}>
                <ModalHeader titleCode={`${careTypeHistoryModalStep ===  CareTypeHistoryModalStep.ADD ? "Add Care Type" : t('caretype.labels.caretype')}${patientName ? ` - ${patientName}` : ""}`} selectedParts={true} />
                <CRow className="py-4 w-100 m-0">
                    {
                        careTypeHistoryModalStep === CareTypeHistoryModalStep.PREVIEW &&
                        <>
                            <CCol xs={3} className="d-flex justify-content-end align-items-center">
                                {t('caretype.labels.caretype')}:
                            </CCol>
                            <CCol xs={6} className="d-flex flex-column">
                                {
                                    careTypeHistory.map(cthItem => (
                                        <div className={`step${cthItem.effectiveToDate ? "" : " completed"}`} key={cthItem.id}>
                                            <div className="v-stepper">
                                                <div className="circle"></div>
                                            </div>
                                            <div style={{ marginLeft: "8px" }}>
                                                <span className="fw-bold" style={{ fontSize: "14px" }}>
                                                    {careTypeRefIdToLabelHashmap[cthItem.careTypeRefId]}
                                                </span>
                                                &nbsp;
                                                <span style={{ fontSize: "14px", color: "#475467" }}>
                                                    ({moment(cthItem.effectiveFromDate).format("MM/DD/YYYY")} - {cthItem.effectiveToDate ? moment(cthItem.effectiveToDate).format("MM/DD/YYYY") : t("caretype.labels.present")})
                                                </span>
                                            </div>                                        
                                        </div>
                                    ))
                                }
                            </CCol>
                            {
                                canEditCareType && 
                                <CCol xs={3} className="d-flex align-items-center justify-content-center">
                                    <div
                                        className="fw-bold secondary-btn"
                                        onClick={() => setCareTypeHistoryModalStep(CareTypeHistoryModalStep.EDIT)}
                                    >
                                        {t("global.buttons.text.edit")}
                                    </div>
                                </CCol>
                            }
                        </>
                    }
                    {
                        careTypeHistoryModalStep === CareTypeHistoryModalStep.EDIT &&
                        <>
                            <CRow className="w-100 px-4 m-0">
                                <CCol xs={3} className="p-0 d-flex align-items-center justify-content-center">
                                    <span className="fw-bold" style={{ fontSize: "14px", color: "#107DAC" }}>{t('caretype.labels.caretype')}</span>
                                </CCol>
                                <CCol xs={6}>
                                <hr style={{ color: "#D0DDEA" }} />
                                </CCol>
                                <CCol xs={3} className="p-0 d-flex align-items-center justify-content-center" style={{ cursor: "pointer" }} onClick={() => setCareTypeHistoryModalStep(CareTypeHistoryModalStep.ADD)}>
                                    <span style={{ marginRight: "24px" }}>{t("caretype.labels.addcaretype")}</span>
                                    <img src={addcaretype}/>
                                </CCol>
                            </CRow>
                            <CRow className="w-100 px-4 m-0">
                                <CCol xs={12}>
                                    <CareTypeHistoryModalBody 
                                        careTypeHistoryItemList={careTypeHistory} 
                                        resetToPreview={reset}
                                    />
                                </CCol>
                            </CRow>
                            <CRow className="pt-3">
                                <CCol xs={{ span: 4, offset: 8 }} className="d-flex align-items-center justify-content-center" style={{ fontSize: "14px" }}>
                                    <div
                                        className="fw-bold cancel-btn"
                                        onClick={() => setCareTypeHistoryModalStep(CareTypeHistoryModalStep.PREVIEW)}
                                    >
                                        {t('global.buttons.text.close')}
                                    </div>
                                    <div
                                        className="fw-bold primary-btn ms-3"
                                        onClick={() => setCareTypeHistoryModalStep(CareTypeHistoryModalStep.PREVIEW)}
                                    >
                                        {t('global.buttons.text.finish')}
                                    </div>
                                </CCol>
                            </CRow>
                        </>
                    }
                    {
                        careTypeHistoryModalStep === CareTypeHistoryModalStep.ADD &&
                        <AddCareTypeHistoryModal
                            latestCareTypeHistory={careTypeHistory.length > 0 ? careTypeHistory[0] : null}
                            admissionId={admissionId}
                            orgId={orgId}
                            createdBy={createdBy}
                            handleCloseModal={reset}
                        />
                    }
                </CRow>
            </CModal>
        </>
    )

}