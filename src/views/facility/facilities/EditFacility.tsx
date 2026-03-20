import { FormEvent, useContext, useEffect, useRef, useCallback } from "react";
import { 
    CButton, 
    CCol, 
    CForm, 
    CFormLabel, 
    CModal, 
    CModalBody, 
    CMultiSelect, 
    CRow, 
    CSpinner, 
    CLoadingButton,
    CFormSelect,
    CNavItem,
    CNavLink,
    CNav,
    CTabContent,
    CTabPane,
    CFormCheck,
    CTooltip
} from "@coreui/react-pro";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { t } from "i18next";

import CIcon from "@coreui/icons-react";
import { cilTrash } from '@coreui/icons';
import FormControl from "../../../components/form/FormControl";
import SelectControl, { SelectOption } from "../../../components/form/SelectControl";
import configData from '../../../config.json'
import { getReferencesByType, GetReferencesOptionsByTypeName, getReferencesSelectOptionByType, GetReferencesSelectOptionsByTypeName, HasUserPermission } from "../../../helpers/GlobalHelper";
import OrganizationService, { FacilityRequest } from "../../../services/OrganizationService";
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { TreeInfo } from "../../../helpers/TreeHelper";
import { GlobalContext } from "../../../contexts/GlobalContext";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import { useMultiState } from "../../../hooks/useMultiState";
import { Address, Communication } from "../../../services/Models";
import ReferenceService from "../../../services/ReferenceService";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import { IdentityError } from "../../../helpers/ErrorsHelper";
import ProviderService, { ProviderResponse } from "../../../services/ProviderService";
import AdminstrationService, { IdentityResult, Role } from "../../../services/AdministrationService";
import { GetUsersTab } from "../../../helpers/OrganizationHelper";
import { ORGANIZATION_FAX_NUMBER } from "constants/referenceTypes";
import { DeleteModal } from "components/modals/DeleteModal";
import MultiSelect from "components/multiSelect/MultiSelect";
import OnCallTab from "./OnCallTab";
import { OnCallSettings } from "../../../types/onCall.types";
import { useCheckUserPermission } from "../../../hooks/useCheckUserPermission";

interface EditOrganizationProps {
    onSuccess: () => Promise<void>
    visible: boolean
    onClose: () => void
    orgid: string | undefined
    employedOrgId: string
}

const extractUserIds = (users: any[]): string[] => {
    return users.map((user) => user.userid);
};

