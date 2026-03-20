import { memo } from "react";
import { CModal } from "@coreui/react-pro";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";

// services
import { Role } from '../../../services/AdministrationService';
import { Organization } from "../../../services/OrganizationService";

// components
import { ModalHeader } from "../../../components/modals/ModalHeader";
import UserRoleFeature from "./UserRoleFeature";

// helpers & hooks
import { useMultiState } from '../../../hooks/useMultiState'
import { useCheckUserPermission } from "hooks/useCheckUserPermission";
import { TreeInfo } from "../../../helpers/TreeHelper";

import FacilityUserEditor from "./FacilityUserEditor";

interface EditUserProps {
    visible: boolean
    loading: boolean
    userid?: string,
    isNewUser: boolean,
    fetchData: () => Promise<void>
    roles: Role[]
    stateTree: TreeInfo | undefined, 
    regionTree: TreeInfo | undefined,
    employmentOrganization: Organization | undefined,
    onStopLoading: () => void,
    onClose: () => void,
}

const EditUser = (props: EditUserProps) => {

    const canEdit = useCheckUserPermission("EDIT_USER")

    const initialState = {
        reloadData: false,
        isEditRole: false,
        roleCategoryId: '0',
        roleOptions: [] as Option[],
    }

    const {
        componentState, 
        handleIndividualChange, 
        handleMultipleChange
    } = useMultiState(initialState);
    //#region Constants and event handlers
    const handleClose = () => {
        props.onClose();
        handleMultipleChange(initialState);
    }

    const handleReload = () => {
        props.fetchData();
        handleMultipleChange({
            isEditRole: false,
            reloadData: !componentState.reloadData,
        });
    }

    const titleCode = props.isNewUser ? "usermanager.modals.newusertitle" : "usermanager.modals.editusertitle";

    return (
        <CModal 
            size="xl" 
            alignment="center" 
            backdrop="static" 
            visible={props.visible} 
            onClose={handleClose}
            >
            {componentState.isEditRole && 
            canEdit && 
            <UserRoleFeature
                onReload={handleReload}
                handelEditRoleClose={() => handleIndividualChange(false, 'isEditRole')}
                organizationName={props.employmentOrganization?.name ?? ''}
                categoryRoleId={componentState.roleCategoryId}
                roles={props.roles.filter(x => x.rolecategory === componentState.roleCategoryId).sort((a, b) => a.rolename.localeCompare(b.rolename))} />}
            <ModalHeader titleCode={titleCode} />
            <FacilityUserEditor 
                {...props}
                reloadData={componentState.reloadData} 
                onRoleCategoryIdChange={(roleCategoryId: string) => {
                    handleMultipleChange({
                        isEditRole: true,
                        roleCategoryId,
                    });
                }}
            />
        </CModal>
    );
}

export default memo(EditUser);
