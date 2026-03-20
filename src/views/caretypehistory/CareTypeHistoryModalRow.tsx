import { CCol, CDatePicker, CFormSelect } from "@coreui/react-pro";
import AdmissionService, { CareTypeBulkUpdateRequest, CareTypeHistoryItem } from "services/AdmissionService"
import { careTypeHashmap, filterCareTypeOption } from "./utils";
import deletecaretype from "assets/images/actions/deletecaretype.png"
import { useMultiState } from "hooks/useMultiState";
import { useAlert } from "hooks/useAlert";
import moment from "moment";
import { t } from "i18next";
import { Severity } from "components/notifications/GeneralSnackBar";

interface CareTypeHistoryModalRowProps {
    careTypeHistoryItem: CareTypeHistoryItem;
    resetToPreview: () => void;
    previousCareTypeHistoryItem: CareTypeHistoryItem | null;
    nextCareTypeHistoryItem: CareTypeHistoryItem | null;
    careTypeHistoryItemList: CareTypeHistoryItem[]
}

export const CareTypeHistoryModalRow = ({careTypeHistoryItem, resetToPreview, previousCareTypeHistoryItem, nextCareTypeHistoryItem, careTypeHistoryItemList}: CareTypeHistoryModalRowProps) => {

    const initialState = {
        careTypeRefId: careTypeHistoryItem.careTypeRefId,
        effectiveFromDate: careTypeHistoryItem.effectiveFromDate,
        effectiveToDate: careTypeHistoryItem.effectiveToDate,
        careTypeRefIdChanged: false,
        fromDateChanged: false,
        toDateChanged: false,
        isSaving: false
    }
    const { componentState, handleMultipleChange } = useMultiState(initialState)
    const deletable = !(previousCareTypeHistoryItem === null && nextCareTypeHistoryItem === null) && nextCareTypeHistoryItem === null
    const changeMade = componentState.careTypeRefIdChanged || componentState.fromDateChanged || componentState.toDateChanged
    const admissionService = new AdmissionService()
    const alert = useAlert()

    /*
     * Handle logic upon user submission of editing a care type history item
     */
    const handleEditCareTypeHistory = async () => {
        // Handle Checks
        if (previousCareTypeHistoryItem && componentState.fromDateChanged) {
            // Prevent edit if new effectiveFromDate exceeds the previous effectiveFromDate
            if (new Date(componentState.effectiveFromDate) < new Date(previousCareTypeHistoryItem.effectiveFromDate)) {
                alert(Severity.Error, "New effective from date cannot exceed the prior care type history item effective from date")
                return;
            }
            // Prevent edit if new effectiveDate is not at least less than or equal to the previous effectiveToDate
            if (moment(componentState.effectiveFromDate).diff(moment(previousCareTypeHistoryItem.effectiveToDate), "days") >= 1) {
                alert(Severity.Error, "Effective From Date must at least be adjacent to the previous Care Type History Item effective from date")
                return;
            }
        }
        // If there is a next Care Type History Item, that means it is not the latest. There is no null to date then
        if (nextCareTypeHistoryItem && componentState.toDateChanged) {
            // Prevent edit if new effectiveToDate exceeds the next effectiveToDate
            if (nextCareTypeHistoryItem.effectiveToDate && moment(componentState.effectiveToDate!).diff(moment(nextCareTypeHistoryItem.effectiveToDate), "days") >= 1) {
                alert(Severity.Error, "New effective to date cannot exceed the next care type history item effective to date")
                return;
            }
            // Prevent edit if new effectiveToDate is not at least greater than or equal to the next effectiveFromDate
            if (moment(nextCareTypeHistoryItem.effectiveFromDate).diff(moment(componentState.effectiveToDate), "days") >= 2) {
                alert(Severity.Error, "Effective To Date must at least be adjacent to the next Care Type History Item effective from date")
                return;
            }
        }

        // Handle Calling Request
        const existingCareTypeHistoryItems: CareTypeHistoryItem[] = []
        const itemsToIgnore: number[] = [careTypeHistoryItem.id]
        existingCareTypeHistoryItems.push({
            ...careTypeHistoryItem,
            careTypeRefId: componentState.careTypeRefId,
            effectiveFromDate: componentState.effectiveFromDate,
            effectiveToDate: componentState.effectiveToDate
        })
        // Modify previous care type history item if date overlap
        if (componentState.fromDateChanged && previousCareTypeHistoryItem) {
            existingCareTypeHistoryItems.push({
                ...previousCareTypeHistoryItem,
                effectiveToDate: moment(componentState.effectiveFromDate).subtract(1, "day").toDate()
            })
            itemsToIgnore.push(previousCareTypeHistoryItem.id)
        }
        // Modify next care type history item if date overlap
        if (componentState.toDateChanged && nextCareTypeHistoryItem) {
            existingCareTypeHistoryItems.push({
                ...nextCareTypeHistoryItem,
                effectiveFromDate: moment(componentState.effectiveToDate).add(1, "day").toDate()
            })
            itemsToIgnore.push(nextCareTypeHistoryItem.id)
        }
        const bulkRequestExistingCareTypeHistoryItems: CareTypeHistoryItem[] = [
            ...careTypeHistoryItemList.filter(item => !itemsToIgnore.includes(item.id)),
            ...existingCareTypeHistoryItems
        ]
        const bulkRequest: CareTypeBulkUpdateRequest = {
            admissionId: careTypeHistoryItem.admissionId,
            existingCareTypeHistoryItems: bulkRequestExistingCareTypeHistoryItems,
            newCareTypeHistoryItems: [],
            careTypeHistoryItemsToDelete: []
        }
        const bulkResult = await admissionService.EditBulkCareTypeHistoryItems(bulkRequest)
        if (bulkResult.succeeded) {
            alert(Severity.Success, "Care Type History edited with success")
            resetToPreview()
        }
    }

    /*
     * Handle logic upon user submission of deleting a care type history item
     */
    const handleDeleteCareTypeHistory = async () => {
        const bulkRequest: CareTypeBulkUpdateRequest = {
            admissionId: careTypeHistoryItem.admissionId,
            existingCareTypeHistoryItems: [],
            newCareTypeHistoryItems: [],
            careTypeHistoryItemsToDelete: [careTypeHistoryItem.id]
        }
        if (previousCareTypeHistoryItem) {
            bulkRequest.existingCareTypeHistoryItems.push({
                ...previousCareTypeHistoryItem,
                effectiveToDate: null
            })
        }
        const result = await admissionService.EditBulkCareTypeHistoryItems(bulkRequest)
        if (result.succeeded) {
            alert(Severity.Success, "Care Type History deleted with success")
            resetToPreview()
        }
    }

    return (
        <div className="w-100 d-flex align-items-center justify-content-center">
            <CCol xs={3} className="d-flex align-items-center justify-content-center">
                <CFormSelect
                    id={careTypeHistoryItem.id.toString()}
                    className="w-75"
                    value={componentState.careTypeRefId}
                    onChange={e => {
                        handleMultipleChange({
                            careTypeRefId: Number(e.target.value),
                            careTypeRefIdChanged: Number(e.target.value) !== careTypeHistoryItem.careTypeRefId
                        })
                    }}
                >
                    {
                        Object.keys(careTypeHashmap).filter(key => filterCareTypeOption(key, [previousCareTypeHistoryItem, nextCareTypeHistoryItem])).map(key => (
                            <option key={careTypeHashmap[key]} value={careTypeHashmap[key]}>{key}</option>
                        ))
                    }
                </CFormSelect>
            </CCol>
            <CCol xs={3} className="d-flex align-items-center justify-content-center">
                <CDatePicker
                    placeholder="From"
                    date={componentState.effectiveFromDate}
                    onDateChange={(date: Date | null) => {
                        handleMultipleChange({
                            effectiveFromDate: date!,
                            fromDateChanged: !moment(date!).isSame(moment(careTypeHistoryItem.effectiveFromDate), "day")
                        })
                    }}
                    minDate={previousCareTypeHistoryItem ? moment(previousCareTypeHistoryItem.effectiveFromDate).toDate() : null}
                    maxDate={componentState.effectiveToDate}
                    disabled={previousCareTypeHistoryItem === null}
                    cleaner={false}
                    inputReadOnly
                    className="w-75"
                />
            </CCol>
            <CCol xs={3} className="d-flex align-items-center justify-content-center">
                <CDatePicker
                    placeholder="To"
                    date={componentState.effectiveToDate}
                    onDateChange={(date: Date | null) => {
                        handleMultipleChange({
                            effectiveToDate: date!,
                            toDateChanged: !moment(date!).isSame(moment(careTypeHistoryItem.effectiveToDate), "day")
                        })
                    }}
                    cleaner={false}
                    disabled={nextCareTypeHistoryItem === null}
                    className="w-75"
                    minDate={componentState.effectiveFromDate}
                    maxDate={nextCareTypeHistoryItem ? moment(nextCareTypeHistoryItem.effectiveToDate).subtract(1, "day").toDate() : null}
                    inputReadOnly
                />
            </CCol>
            <CCol xs={3} className="d-flex align-items-center justify-content-center">
                {
                    changeMade &&
                    <div
                        className="fw-bold secondary-btn"
                        style={{ marginRight: "16px" }}
                        onClick={handleEditCareTypeHistory}
                    >
                        {t('global.buttons.text.update')}
                    </div>
                }
                {
                    deletable &&
                    <img src={deletecaretype} style={{ cursor: "pointer" }} onClick={handleDeleteCareTypeHistory}/>
                }
            </CCol>
        </div>
    )

}