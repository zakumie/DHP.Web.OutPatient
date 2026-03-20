import { CModal, CModalBody } from "@coreui/react-pro"
import { t } from "i18next"
import { useEffect, useState } from "react"
import { IdentityError } from "../../helpers/ErrorsHelper"
import { IdentityResult } from "../../services/AdministrationService"
import ErrorAlertsContainer from "../containers/ErrorAlertsContainer"
import SelectControl, { SelectOption } from "../form/SelectControl"
import { Severity } from "../notifications/GeneralSnackBar"
import { ModalFooter } from "./ModalFooter"
import { GetReferencesSelectOptionsByTypeName } from "../../helpers/GlobalHelper";
import { ModalHeader } from "./ModalHeader"
import { TertiaryButton } from "components/buttons/TertiaryButton"
import { PrimaryButton } from "components/buttons/PrimaryButton"
import { useAlert } from "hooks/useAlert"

type DeleteHandler = ((id: string) => Promise<IdentityResult>)
        | ((id: string, deleteReasonRefId: string) => Promise<IdentityResult>)
        | ((id: string[], functionId: string) => Promise<IdentityResult>)
        | ((id: string, userids: string[]) => Promise<IdentityResult>)
        ;

export interface DeleteModalProps {
    deleteFunction: DeleteHandler;
    notificationMessage: string
    itemToDelete: any
    callback: () => Promise<void>
    deleteTitle: string
    deleteText: string
    handleVisible: (bool: boolean) => void
    visible: boolean;
    reasonRefType?: string;
    functionId?: string;
    selectedUserIds?: string[];
}

/**
 * Generic Modal that acts as a confirmation prior to performing a delete action.
 * @param {(id: string) => Promise<IdentityResult>} deleteFunction The delete function from a service that enables the successful deletion of the data item.
 * @param {string} notificationMessage The message to show upon successful deletion of the data item.
 * @param {any} itemToDelete The data item that is going to be deleted.
 * @param {() => Promise<void>} callback The callback function that will handle refreshing of data upon successful deletion.
 * @param {string} deleteTitle The title to display in the delete modal.
 * @param {string} deleteText The confirmation message to display in the delete modal.
 * @param {(bool: boolean) => void} handleVisible Callback function that handles whether modal should be displayed or not.
 * @param {boolean} visible Handles whether or not the delete modal shall be shown.
 * @param {string} reasonRefType [optional] Defines the reference type to fetch specific delete reasons from the references list.
 * @param {string} functionId [optional] Defines the function Id associate to the delete operation
 * @param {string[]} selectedUserIds [optional] Show selected user ids
 */
export const DeleteModal = ({deleteFunction, notificationMessage, itemToDelete, callback, deleteTitle, deleteText, handleVisible, visible, reasonRefType, functionId, selectedUserIds}: DeleteModalProps) => {

    const alert = useAlert()
    const handleClose = () => handleVisible(false)
    const [loading, setLoading] = useState(true)
    const [errors, setErrors] = useState<IdentityError[]>([])
    const [deleteReasons, setDeleteReasons] = useState<SelectOption[]>([])
    const [deleteReason, setDeleteReason] = useState("")

    const handleClick = async () => {
        let identityResult: IdentityResult;
        try {            
            // Case 1: `selectedUserIds` exists (and we send it along with `itemToDelete`).
            if (selectedUserIds && Array.isArray(selectedUserIds)) {
                identityResult = await (deleteFunction as (id: string, userids: string[]) => Promise<IdentityResult>)(itemToDelete, selectedUserIds);
            } 
            // Case 2: `reasonRefType` exists without `functionId`.
            else if (reasonRefType && !functionId) {
                identityResult = await (deleteFunction as (id: string, deleteReasonRefId: string) => Promise<IdentityResult>)(itemToDelete, deleteReason);
            } 
            // Case 3: `functionId` exists alongside `itemToDelete`.
            else if (functionId) {
                identityResult = await (deleteFunction as (id: string[], functionId: string) => Promise<IdentityResult>)(itemToDelete, functionId);
            } 
            // Case 4: Only `itemToDelete` is passed as per the simplest signature.
            else {
                identityResult = await (deleteFunction as (id: string) => Promise<IdentityResult>)(itemToDelete);
            }

            if (identityResult.succeeded) {
                alert(Severity.Success, notificationMessage)
                callback()
                handleVisible(false)
            } else {
                if (identityResult.errors) {
                    setErrors(identityResult.errors)
                }
                return false
            }
        } catch (error) {
            console.error("Error in handleClick:", error);
        }
    }

    useEffect(() => {
        setErrors([])
    }, [visible])

    useEffect(() => {
        const FetchData = async () => {
            let deleteReasons: SelectOption[] = []
            if (reasonRefType && deleteReasons.length === 0) {
                deleteReasons = await GetReferencesSelectOptionsByTypeName(reasonRefType);            
            }
            setDeleteReasons(deleteReasons)
        };
        if (loading) {
            FetchData();
        }
        setLoading(false)
        // eslint-disable-next-line
    }, [loading])

    return (
        <CModal
            className="show d-block"
            alignment="center"
            backdrop="static"
            keyboard={false}
            portal
            visible={visible}
            onClose={handleClose}
        >
            <ModalHeader titleCode={deleteTitle}/>
            <CModalBody className="p-4">
                <b style={{ fontSize: "14px" }}>{deleteText}</b>
                {
                    (reasonRefType) ? 
                    <SelectControl inputId="delete-reason" 
                                   inputClassName='app-form-input mt-2'
                                   options={deleteReasons} 
                                   inputLabel={t('global.modals.deletereason')} 
                                   populateDefaultSelectText={true} 
                                   inputRequired
                                   onChangeEvent={event => setDeleteReason(event.target.value)} />
                    : null
                                   
                }
                <ErrorAlertsContainer errors={errors}/>
            </CModalBody>
            <ModalFooter>
                <TertiaryButton className="me-2" onClick={handleClose}>
                    {t('global.buttons.text.close')}
                </TertiaryButton>
                <PrimaryButton className="ms-2" disabled={(reasonRefType !== undefined && deleteReason === "")} onClick={handleClick}>
                    {t('global.buttons.text.ok')}
                </PrimaryButton>
            </ModalFooter>
        </CModal>
    )

}