const EditFacility = ({ onSuccess, visible, onClose, orgid, employedOrgId }: EditOrganizationProps) => {
    const globalInfo = useContext(GlobalContext)
    const disableEdit = !HasUserPermission(configData.PERMISSIONS.EDIT_ORGANIZATION, globalInfo?.Permissions)
    const canViewOnCallSettings = useCheckUserPermission("VIEW_ON_CALL_SETTINGS");
    const canEditOnCallSettings = useCheckUserPermission("EDIT_ON_CALL_SETTINGS");
    const organizationService = new OrganizationService();
    const referenceService = new ReferenceService()
    const submitButton = useRef(null);

    const initialState = {
        organizationId: "",
        organizationName: "",
        organizationType: "",
        organizationCode: "",
        orgcodebackup: "",
        oid: null as string | null,
        ein: null as string | null,
        npi: null as string | null,
        dea: null as string | null,
        ccn: null as string | null,
        validated: false,
        errors: [] as IdentityError[],
        taxonomyCodes: [] as Option[],
        orgTypes: [] as SelectOption[],
        selectedParentOrg: null as string | null,
        selectedTaxonomyCodes: [] as (number | string)[],
        organizationsTree: undefined as TreeInfo | undefined,
        selectedOrganizations: [] as string[],
        states: [] as SelectOption[],
        orgRegions: [] as SelectOption[],
        city: "",
        zip: "",
        zip4: "",
        selectedState: "",
        address1: "",
        address2: "",
        phoneNumber: "",
        faxNumber: "",
        addressObject: null as Address | null,
        phoneObject: null as Communication | null,
        faxObject: null as Communication | null,
        regions: [] as SelectOption[],
        region: -6,
        isLoading: true,
        isSubmitting: false,
        dataSources: [] as SelectOption[],
        dataSource: "",
        orgUid: "",
        facilityId: "",
        orgFacEnabled: false,
        faxNotes: false,
        updoxAccountId: "",
        isHealthGorilla: "",
        selectedParentOrgName: "select...",
        providers: [] as ProviderResponse[],
        roles: [] as Role[],
        activeKey: 1,
        rcopiaexternalidtypes: [] as SelectOption[],
        rcopiaexternalidtype: "",
        accessibleRegionId: "",
        employedRegionIds: [] as string[],
        roleOptions: [] as SelectOption[],
        featureSubscriptionOptions: [] as SelectOption[],
        deleteVisible: false,
        selectedUsers: [] as ProviderResponse[],
        orgRegionOptions: [] as Option[],
        onCallSettings: null as OnCallSettings | null,
        hasTimezone: false,
    }

    const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState)

    const tooltipText = "Check this box to automatically fax progress notes when signed."

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, 'isSubmitting');
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
            const { accessibleRegionId, employedRegionIds: employedRegionId, faxNumber, faxObject, faxNotes, ein, npi } = componentState;

            const deleteFaxNum = !!(faxObject && !faxNumber);
            const newFaxObject = {
                ...(faxObject || {
                    commTypeRefId: ORGANIZATION_FAX_NUMBER,
                    isPreferredComm: false
                }),
                commValue: faxNumber || (faxObject ? faxObject.commValue : "")
            };
    
            const organizationRequest = {
                faxnotes: faxNotes,
                faxobject: newFaxObject
            };

            const facilityRequest: FacilityRequest = {ein, npi};
            if (orgid) {
                const identityResult = await organizationService.UpdateAccessibleOrgRegions(orgid, employedRegionId);
                const faxIdentityResult: IdentityResult = deleteFaxNum ? await organizationService.RemoveFaxNumber(orgid, Number(faxObject?.id)) : await organizationService.UpdateFaxInfo(orgid, organizationRequest);
                const identityFacilityResult = await organizationService.UpdateFacility(orgid, facilityRequest);

                // Save on-call settings if they exist
                let onCallResult: IdentityResult = { succeeded: true, errors: [] };
                if (componentState.onCallSettings) {
                    onCallResult = await organizationService.SaveOnCallSettings(orgid, componentState.onCallSettings);
                }

                if (identityResult.succeeded && faxIdentityResult.succeeded && identityFacilityResult.succeeded && onCallResult.succeeded) {
                    handleMultipleChange(initialState)
                    globalInfo?.setSeverityType(Severity.Success)
                    globalInfo?.setNotificationMessage(t('organizationmanager.notifications.confirmedit'))
                    onClose()
                    onSuccess();
                } else {
                    if (identityResult.errors) {
                        handleIndividualChange(identityResult.errors, "errors")
                    }
                    if (faxIdentityResult.errors) {
                        handleIndividualChange(faxIdentityResult.errors, "errors")
                    }
                    if (identityFacilityResult.errors) {
                        handleIndividualChange(identityFacilityResult.errors, "errors")
                    }
                    if (onCallResult.errors) {
                        handleIndividualChange(onCallResult.errors, "errors")
                    }
                    handleIndividualChange(false, "validated")
                    handleIndividualChange(false, "isSubmitting");
                    return false;
                }
            } else {
                handleMultipleChange({
                    errors: [{ code: '', description: t('organizationmanager.notifications.orgnotspecified') }],
                    validated: false,
                    isSubmitting: false
                })
                return false;
            }
        }
        handleIndividualChange(false, "isSubmitting");
    }

    const handleUserSelection = (items: any[]) => {
        handleIndividualChange(items, "selectedUsers");
    }

    const handleOnCallSettingsChange = useCallback((settings: OnCallSettings) => {
        handleIndividualChange(settings, "onCallSettings");
    }, [handleIndividualChange]);

    useEffect(() => {
        (async () => {
            if (!orgid || !visible) return;
            const [
                types,
                organization,
                contracts,
                address,
                communicationModels,
                references,
                datasources,
            ] = await Promise.all([
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.ORGTYPE),
                organizationService.GetOrganizationCoreById(orgid),
                organizationService.GetContractsByOrganizationId(orgid),
                organizationService.GetAddressByOrganizationId(orgid),
                organizationService.GetCommunicationModelsByOrganizationId(orgid),
                referenceService.GetReferences(),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.DATASOURCE),
            ]);
            const rcopiaexternalidtypes:SelectOption[] = [{ value: 'State', label: 'State'}, { value: 'Facility', label: 'Facility'}]
            const timeRegions = getReferencesByType(references, configData.REFERENCE_TYPES.USTIMEZONE)
            const timeRegionOptions: SelectOption[] = []
            timeRegions.forEach((region) => timeRegionOptions.push({
                label: region.text,
                value: region.orderby?.toString()
            }))
            var codes = undefined;
            if (organization.taxonomycodes && organization.taxonomycodes.length > 0) {
                codes = Array.from(organization.taxonomycodes, code => code.toString());
            }
            const taxonomycodes = await GetReferencesOptionsByTypeName(configData.REFERENCE_TYPES.TAXONOMYCODE, "valueAndDesc", codes, disableEdit);
            const addressProperties: Partial<typeof componentState> = address ? {
                zip: address.zip,
                zip4: address.zip4 ?? "",
                city: address.city,
                selectedState: address.state,
                address1: address.street1,
                address2: address.street2,
                addressObject: address
            } : {
                zip: "",
                zip4: "",
                city: "",
                selectedState: "",
                address1: "",
                address2: "",
            }
            const communicationProperties: Partial<typeof componentState> = communicationModels && communicationModels.length > 1 ? {
                phoneNumber: communicationModels[0].commValue,
                faxNumber: communicationModels[1].commValue,
                phoneObject: communicationModels[0],
                faxObject: communicationModels[1]
            } : communicationModels && communicationModels.length === 1 ? {
                phoneNumber: communicationModels[0].commValue,
                phoneObject: communicationModels[0],
                faxNumber: ""
            } : {
                phoneNumber: "",
                faxNumber: ""
            }
            const service = new ProviderService();
            const providers = await service.GetUsersByOrgId(orgid!);
            const administratorService = new AdminstrationService();
            const roles = await administratorService.GetRoles();

            const employedRegions = await organizationService.GetEmployedByOrgRegions(employedOrgId);
            const accessibleRegions = (await organizationService.GetAccessibleOrgRegionByOrgId(organization.id));

            const employedOrgRoles = await organizationService.GetEmployedByOrgRolesByOrg(organization.id);
            const employedOrgRoleIds = employedOrgRoles.map((el) => el.roleId);

            const roleOptions: SelectOption[] = [];
            const featureSubscriptionOptions: SelectOption[] = [];
            roles.forEach((role) => {
                const option:SelectOption = {
                    value: role.roleid,
                    label: role.rolename,
                    disabled: true
                }
                if (employedOrgRoleIds.includes(role.roleid)) {
                    if(role.rolecategory === '0') {
                        roleOptions.push(option);
                    } else if(role.rolecategory === '1') {
                        featureSubscriptionOptions.push(option);
                    } else if(role.rolecategory === '2') {
                        // no actions for encounter templates
                    }
                }
            })
            roleOptions.sort((a, b) => a.label!.toLowerCase()! > b.label!.toLowerCase() ? 1 : -1);
            featureSubscriptionOptions.sort((a, b) => a.label!.toLowerCase() > b.label!.toLowerCase() ? 1 : -1);
            roleOptions.splice(0, 0, { label: "View Roles granted for this organization..." });
            featureSubscriptionOptions.splice(0, 0, { label: "View Feature Subscriptions granted for this organization..." });

            const accessibleRegionIds = accessibleRegions.map((region) => region.employedByOrgRegionId);
            const orgRegionOptions: Option[] = employedRegions.map((region) => ({
                text: region.regionName,
                value: region.id,
                selected: accessibleRegionIds.includes(region.id),
            }));

            handleMultipleChange({
                dea: organization.dea,
                ein: organization.ein,
                npi: organization.npi,
                oid: organization.oid,
                ccn: organization.ccn,
                organizationId: organization.id,
                organizationCode: organization.code,
                orgcodebackup: organization.code,
                organizationName: organization.name,
                organizationType: organization.typeid.toString().replaceAll(",",""),
                orgTypes: types,
                taxonomyCodes: taxonomycodes,
                selectedTaxonomyCodes: taxonomycodes.filter(taxc => taxc.selected).map(p => p.value),
                selectedOrganizations: contracts ? contracts.map((contract) => contract.contractedorgid) : [],
                selectedParentOrg: organization.parentid ?? null,
                selectedParentOrgName: organization.parentname ?? "select...",
                ...addressProperties,
                ...communicationProperties,
                regions: timeRegionOptions,
                region: organization.timeregionrefid ?? -6,
                hasTimezone: organization.timeregionrefid != null,
                states: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.STATES),
                orgRegions: employedRegions.map((region) => ({ value: region.id, label: region.regionName })),
                dataSources: datasources,
                dataSource: datasources.find((element) => element.label === organization.datasource)?.value,
                orgUid: organization.datasourceorguuid,
                facilityId: organization.datasourcefacid?.toString(),
                orgFacEnabled: organization.datasourceenabled,
                faxNotes: organization.faxnotes === null ? false : organization.faxnotes,
                isHealthGorilla: organization.isHealthGorilla?.toString(),
                updoxAccountId: organization.updoxaccountid === null ? "" : organization.updoxaccountid,
                providers: providers,
                roles: roles,
                rcopiaexternalidtypes: rcopiaexternalidtypes,
                rcopiaexternalidtype: rcopiaexternalidtypes.find((element) => element.label === organization.rcopiaexternalidtype)?.value ?? 'State',
                accessibleRegionId: accessibleRegions.length > 0 ? accessibleRegions[0].id : "",
                employedRegionIds: accessibleRegions.map(x => x.employedByOrgRegionId),
                roleOptions: [...roleOptions],
                featureSubscriptionOptions: [...featureSubscriptionOptions],
                orgRegionOptions,
            });
            handleMultipleChange({
                validated: false,
                isLoading: false,
            });
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orgid, visible]);

    const displayDeleteModal = ():void => {
        handleIndividualChange(true, "deleteVisible");
    };
    
    const onSelectRegionChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "employedRegionIds");
    }

    const closeModal = (async () => {
        onClose();
    });

    const getTaxonomyCodes = () => {
        return componentState.taxonomyCodes.filter(taxc => componentState.selectedTaxonomyCodes.includes(taxc.value) ).map(p => p.text)
    }

    const getHIE = () => {
        switch (parseInt(componentState.isHealthGorilla)) {
            case 1:
                return "Automatic Pull";
            case 2:
                return "Manual Pull";
            default:
                return "Not Activated";
        }
    };

    return (
        <>
            <CModal size="xl" alignment="center" backdrop="static" visible={visible} onClose={() => { handleMultipleChange(initialState); onClose(); }}>
                <ModalHeader titleCode="facilitymanager.modals.editfacilitytitle" />
                {
                    (componentState.isLoading) ? 
                    <div className="window-spinner">
                        <CSpinner color="primary" variant="grow" />
                    </div> :   
                    <CForm className="row g-3 needs-validation mx-0" validated={componentState.validated} onSubmit={handleSubmit}>
                        <CNav variant="underline" style={{ marginTop: "25px" }}>
                            <CNavItem className="min-width-10">
                                <CNavLink
                                    active={componentState.activeKey === 1}
                                    aria-controls="details-tab-pane"
                                    aria-selected={componentState.activeKey === 1}
                                    onClick={() => handleIndividualChange(1, "activeKey")}
                                >
                                    {t('facilitymanager.tabs.details')}
                                </CNavLink>
                            </CNavItem>
                            <CNavItem className="min-width-10">
                                <CNavLink
                                    active={componentState.activeKey === 2}
                                    aria-controls="users-tab-pane"
                                    aria-selected={componentState.activeKey === 2}
                                    onClick={() => handleIndividualChange(2, "activeKey")}
                                >
                                    {t('facilitymanager.tabs.users')}
                                </CNavLink>
                            </CNavItem>
                            {canViewOnCallSettings && (
                            <CNavItem className="min-width-10">
                                <CNavLink
                                    active={componentState.activeKey === 3}
                                    aria-controls="oncall-tab-pane"
                                    aria-selected={componentState.activeKey === 3}
                                    onClick={() => handleIndividualChange(3, "activeKey")}
                                >
                                    {t('facilitymanager.tabs.oncall')}
                                </CNavLink>
                            </CNavItem>
                            )}
                            {componentState.activeKey === 2 && (
                                <CButton className={"app-delete-btn"}  shape="square" variant={"outline"} size="sm" 
                                    style={{
                                        position: 'absolute',
                                        top: 55,
                                        right: 10,
                                    }} 
                                    onClick={displayDeleteModal}
                                    disabled={componentState.providers.length === 0 || componentState.selectedUsers.length === 0}
                                >   
                                    <CIcon icon={cilTrash} />
                                    {t('organizationmanager.labels.removeallusers')}
                                </CButton>
                            )}
                            <DeleteModal
                                visible={componentState.deleteVisible}
                                handleVisible={(bool: boolean) => handleIndividualChange(bool, "deleteVisible")}
                                deleteFunction={organizationService.RemoveSelectedUsersFromOrg}
                                selectedUserIds={extractUserIds(componentState.selectedUsers)}
                                notificationMessage={t('organizationmanager.notifications.removeallusers')}
                                itemToDelete={orgid}
                                callback={closeModal}
                                deleteText={`${t('organizationmanager.modals.removeallusersorgtext')} (${componentState.organizationName})`}
                                deleteTitle={t('organizationmanager.modals.removeallusersorgtitle')}
                            />
                        </CNav>
                        <CTabContent style={{ marginTop: "0px" }}>
                            <CTabPane role="tabpanel" aria-labelledby="details-tab-pane" visible={componentState.activeKey === 1}>
                                <CModalBody className="form-body">
                                    <CRow>
                                        <CCol md={6}>
                                            <FormControl inputClassName="app-form-input" maxLength={128} inputId="inputOrganizationName" inputLabel={t('organizationmanager.labels.organizationname')} defaultValue={componentState.organizationName} disabled={true}/>
                                        </CCol>
                                        <CCol md={6}>
                                            <FormControl inputClassName="app-form-input" maxLength={128} inputId="inputOrganizationId" inputLabel={t('organizationmanager.labels.id')} defaultValue={componentState.organizationId} disabled={true}/>
                                        </CCol>
                                    </CRow>
                                    <CRow className="mt-3">
                                        <CCol md={3}>
                                            <SelectControl inputClassName="app-form-input" inputId="inputOrganizationType" options={componentState.orgTypes} inputRequired inputLabel={t('organizationmanager.labels.organizationtype')} defaultValue={componentState.organizationType} disabled={true}/>
                                        </CCol>
                                        <CCol md={3}>
                                            <FormControl maxLength={5} inputClassName="text-upper app-form-input" inputId="inputOrganizationCode" inputRequired inputLabel={t('organizationmanager.labels.organizationcode')} defaultValue={componentState.organizationCode.toUpperCase()} disabled={true}/>
                                        </CCol>
                                        <CCol md={6}>
                                            <SelectControl 
                                                inputClassName="app-form-input" 
                                                inputId="inputRegion" 
                                                populateDefaultSelectText={false}
                                                options={componentState.regions} 
                                                defaultValue={componentState.region} 
                                                inputRequired 
                                                inputLabel={t('organizationmanager.labels.timeregion')} 
                                                disabled={true}
                                                />
                                        </CCol>
                                    </CRow>
                                    <CRow>
                                        <CCol md={6}>
                                            <FormControl inputClassName="app-form-input" inputId="address1" inputRequired feedBackText={t('patient.address.validation.addressLine1Required')} inputLabel={t('patient.address.addressLine1')} defaultValue={componentState.address1} disabled={true}/>
                                        </CCol>
                                        <CCol md={6}>
                                            <FormControl inputClassName="app-form-input" inputId="address2" inputLabel={t('patient.address.addressLine2')}  defaultValue={componentState.address2} disabled={true}/>
                                        </CCol>
                                    </CRow>
                                    <CRow className="mt-3">
                                        <CCol md={3}>
                                            <FormControl inputClassName="app-form-input" inputId="city" inputRequired feedBackText={t('patient.address.validation.cityRequired')} inputLabel={t('patient.address.city')} defaultValue={componentState.city} disabled={true}/>
                                        </CCol>
                                        <CCol md={3}>
                                            <SelectControl inputClassName="app-form-input" inputId="state" options={componentState.states} inputRequired feedBackText={t('patient.address.validation.stateRequired')} inputLabel={t('patient.address.state')} defaultValue={componentState.selectedState} disabled={true}/>
                                        </CCol>
                                        <CCol md={3}>
                                            <FormControl inputClassName="form-control app-form-input" inputId="zipcode" inputRequired feedBackText={t('patient.address.validation.zipRequired')} inputLabel={t('patient.address.zip')} mask="99999" pattern="[0-9]{5}$" defaultValue={componentState.zip} disabled={true}/>
                                        </CCol>
                                        <CCol md={3}>
                                            <MultiSelect 
                                                autoFocusSearch
                                                key={componentState.orgRegionOptions.length} 
                                                className="app-form-input roles-multi-select"
                                                onChange={onSelectRegionChange} 
                                                id="rolesMultiSelect" 
                                                placeholder={t('global.multiselect.placeholder')} 
                                                options={componentState.orgRegionOptions} 
                                                />
                                        </CCol>
                                    </CRow>
                                    <CRow>
                                        <div style={{ display: 'flex', justifyContent: 'end' }}>
                                            <CTooltip content={tooltipText} placement="left">
                                                <CFormCheck
                                                    label={<span className="ms-1">{t('organizationmanager.labels.faxnotes')}</span>}
                                                    checked={componentState.faxNotes}
                                                    onChange={() => handleIndividualChange(!componentState.faxNotes, "faxNotes")}
                                                    disabled={!componentState.faxNumber}
                                                />
                                            </CTooltip>
                                        </div>
                                    </CRow>
                                    <CRow>
                                        <CCol md={6}>
                                            <FormControl inputId="phoneNumber" inputClassName="form-control app-form-input" inputRequired feedBackText={t('patient.communication.validation.phoneNumber')} inputLabel={t('patient.communication.phoneNumber')} defaultValue={componentState.phoneNumber} mask="(999) 999-9999" pattern="[(][0-9]{3}[)] [0-9]{3}-[0-9]{4}$" disabled={true}/>
                                        </CCol>
                                        <CCol md={6}>
                                            <FormControl 
                                                inputId="faxNumber" 
                                                inputClassName="form-control app-form-input" 
                                                inputLabel={t('organizationmanager.labels.faxnumber')} 
                                                defaultValue={componentState.faxNumber} 
                                                mask="(999) 999-9999" 
                                                pattern="\(\d{3}\) \d{3}-\d{4}" 
                                                onChangeEvent={event => {
                                                        handleIndividualChange(event.target.value, "faxNumber")
                                                        if(!event.target.value) handleIndividualChange(false, "faxNotes");
                                                    }
                                                }
                                            />
                                        </CCol>
                                    </CRow>
                                    <CRow className="mt-3">
                                        <CCol md={6}>
                                            <CTooltip content={getTaxonomyCodes().join(', ')} placement="top">
                                                <div className="mb-3 multiselect-form-container">
                                                    <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.taxonomycode') + " *"}</CFormLabel>
                                                    <CMultiSelect className="app-form-input" id="inputTaxonomyCodeMultiSelect" selectionType="counter" aria-required placeholder={t('global.multiselect.placeholder')} options={componentState.taxonomyCodes} disabled={true} />
                                                </div>
                                            </CTooltip>
                                        </CCol>
                                        <CCol md={3}>
                                            <FormControl inputClassName="app-form-input" maxLength={9} inputId="inputEIN" inputLabel={t('organizationmanager.labels.ein')} defaultValue={componentState.ein ?? ""} onChangeEvent={event => handleIndividualChange(event.target.value, "ein")} />
                                        </CCol>
                                        <CCol md={3}>
                                            <FormControl inputClassName="app-form-input" maxLength={10} inputId="inputNPI" inputLabel={t('organizationmanager.labels.npi')} defaultValue={componentState.npi ?? ""} onChangeEvent={event => handleIndividualChange(event.target.value, "npi")} />
                                        </CCol>
                                    </CRow>
                                    <CRow>
                                        <div style={{ display: 'flex', justifyContent: 'end' }}>
                                            <CTooltip content={tooltipText} placement="left">
                                                <CFormCheck
                                                    label={<span className="ms-1">{t('organizationmanager.labels.enabled')}</span>}
                                                    checked={componentState.orgFacEnabled}
                                                    disabled={true}
                                                />
                                            </CTooltip>
                                        </div>
                                    </CRow>
                                    <CRow>
                                        <CCol md={6}>
                                            <FormControl 
                                                disabled={true}
                                                inputClassName="app-form-input" 
                                                inputId="hieEnabled" 
                                                inputLabel={t('organizationmanager.labels.hieEnabled')} 
                                                defaultValue={getHIE()}
                                            />
                                        </CCol>
                                        {
                                            // componentState.orgFacEnabled && componentState.dataSource !== "2889" &&
                                            <CCol md={6}>
                                                <SelectControl 
                                                    disabled={true}
                                                    inputClassName='app-form-input'
                                                    inputId="datasource" 
                                                    options={componentState.dataSources} 
                                                    inputLabel={t('organizationmanager.labels.datasource')} 
                                                    defaultValue={componentState.dataSource}
                                                />
                                            </CCol>
                                        }
                                    </CRow>
                                    {
                                        componentState.roleOptions && componentState.roleOptions.length > 1 &&
                                        <div className="mt-3">
                                            <CFormLabel>{t('usermanager.labels.roles')}</CFormLabel>
                                            <CRow className="mb-3">
                                                <CCol md={12}>
                                                    <CFormSelect options={componentState.roleOptions} /> 
                                                </CCol>
                                            </CRow>
                                        </div>
                                    }

                                    {
                                        componentState.featureSubscriptionOptions && componentState.featureSubscriptionOptions.length > 1 &&
                                        <div className="mt-3">
                                            <CFormLabel>{t('usermanager.labels.featuresubscriptions')}</CFormLabel>
                                            <CRow className="mb-3">
                                                <CCol md={12}>
                                                    <CFormSelect options={componentState.featureSubscriptionOptions} /> 
                                                </CCol>
                                            </CRow>
                                        </div>
                                    }
                                    <br />
                                    <ErrorAlertsContainer errors={componentState.errors} />
                                </CModalBody>
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="users-tab-pane" visible={componentState.activeKey === 2}>
                                <GetUsersTab
                                    roles={componentState.roles}
                                    items={componentState.providers}
                                    loading={componentState.isLoading}
                                    onSelectedItemsChangeHandler={handleUserSelection}
                                />
                            </CTabPane>
                            {canViewOnCallSettings && (
                            <CTabPane role="tabpanel" aria-labelledby="oncall-tab-pane" visible={componentState.activeKey === 3}>
                                <CModalBody className="form-body">
                                    <OnCallTab
                                        orgId={orgid}
                                        onSettingsChange={handleOnCallSettingsChange}
                                        onListRefresh={onSuccess}
                                        hasTimezone={componentState.hasTimezone}
                                        readOnly={!canEditOnCallSettings}
                                    />
                                </CModalBody>
                            </CTabPane>
                            )}
                        </CTabContent>
                        <ModalFooter>
                            <>
                                <CButton className={`app-cancel-btn ${!disableEdit ? 'me-2' : ''}`} onClick={() => { onClose(); handleMultipleChange(initialState); }}>
                                    {t('global.buttons.text.close')}
                                </CButton>
                                {
                                    (!disableEdit) && 
                                    <CLoadingButton 
                                        ref={submitButton} 
                                        className="btn-main ms-2" 
                                        type="submit"
                                        disabled={componentState.isSubmitting}
                                        loading={componentState.isSubmitting}
                                    >
                                        {t('global.buttons.text.update')}
                                    </CLoadingButton>
                                } 
                            </>
                        </ModalFooter>
                    </CForm>
                }
            </CModal>
        </>
    )
}

export default EditFacility;

