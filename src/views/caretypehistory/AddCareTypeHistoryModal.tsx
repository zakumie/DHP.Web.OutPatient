import { CCol, CDatePicker, CFormSelect, CLoadingButton, CRow } from "@coreui/react-pro"
import { useMultiState } from "hooks/useMultiState"
import { useEffect } from "react"
import AdmissionService, { CareTypeBulkUpdateRequest, CareTypeHistoryItem, CareTypeHistoryItemRequest } from "services/AdmissionService"
import { careTypeHashmap, filterCareTypeOption } from "./utils"
import moment from "moment"
import { useAlert } from "hooks/useAlert"
import { Severity } from "components/notifications/GeneralSnackBar"

interface AddCareTypeHistoryModalProps {
    latestCareTypeHistory: CareTypeHistoryItem | null
    admissionId: string
    orgId: string
    createdBy: string
    handleCloseModal: () => void
}

export const AddCareTypeHistoryModal = ({ latestCareTypeHistory, admissionId, orgId, createdBy, handleCloseModal }: AddCareTypeHistoryModalProps) => {

    useEffect(() => {
        if (latestCareTypeHistory) {
            if (latestCareTypeHistory.careTypeRefId === Number(careTypeHashmap["SNF"])) {
                handleIndividualChange(Number(careTypeHashmap["LTC"]), "careTypeRefId")
            } else {
                handleIndividualChange(Number(careTypeHashmap["SNF"]), "careTypeRefId")
            }
        } else {
            handleIndividualChange(Number(careTypeHashmap["SNF"]), "careTypeRefId")
        }
    }, [latestCareTypeHistory])

    const initialState = {
        careTypeRefId: latestCareTypeHistory ? latestCareTypeHistory.careTypeRefId === Number(careTypeHashmap["SNF"]) ? Number(careTypeHashmap["LTC"]) : Number(careTypeHashmap["SNF"]) : Number(careTypeHashmap["SNF"]),
        effectiveFromDate: new Date(),
        effectiveToDate: null as Date | null,
        isSubmitting: false
    }

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)
    const alert = useAlert()

    const reset = () => {
        handleMultipleChange(initialState)
        handleCloseModal()
    }

    const handleSubmit = async () => {
        if (componentState.isSubmitting) {
            return;
        }
        handleIndividualChange(true, "isSubmitting")
        // Handle Validation Checks
        if (latestCareTypeHistory) {
            if (new Date(componentState.effectiveFromDate) < new Date(latestCareTypeHistory.effectiveFromDate)) {
                alert(Severity.Error, "New Care Type History Effective From Date cannot be before Latest Care Type History Effective From Date")
                handleIndividualChange(false, "isSubmitting")
                return;
            }
        }
        // Handle Request Call
        const admissionService = new AdmissionService()
        const newCareTypeHistoryItem: CareTypeHistoryItemRequest = {
            admissionId: admissionId,
            organizationId: orgId,
            careTypeRefId: componentState.careTypeRefId,
            effectiveFromDate: componentState.effectiveFromDate,
            effectiveToDate: componentState.effectiveToDate,
            createdBy: createdBy
        }
        const existingCareTypeHistoryItems: CareTypeHistoryItem[] = []
        if (latestCareTypeHistory) {
            existingCareTypeHistoryItems.push({
                ...latestCareTypeHistory,
                effectiveToDate: moment(componentState.effectiveFromDate).subtract(1, "day").toDate()
            })
        }
        const bulkRequest: CareTypeBulkUpdateRequest = {
            admissionId: admissionId,
            existingCareTypeHistoryItems: existingCareTypeHistoryItems,
            newCareTypeHistoryItems: [newCareTypeHistoryItem],
            careTypeHistoryItemsToDelete: []
        }
        const result = await admissionService.EditBulkCareTypeHistoryItems(bulkRequest)
        if (result.succeeded) {
            alert(Severity.Success, "Care Type History added with success")
            reset()
        } else {
            handleIndividualChange(false, "isSubmitting")
        }
    }

    return (
        <>
            <CRow className="w-100 px-4 mx-0 my-4">
                <CCol xs={4}>
                    <CFormSelect
                        id="new-care-type-item"
                        className="app-form-input w-100"
                        value={componentState.careTypeRefId}
                        onChange={e => handleIndividualChange(Number(e.target.value), "careTypeRefId")}
                    >
                        {
                            Object.keys(careTypeHashmap).filter(key => filterCareTypeOption(key, [latestCareTypeHistory])).map(key => (
                                <option key={careTypeHashmap[key]} value={careTypeHashmap[key]}>{key}</option>
                            ))
                        }
                    </CFormSelect>
                </CCol>
                <CCol xs={4}>
                    <CDatePicker
                        placeholder="From"
                        date={componentState.effectiveFromDate}
                        onDateChange={(date: Date | null) => handleIndividualChange(date!, "effectiveFromDate")}
                        minDate={latestCareTypeHistory ? latestCareTypeHistory.effectiveFromDate : null}
                        maxDate={componentState.effectiveToDate}
                        cleaner={false}
                        inputReadOnly
                    />
                </CCol>
                <CCol xs={4}>
                    <CDatePicker
                        placeholder="To"
                        date={componentState.effectiveToDate}
                        onDateChange={(date: Date | null) => handleIndividualChange(date!, "effectiveToDate")}
                        cleaner={false}
                        minDate={componentState.effectiveFromDate}
                        disabled
                        inputReadOnly
                    />
                </CCol>
            </CRow>
            <CRow className="w-100 px-4 mx-0 mb-4">
                <CCol xs={{ span: 4, offset: 8 }} className="d-flex flex-row align-items-center justify-content-center">
                    <div
                        className="fw-bold"
                        style={{
                            backgroundColor: "#9DA5B1",
                            borderRadius: 4,
                            padding: "8px 16px",
                            color: "white",
                            cursor: "pointer"
                        }}
                        onClick={reset}
                    >
                        Cancel
                    </div>
                    <CLoadingButton
                        className="fw-bold"
                        style={{
                            backgroundColor: "#179AD3",
                            borderRadius: 4,
                            padding: "8px 16px",
                            color: "white",
                            marginLeft: "16px",
                        }}
                        onClick={handleSubmit}
                        loading={componentState.isSubmitting}
                        disabled={componentState.isSubmitting}
                    >
                        Save
                    </CLoadingButton>
                </CCol>
            </CRow>
        </>
    )

}