import { FormEvent, useContext, useEffect, useRef, useMemo } from "react";
import { 
    CButton, 
    CCol, 
    CForm, 
    CFormLabel, 
    CModal, 
    CModalBody, 
    CRow, 
    CSpinner, 
    CLoadingButton, 
    CFormCheck, 
    CDropdown, 
    CDropdownMenu, 
    CDropdownToggle, 
    CNav,
    CNavItem,
    CNavLink,
    CTabContent,
    CTabPane
} from "@coreui/react-pro";
import { Chip, FormControlLabel, Switch } from "@mui/material";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { t } from "i18next";
import { SelectChangeEvent } from "@mui/material";

import FormControl from "../../../components/form/FormControl";
import SelectControl, { SelectOption } from "../../../components/form/SelectControl";
import { IdentityResult } from "../../../services/AdministrationService";
import configData from '../../../config.json'
import { getReferencesByType, GetReferencesOptionsByTypeName, getReferencesSelectOptionByType, GetReferencesSelectOptionsByTypeName, HasUserPermission } from "../../../helpers/GlobalHelper";
import OrganizationService, { Organization, OrganizationRequest } from "../../../services/OrganizationService";
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { createDataTree, createModifiedTree, enumerate, filterNodes, getChildById, TreeInfo, TreeItemElement } from "../../../helpers/TreeHelper";
import HierarchySelectTreeView from "../../../components/tree/HierarchySelectTreeView";
import { GlobalContext } from "../../../contexts/GlobalContext";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import { useMultiState } from "../../../hooks/useMultiState";
import { Address, Communication } from "../../../services/Models";
import ReferenceService from "../../../services/ReferenceService";
import { ORGANIZATION_ADDRESS, ORGANIZATION_FAX_NUMBER, ORGANIZATION_PHONE_NUMBER } from "../../../constants/referenceTypes";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import { IdentityError } from "../../../helpers/ErrorsHelper";
import ProviderService, { ProviderResponse } from "../../../services/ProviderService";
import AdminstrationService, { Role } from "../../../services/AdministrationService";
import RegionTab from "./RegionTab";
import RegionSelect, {RegionSelectOption} from "../../../components/form/RegionSelect";
import LogoTab from "./LogoTab";
import { DeleteModal } from "components/modals/DeleteModal";
import { GetUsersTab } from "../../../helpers/OrganizationHelper";
import { OrgTypeRefId } from "constants/enums";
import MultiSelect from "../../../components/multiSelect/MultiSelect";
import { guidEmpty } from "constants/globalConstants";
import WaystarNPITab from "./WaystarNPITab";

interface EditOrganizationProps {
    onSuccess: () => void;
    visible: boolean;
    onClose: () => void;
    orgOptions: Option[];
    orgId: string | undefined;
    organizations: Organization[]
}

const EditOrganization = ({ onSuccess, visible, onClose, orgOptions, orgId, organizations }: EditOrganizationProps) => {
    const globalInfo = useContext(GlobalContext)
    const disableEdit = !HasUserPermission(configData.PERMISSIONS.EDIT_ORGANIZATION, globalInfo?.Permissions);
    const disableFacilityVMID = !HasUserPermission(configData.PERMISSIONS.UPDATE_FACILITY_VMID, globalInfo?.Permissions);
    const hasWaystarNPIPermission = HasUserPermission(configData.PERMISSIONS.WAYSTAR_NPI, globalInfo?.Permissions);
    const organizationService = new OrganizationService();
    const referenceService = new ReferenceService();
    const providerService = new ProviderService();
    const administratorService = new AdminstrationService();
    const submitButton = useRef(null);

    const POSCodeMap: {[key: string]: string} = {
        210: "01"
    }

    const initialState = {
        organizationName: "",
        organizationType: "",
        organizationCode: "",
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
        parentOrganizationsTree: undefined as TreeInfo | undefined,
        contractedOrganizationsTree: undefined as TreeInfo | undefined,

        selectedOrganizations: [] as string[],

        states: [] as SelectOption[],
        orgRegions: [] as RegionSelectOption[],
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
        orgUid: guidEmpty,
        facilityId: "",
        dataSourceOrgCode: "",
        threeLeggedEnabled: false,
        orgFacEnabled: false,
        conditionDetectionEnabled: false as boolean | null,
        coverageDetectionEnabled: false as boolean | null,
        dataLookupEnabled: false as boolean | null,
        aiLabsEnabled: false as boolean | null,
        vmId: "",
        billingCompanies: [] as SelectOption[],
        billingCo: "",
        faxNotes: false,
        updoxAccountId: "",
        isHealthGorilla: "",
        healthGorillaTypes: [{ value: '0', label: '0'}, { value: '1', label: '1'}, { value: '2', label: '2'}] as SelectOption[],
        selectedParentOrgName: "select...",
        providers: [] as ProviderResponse[],
        roles: [] as Role[],
        activeKey: 1,
        rcopiaexternalidtypes: [] as SelectOption[],
        rcopiaexternalidtype: "",
        employedRegionId: [] as string[],
        roleOptions: [] as Option[],
        featureSubscriptionOptions: [] as Option[],
        practiceTypeOptions: [] as Option[],
        selectedRoles: [] as string[],
        selectedFeatures: [] as string[],
        selectedPracticeTypes: [] as string[],
        encounterTemplatesOptions: [] as Option[],
        selectedEncounterTemplates: [] as string[],
        deleteVisible: false,
        disabledContractedItems: [] as string[],

        dataSourceEditEnabled: false,
        dataSourceEditPermitted: HasUserPermission(configData.PERMISSIONS.EDIT_DATASOURCE, globalInfo?.Permissions),
        selectedUsers: [] as ProviderResponse[],
    }

    const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState)

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, 'isSubmitting');
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
            const {
                organizationName,
                zip4,
                organizationType,
                organizationCode,
                region,
                oid,
                ein,
                npi,
                dea,
                ccn,
                selectedParentOrg,
                selectedOrganizations,
                selectedTaxonomyCodes,
                addressObject,
                zip,
                city,
                selectedState,
                address1,
                address2,
                phoneNumber,
                faxNumber,
                faxObject,
                phoneObject,
                employedRegionId,
                selectedRoles,
                selectedFeatures,
                selectedPracticeTypes,
                selectedEncounterTemplates,
                } = componentState;
            const newPhoneObject = phoneObject ? {
                ...phoneObject,
                commValue: phoneNumber
            } : {
                commTypeRefId: ORGANIZATION_PHONE_NUMBER,
                commValue: phoneNumber,
                isPreferredComm: false
            }
            const newFaxObject = faxObject ? {
                ...faxObject,
                commValue: faxNumber === "" ? faxObject.commValue : faxNumber
            } : faxNumber !== "" ? {
                commTypeRefId: ORGANIZATION_FAX_NUMBER,
                commValue: faxNumber,
                isPreferredComm: false
            } : null
            const organizationRequest: OrganizationRequest = {
                name: organizationName,
                ein: ein,
                code: organizationCode,
                oid: oid,
                npi: npi,
                dea: dea,
                parentid: selectedParentOrg,
                taxonomycodes: selectedTaxonomyCodes,
                typeid: parseInt(organizationType.replaceAll(",","")),
                contracts: selectedOrganizations,
                poscode: POSCodeMap[organizationType] || null,
                ccn: ccn,
                timeregionrefid: region,
                addressmodel: addressObject ? {
                    ...addressObject,
                    city: city,
                    zip: zip,
                    zip4: zip4 === "" ? undefined : zip4,
                    street1: address1,
                    street2: address2 === "" ? undefined : address2,
                    state: selectedState
                } : {
                    addrTypeRefId: ORGANIZATION_ADDRESS,
                    street1: address1,
                    street2: address2 === "" ? undefined : address2,
                    city: city,
                    zip: zip,
                    zip4: zip4 === "" ? undefined : zip4,
                    state: selectedState
                },
                communicationmodels: newFaxObject !== null ? [newPhoneObject, newFaxObject] : [newPhoneObject],
                dataSource: componentState.dataSources.find((element) => element.value === componentState.dataSource)?.label,
                billingcorefid: componentState.billingCo !== "" ? parseInt(componentState.billingCo) : null,
                datasourcevmid: componentState.vmId !== "" ? parseInt(componentState.vmId): null,
                dataSourceOrgUuid: componentState.orgUid === "" ? null : componentState.orgUid,
                dataSourceFacId: componentState.facilityId !== "" ? parseInt(componentState.facilityId): null,
                dataSourceOrgCode: componentState.dataSourceOrgCode !== "" ? componentState.dataSourceOrgCode?.trim() : null,
                threeLeggedEnabled: componentState.threeLeggedEnabled,
                dataSourceEnabled: componentState.orgFacEnabled,
                faxnotes: componentState.faxNotes,
                isHealthGorilla: componentState.isHealthGorilla === "" ? null : +componentState.isHealthGorilla,
                updoxaccountid: componentState.updoxAccountId,
                rcopiaexternalidtype: componentState.rcopiaexternalidtypes.find((element) => element.value === componentState.rcopiaexternalidtype)?.label,
                features: [
                    ...selectedRoles, 
                    ...selectedFeatures,
                    ...selectedEncounterTemplates,
                ],
                regionids: employedRegionId,
                practicetypes: selectedPracticeTypes,
                conditionDetectionEnabled: componentState.conditionDetectionEnabled,
                coverageDetectionEnabled: componentState.coverageDetectionEnabled,
                isDataLookup: componentState.dataLookupEnabled,
                isAILabResult: componentState.aiLabsEnabled,
            }
            if (orgId) {
                const identityResult: IdentityResult = await organizationService.UpdateOrganization(orgId, organizationRequest);
                if (identityResult.succeeded) {
                    handleMultipleChange(initialState)
                    globalInfo?.setSeverityType(Severity.Success)
                    globalInfo?.setNotificationMessage(t('organizationmanager.notifications.confirmedit'))
                    onClose()
                    onSuccess();
                } else {
                    if (identityResult.errors) {
                        handleIndividualChange(identityResult.errors, "errors")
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

    const onParentSelectChange = (options: string[]) => {
        handleMultipleChange({
            selectedParentOrg: (options[0] === "") ? null : options[0],
            selectedParentOrgName: options[0] === "" ? "select..." : orgOptions.find((element) => element.value === options[0])?.text!
        });
    };

    const onTaxonomyCodeMultiSelectChange = (options: Option[]) => {
        const selectedItems = options.map((option) => option.value)
        handleIndividualChange(selectedItems, "selectedTaxonomyCodes");
    };

    useEffect(() => {
        (async () => {
            if (!orgId) return;

            const [
                organization,
                address,
                communicationModels,
                references,
                employedOrgRoles,
                orgRegionData,
                types,
                datasources,
                billingcompanies,
                practiceTypeReferences,
                contracts,
                contractedOrgs,
                providers,
                accessibleRegion,
                roles,
            ] = await Promise.all([
                organizationService.GetOrganizationCoreById(orgId),
                organizationService.GetAddressByOrganizationId(orgId),
                organizationService.GetCommunicationModelsByOrganizationId(orgId),
                referenceService.GetReferences(),
                organizationService.GetEmployedByOrgRolesByOrg(orgId),
                organizationService.GetAllEmployedByOrgRegions(),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.ORGTYPE),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.DATASOURCE),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.BILLINGCO),
                referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.PHYSICIANSERVICESTYPE),
                organizationService.GetContractsByOrganizationId(orgId),
                organizationService.GetContractsByContractedOrganizationId(orgId),
                providerService.GetUsersByOrgId(orgId!),
                organizationService.GetAccessibleOrgRegionByOrgId(orgId),
                administratorService.GetRoles(),
            ]);

            practiceTypeReferences.sort((x, y) => ((x.orderby ?? 0) - (y.orderby ?? 0)));

            const practiceTypeOptions = practiceTypeReferences
            .map(x => ({
                text: x.value,
                value: x.id.toString(),
                selected: organization.practicetypes?.includes(x.id),
            } as Option));
            const selectedPracticeTypes = organization.practicetypes?.map(x => x.toString()) ?? [];

            var codes = undefined;
            if (organization.taxonomycodes && organization.taxonomycodes.length > 0) {
                codes = Array.from(organization.taxonomycodes, code => code.toString());
            }
            const taxonomycodes = await GetReferencesOptionsByTypeName(configData.REFERENCE_TYPES.TAXONOMYCODE, "valueAndDesc", codes, disableEdit);
            
            handleMultipleChange({
                validated: false,
                isLoading: false
            });

            const rcopiaexternalidtypes:SelectOption[] = [{ value: 'State', label: 'State'}, { value: 'Facility', label: 'Facility'}]
            const regions = getReferencesByType(references, configData.REFERENCE_TYPES.USTIMEZONE)
            const regionOptions: SelectOption[] = []
            regions.forEach((region) => regionOptions.push({
                label: region.text,
                value: region.orderby?.toString()
            }))
            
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
            } : communicationModels && communicationModels.length == 1 ? {
                phoneNumber: communicationModels[0].commValue,
                phoneObject: communicationModels[0],
                faxNumber: ""
            } : {
                phoneNumber: "",
                faxNumber: ""
            }
            
            const selectedEmployedOrgRoles = employedOrgRoles.map((role) => role.roleId);
            const roleOptions: Option[] = [];
            const featureSubscriptionOptions: Option[] = [];
            const selectedRoles: string[] = [];
            const selectedFeatures: string[] = [];

            const encounterTemplatesOptions: Option[] = [];
            const selectedEncounterTemplates: string[] = [];
            
            roles.forEach((role) => {
                const isSelected = selectedEmployedOrgRoles.includes(role.roleid);
                const option:Option = {
                    value: role.roleid,
                    text: role.rolename,
                    selected: isSelected
                }
                if(role.rolecategory === "0") {
                    roleOptions.push(option);
                    if (isSelected) selectedRoles.push(role.roleid);
                } else if(role.rolecategory === "1") {
                    featureSubscriptionOptions.push(option);
                    if (isSelected) selectedFeatures.push(role.roleid);
                } else if(role.rolecategory === "2") { // Encounter Templates
                    encounterTemplatesOptions.push({...option});
                    if(isSelected) selectedEncounterTemplates.push(role.roleid);
                }

            });

            const accessibleRegionIds = accessibleRegion.map((region) => region.employedByOrgRegionId);
            const orgRegions: RegionSelectOption[] = orgRegionData.map((region) => ({
                value: region.id,
                orgName: region.orgName,
                regionName: region.regionName,
                orgType: region.type,
                selected: accessibleRegionIds.includes(region.id)
            }));

            const organizationViewType = Number(organization.typeid.toString().replaceAll(",","")) as OrgTypeRefId;
            let selectedOrganizations = [] as string[];
            if(organizationViewType === OrgTypeRefId.MedicalFacility) {
                selectedOrganizations = contractedOrgs?.map((x) => x.orgid) ?? [];
            } else {
                selectedOrganizations = contracts?.map((x) => x.contractedorgid) ?? [];
            }

            handleMultipleChange({
                dea: organization.dea,
                ein: organization.ein,
                npi: organization.npi,
                oid: organization.oid,
                ccn: organization.ccn,
                organizationCode: organization.code,
                organizationName: organization.name,
                organizationType: organization.typeid.toString().replaceAll(",",""),
                orgTypes: types,
                taxonomyCodes: taxonomycodes,
                selectedTaxonomyCodes: taxonomycodes.filter(taxc => taxc.selected).map(p => p.value),
                selectedOrganizations,
                // selectedOrganizations: contracts ? contracts.map((contract) => contract.contractedorgid) : [],
                selectedParentOrg: organization.parentid ?? null,
                selectedParentOrgName: organization.parentname ?? "select...",
                ...addressProperties,
                ...communicationProperties,
                regions: regionOptions,
                region: organization.timeregionrefid ?? -6,
                states: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.STATES),
                orgRegions: orgRegions,
                    vmId: organization.datasourcevmid?.toString(),
                dataSources: datasources,
                dataSource: datasources.find((element) => element.label === organization.datasource)?.value,
                    billingCompanies: billingcompanies,
                    billingCo: organization.billingcorefid?.toString().replaceAll(",",""), //billingcompanies.find((element) => element.label === organization.billingcorefname)?.value,
                orgUid: organization.datasourceorguuid,
                facilityId: organization.datasourcefacid?.toString(),
                dataSourceOrgCode: organization.dataSourceOrgCode?.toString(),
                threeLeggedEnabled: organization.threeLeggedEnabled,
                orgFacEnabled: organization.datasourceenabled,
                conditionDetectionEnabled: organization.conditionDetectionEnabled,
                coverageDetectionEnabled: organization.coverageDetectionEnabled,
                dataLookupEnabled: organization.isDataLookup,
                aiLabsEnabled: organization.isAILabResult,
                faxNotes: organization.faxnotes === null ? false : organization.faxnotes,
                isHealthGorilla: initialState.healthGorillaTypes.find((healthGorilla) => healthGorilla.label === organization.isHealthGorilla?.toString())?.value,
                updoxAccountId: organization.updoxaccountid === null ? "" : organization.updoxaccountid,
                providers: providers,
                roles: roles,
                rcopiaexternalidtypes: rcopiaexternalidtypes,
                rcopiaexternalidtype: rcopiaexternalidtypes.find((element) => element.label === organization.rcopiaexternalidtype)?.value ?? 'State',
                employedRegionId: accessibleRegionIds,
                roleOptions: roleOptions,
                featureSubscriptionOptions: featureSubscriptionOptions,
                selectedRoles: selectedRoles,
                selectedFeatures: selectedFeatures,
                practiceTypeOptions: practiceTypeOptions,
                encounterTemplatesOptions,
                selectedEncounterTemplates,
                selectedPracticeTypes,
            });
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orgId, organizations]);

    const organizationViewType = useMemo(() => Number(componentState.organizationType) as OrgTypeRefId, [componentState.organizationType]);

    useEffect(() => {
        if(!orgId) return;

        const parentTree = createModifiedTree(organizations, getChildById(createDataTree(organizations).tree, orgId));
        const contractedTree = createModifiedTree(organizations, []);

        const contractedFilter = (x: TreeItemElement) => {
            if(organizationViewType === OrgTypeRefId.PhysicianServices || organizationViewType === OrgTypeRefId.SubSpecialtyServices) {
                return (x as any).typeid === OrgTypeRefId.MedicalFacility || (x as any).typeid === OrgTypeRefId.HQN;
            } else if(organizationViewType === OrgTypeRefId.MedicalFacility) {
                return (x as any).typeid === OrgTypeRefId.PhysicianServices || (x as any).typeid === OrgTypeRefId.SubSpecialtyServices;
            } else return true;
        }

        const parentFilter = (x: TreeItemElement) => {
            if(organizationViewType === OrgTypeRefId.MedicalFacility) {
                return (x as any).typeid === OrgTypeRefId.ManagementCompany;
            } else return true;
        }

        const filteredContractedTree = filterNodes(contractedTree.tree, contractedFilter) ?? [];
        const filteredParentTree = filterNodes(parentTree.tree, parentFilter) ?? [];

        let disabledContractedItems = [] as string[];
        if(organizationViewType === OrgTypeRefId.MedicalFacility) {
            enumerate(filteredContractedTree, x => disabledContractedItems.push(x.id));
        }

        parentTree.expandedItems = [];
        contractedTree.expandedItems = [];

        handleMultipleChange({
            parentOrganizationsTree: {
                ...parentTree,
                tree: filteredParentTree,
            },
            contractedOrganizationsTree: {
                ...contractedTree,
                tree: filteredContractedTree,
            },
            disabledContractedItems,
        });
    }, [
        organizationViewType, 
        orgId, 
        organizations,
    ]);

    const getRoleName = (id: string) => {
        const role = componentState.roles.find((role) => role.roleid.toLowerCase() === id.toLowerCase());
        return role ? role.rolename : "";
    }

    const getRoles = (item: ProviderResponse) => {
        return (
            <div style={{ minHeight: "32px", borderBottomColor: "inherit", borderBottomStyle: "solid", borderBottomWidth: "1px"}}>
                {
                    item.roleids.map((id: string) => (
                        <Chip key={id} label = {getRoleName(id)} style={{ marginRight: "5px", marginBottom: "5px" }} />
                    ))
                }
            </div>
        );
    }

    const onSelectRoleChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedRoles");
    };

    const onSelectFeatureChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedFeatures");
    };

    const onSelectEncounterTemplatesChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedEncounterTemplates");
    };

    const onSelectPracticeTypeChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedPracticeTypes");
    }

    const onSelectRegionChange = (event: SelectChangeEvent<string[]>) => {
        const selectedItems = [...(event.target.value as string[])];
        handleIndividualChange(selectedItems, "employedRegionId");
    }

    const displayDeleteModal = ():void => {
        handleIndividualChange(true, "deleteVisible");
    };

    const closeModal = (async () => {
        onClose();
    });

    const getSelectedChildrenNames = (contract: any, selectedOrgs: string[]): string[] => {
        let selectedNames: string[] = [];
    
        if (contract.children) {
            contract.children.forEach((child: any) => {
                if (selectedOrgs.includes(child.id)) {
                    selectedNames.push(child.name);
                }
                selectedNames.push(...getSelectedChildrenNames(child, selectedOrgs));
            });
        }
    
        return selectedNames;
    }
    const hasSelectedChild = (org: any, selectedOrgs: string[]): boolean => {
        if (selectedOrgs.includes(org.id)) {
            return true;
        }
        if (org.children) {
            return org.children.some((child: any) => hasSelectedChild(child, selectedOrgs));
        }
    
        return false;
    }
    
    const onSelectUsersChangeHandler = (selectedUsers: ProviderResponse[]) => {
        handleIndividualChange(selectedUsers, "selectedUsers");
    }

    const extractUserIds = (users: any[]): string[] => {
        return users.map((user) => user.userid);
    };

    const getContractedOrgs = (selectedOrgs : string[]) => {
        const contractedOrg = componentState.contractedOrganizationsTree?.tree.filter(x=> selectedOrgs.includes(x.id) || hasSelectedChild(x, selectedOrgs)) as any[];
            
        const selectedOrgsStr: string[] = [];
        contractedOrg.forEach((contract) => {
            if(selectedOrgs.includes(contract.id)) 
                selectedOrgsStr.push(contract.name)
            const names = getSelectedChildrenNames(contract, selectedOrgs);
            selectedOrgsStr.push(...names);
        });
        selectedOrgsStr.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
        
        return (
        <div style={{ display: 'flex', flexDirection: 'column', overflow:"auto", maxHeight: 300 }}>
        {
            selectedOrgsStr.map((text, i) => (
                <div key={i} style={{ fontSize: '0.75rem', display: 'inline-flex', justifyContent: 'space-between' }}>
                    <div>
                        {text}
                    </div>
                    <div>   
                        
                    </div>
                </div>
            ))
        }
        </div>
        );
    }

    return (
        <>            
            <CModal size="xl" alignment="center" backdrop="static" visible={visible} onClose={() => { handleMultipleChange(initialState); onClose(); }}>
                <ModalHeader titleCode="organizationmanager.modals.editorganizationtitle" />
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
                                    Details
                                </CNavLink>
                            </CNavItem>
                            <CNavItem className="min-width-10">
                                <CNavLink
                                    active={componentState.activeKey === 2}
                                    aria-controls="users-tab-pane"
                                    aria-selected={componentState.activeKey === 2}
                                    onClick={() => handleIndividualChange(2, "activeKey")}
                                >
                                    Users
                                </CNavLink>
                            </CNavItem>
                            <CNavItem className="min-width-10">
                                <CNavLink
                                    active={componentState.activeKey === 3}
                                    aria-controls="regions-tab-pane"
                                    aria-selected={componentState.activeKey === 3}
                                    onClick={() => handleIndividualChange(3, "activeKey")}
                                >
                                    Regions
                                </CNavLink>
                            </CNavItem>
                            <CNavItem className="min-width-10">
                                <CNavLink
                                    active={componentState.activeKey === 4}
                                    aria-controls="logo-tab-pane"
                                    aria-selected={componentState.activeKey === 4}
                                    onClick={() => handleIndividualChange(4, "activeKey")}
                                >
                                    Logo
                                </CNavLink>
                            </CNavItem>
                                {hasWaystarNPIPermission && (componentState.organizationType === OrgTypeRefId.PhysicianServices.toString()
                                    || componentState.organizationType === OrgTypeRefId.SubSpecialtyServices.toString())
                                    && (<CNavItem className="min-width-10">
                                        <CNavLink
                                            active={componentState.activeKey === 5}
                                            aria-controls="waystar-npi-tab-pane"
                                            aria-selected={componentState.activeKey === 5}
                                            onClick={() => handleIndividualChange(5, "activeKey")}
                                        >
                                            Waystar NPI
                                        </CNavLink>
                            </CNavItem>)}
                            
                            
                            {componentState.activeKey === 2 && (
                                    <CButton className={"app-delete-btn"}  shape="square" variant={"outline"} size="sm" 
                                        style={{
                                            position: 'absolute',
                                            top: 55,
                                            right: 10,
                                        }} 
                                        onClick={displayDeleteModal}
                                        disabled={componentState.providers.length === 0}
                                    >
                                    {t('organizationmanager.labels.removeallusers')}
                            </CButton>
                                )}
                            <DeleteModal
                                visible={componentState.deleteVisible}
                                handleVisible={(bool: boolean) => handleIndividualChange(bool, "deleteVisible")}
                                deleteFunction={organizationService.RemoveSelectedUsersFromOrg}
                                selectedUserIds={extractUserIds(componentState.selectedUsers)}
                                notificationMessage={t('organizationmanager.notifications.removeallusers')}
                                itemToDelete={orgId}
                                callback={closeModal}
                                deleteText={`${t('organizationmanager.modals.removeallusersorgtext')} (${componentState.organizationName})`}
                                deleteTitle={t('organizationmanager.modals.removeallusersorgtitle')}
                            />
                        </CNav>
                        <CTabContent style={{ marginTop: "0px" }}>
                            <CTabPane role="tabpanel" visible={componentState.activeKey === 1}>
                                <CModalBody className="form-body">
                                    <CRow>
                                        <CCol className="pt-3 pb-3" md={12} style={{ border: "1px solid gray"}}>
                                            <CRow>
                                                <CCol md={12}>
                                                    <FormControl inputClassName="app-form-input" maxLength={128} inputId="inputOrganizationName" inputRequired inputLabel={t('organizationmanager.labels.organizationname')} defaultValue={componentState.organizationName} onChangeEvent={event => handleIndividualChange(event.target.value, "organizationName")} disabled={disableEdit}/>
                                                </CCol>
                                            </CRow>
                                            <CRow className="mt-3">
                                                <CCol md={4}>
                                                    <SelectControl inputClassName="app-form-input" inputId="inputOrganizationType" options={componentState.orgTypes} inputRequired inputLabel={t('organizationmanager.labels.organizationtype')} defaultValue={componentState.organizationType} onChangeEvent={event => handleIndividualChange(event.target.value, "organizationType")} disabled={disableEdit}/>
                                                </CCol>
                                                <CCol md={4}>
                                                    <FormControl inputClassName="text-upper app-form-input" inputId="inputOrganizationCode" inputLabel={t('organizationmanager.labels.organizationcode')} defaultValue={componentState.organizationCode.toUpperCase()} disabled/>
                                                </CCol>
                                                <CCol md={4}>
                                                    <SelectControl inputClassName="app-form-input" inputId="inputRegion" populateDefaultSelectText={false} options={componentState.regions} defaultValue={componentState.region} inputRequired inputLabel={t('organizationmanager.labels.timeregion')} onChangeEvent={event => handleIndividualChange(event.target.value, "region")} />
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol md={6}>
                                                    <FormControl inputClassName="app-form-input" inputId="address1" inputRequired feedBackText={t('patient.address.validation.addressLine1Required')} inputLabel={t('patient.address.addressLine1')} defaultValue={componentState.address1} onChangeEvent={event => handleIndividualChange(event.target.value, "address1")}/>
                                                </CCol>
                                                <CCol md={6}>
                                                    <FormControl inputClassName="app-form-input" inputId="address2" inputLabel={t('patient.address.addressLine2')}  defaultValue={componentState.address2} onChangeEvent={event => handleIndividualChange(event.target.value, "address2")}/>
                                                </CCol>
                                            </CRow>
                                            <CRow className="mt-3">
                                                <CCol md={3}>
                                                    <FormControl inputClassName="app-form-input" inputId="city" inputRequired feedBackText={t('patient.address.validation.cityRequired')} inputLabel={t('patient.address.city')} defaultValue={componentState.city} onChangeEvent={event => handleIndividualChange(event.target.value, "city")}/>
                                                </CCol>
                                                <CCol md={3}>
                                                    <SelectControl inputClassName="app-form-input" inputId="state" options={componentState.states} inputRequired feedBackText={t('patient.address.validation.stateRequired')} inputLabel={t('patient.address.state')} defaultValue={componentState.selectedState} onChangeEvent={event => handleIndividualChange(event.target.value, "selectedState")}/>
                                                </CCol>
                                                <CCol md={2}>
                                                    <FormControl inputClassName="form-control app-form-input" inputId="zipcode" inputRequired feedBackText={t('patient.address.validation.zipRequired')} inputLabel={t('patient.address.zip')} mask="99999" pattern="[0-9]{5}$" defaultValue={componentState.zip} onChangeEvent={event => handleIndividualChange(event.target.value, "zip")}/>
                                                </CCol>
                                                {organizationViewType !== OrgTypeRefId.PhysicianServices &&
                                                organizationViewType !== OrgTypeRefId.SubSpecialtyServices &&
                                                <CCol md={4}>
                                                    <RegionSelect inputId="orgRegion" options={componentState.orgRegions} value={componentState.employedRegionId} label={t('organizationmanager.labels.region')} onChange={onSelectRegionChange}/>
                                                </CCol>
                                                }
                                            </CRow>
                                            <CRow>
                                                <CCol md={6}>
                                                    <FormControl inputId="phoneNumber" inputClassName="form-control app-form-input" inputRequired feedBackText={t('patient.communication.validation.phoneNumber')} inputLabel={t('patient.communication.phoneNumber')} defaultValue={componentState.phoneNumber} onChangeEvent={event => handleIndividualChange(event.target.value, "phoneNumber")} mask="(999) 999-9999" pattern="[(][0-9]{3}[)] [0-9]{3}-[0-9]{4}$"/>
                                                </CCol>
                                                {organizationViewType !== OrgTypeRefId.MedicalFacility &&
                                                <CCol md={6}>
                                                    <div className="multiselect-form-container">
                                                        <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.practicetype')}</CFormLabel>
                                                        <MultiSelect 
                                                            autoFocusSearch 
                                                            key={`practicetypeselector${componentState.practiceTypeOptions.length}`} 
                                                            className="app-form-input careTypes-multi-select" 
                                                            onChange={onSelectPracticeTypeChange} 
                                                            id="practiceTypeTypesMultiSelect" 
                                                            placeholder={t('global.multiselect.placeholder')} 
                                                            options={componentState.practiceTypeOptions} 
                                                            sortOrder="none"
                                                            />
                                                    </div>
                                                </CCol>
                                                }
                                            </CRow>
                                            {organizationViewType !== OrgTypeRefId.ManagementCompany &&
                                            <CRow className="mt-3">
                                                <CCol md={6}>
                                                    <div className="mb-3 multiselect-form-container">
                                                        <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.taxonomycode')}</CFormLabel>
                                                        <MultiSelect autoFocusSearch key={componentState.organizationName} className="app-form-input taxonomy-multi-select" onChange={onTaxonomyCodeMultiSelectChange} id="inputTaxonomyCodeMultiSelect" selectionType="counter" placeholder={t('global.multiselect.placeholder')} options={componentState.taxonomyCodes} />
                                                    </div>
                                                </CCol>
                                                <CCol md={6}>
                                                <FormControl 
                                                    inputClassName="app-form-input" 
                                                    maxLength={9} 
                                                    inputId="inputEIN" 
                                                    inputLabel={t('organizationmanager.labels.ein')} 
                                                    defaultValue={componentState.ein ?? ""} 
                                                    onChangeEvent={event => handleIndividualChange(event.target.value, "ein")} 
                                                    disabled={disableEdit}
                                                    />
                                                </CCol>
                                            </CRow>
                                            }
                                            {organizationViewType !== OrgTypeRefId.ManagementCompany &&
                                            <CRow>
                                                <CCol md={6}>
                                                    <FormControl 
                                                        inputClassName="app-form-input" 
                                                        maxLength={10} 
                                                        inputId="inputNPI" 
                                                        inputLabel={t('organizationmanager.labels.npi')} 
                                                        defaultValue={componentState.npi ?? ""} 
                                                        onChangeEvent={event => handleIndividualChange(event.target.value, "npi")} 
                                                        disabled={disableEdit}
                                                        />
                                                </CCol>
                                                <CCol md={6}>
                                                    <FormControl 
                                                        inputClassName="app-form-input" 
                                                        maxLength={9} 
                                                        inputId="inputDEA" 
                                                        inputLabel={t('organizationmanager.labels.dea')} 
                                                        defaultValue={componentState.dea ?? ""} 
                                                        onChangeEvent={event => handleIndividualChange(event.target.value, "dea")} 
                                                        disabled={disableEdit}
                                                        />
                                                </CCol>
                                            </CRow>
                                            }
                                            {organizationViewType !== OrgTypeRefId.ManagementCompany &&
                                            <CRow className="mt-3">
                                                <CCol md={6}>
                                                    <FormControl inputClassName="app-form-input" minLength={6} maxLength={6} inputId="inputCCN" inputLabel={t('organizationmanager.labels.ccn')} defaultValue={componentState.ccn ?? ""} onChangeEvent={event => handleIndividualChange(event.target.value, "ccn")} />
                                                </CCol>
                                                <CCol md={6}>
                                                    <FormControl inputClassName="app-form-input" maxLength={128} inputId="inputOID" inputLabel={t('organizationmanager.labels.oid')} defaultValue={componentState.oid ?? ""} onChangeEvent={event => handleIndividualChange(event.target.value, "oid")} disabled={disableEdit}/>
                                                </CCol>
                                            </CRow>
                                            }
                                        </CCol>
                                    </CRow>
                                    <CRow className="mt-3" md={{ gutterX: 5 }}>
                                        <CCol md={6}>
                                            <CRow md={{ gutterY: 3 }}>
                                                {organizationViewType &&
                                                organizationViewType !== OrgTypeRefId.ManagementCompany && 
                                                    <CCol md={12} className="pt-2 pb-3" style={{ border: "1px solid gray" }}>
                                                        {
                                                            organizationViewType !== OrgTypeRefId.PhysicianServices &&
                                                            organizationViewType !== OrgTypeRefId.SubSpecialtyServices &&
                                                            <>
                                                                <CFormLabel className="col-sm-6 col-form-label">{t('organizationmanager.labels.parentorganizationname')}</CFormLabel>
                                                                <CDropdown autoClose="outside" style={{width: "100%"}}>
                                                                    <CDropdownToggle color="secondary" variant="outline">{componentState.selectedParentOrgName}</CDropdownToggle>
                                                                    <CDropdownMenu style={{width: "100%"}}>
                                                                        {componentState.parentOrganizationsTree && (
                                                                            <div style={{width: "100%"}}>
                                                                                <HierarchySelectTreeView 
                                                                                    data={componentState.parentOrganizationsTree} 
                                                                                    selected={componentState.selectedParentOrg ? [componentState.selectedParentOrg] : []} 
                                                                                    setSelected={(arr: string[]) => onParentSelectChange(arr)} 
                                                                                    type="Radio"
                                                                                    hideLabel={true}
                                                                                />
                                                                            </div>
                                                                        )}  
                                                                    </CDropdownMenu>
                                                                </CDropdown>
                                                            </>
                                                        }
                                                        <CFormLabel className="col-sm-6 col-form-label">{organizationViewType === OrgTypeRefId.MedicalFacility ? t('organizationmanager.labels.contractedwithpracticegroup') : t('organizationmanager.labels.contractedorganizations')}</CFormLabel>                                              
                                                        {componentState.contractedOrganizationsTree && (
                                                            <HierarchySelectTreeView
                                                                data={componentState.contractedOrganizationsTree}
                                                                selected={componentState.selectedOrganizations}
                                                                setSelected={(arr: string[]) => handleIndividualChange(arr, "selectedOrganizations")}
                                                                type="Checkbox"
                                                                tooltipContent={getContractedOrgs(componentState.selectedOrganizations)}
                                                                disabled={componentState.disabledContractedItems}
                                                            />
                                                        )}
                                                    </CCol>
                                                }
                                                { organizationViewType &&  
                                                organizationViewType !== OrgTypeRefId.MedicalFacility && 
                                                organizationViewType !== OrgTypeRefId.ManagementCompany &&
                                                    <CCol md={12} className="pt-3 pb-3" style={{ border: "1px solid gray "}}>
                                                        <div className="multiselect-form-container">
                                                            <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.roles')}</CFormLabel>
                                                            <MultiSelect autoFocusSearch className="app-form-input role-multi-select" id="rolesMultiSelect" onChange={onSelectRoleChange} key={componentState.organizationName} options={componentState.roleOptions}></MultiSelect>
                                                        </div>
                                                        <div className="multiselect-form-container mt-2">
                                                            <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.featuresubscriptions')}</CFormLabel>
                                                            <MultiSelect autoFocusSearch className="app-form-input feature-multi-select" id="featuresMultiSelect" onChange={onSelectFeatureChange} key={componentState.organizationName} options={componentState.featureSubscriptionOptions}></MultiSelect>
                                                        </div>
                                                    </CCol>
                                                }
                                                {/* Encounter Templates */}
                                                { organizationViewType &&  
                                                organizationViewType !== OrgTypeRefId.ManagementCompany && 
                                                organizationViewType !== OrgTypeRefId.MedicalFacility && 
                                                <CCol md={12} className="pt-3 pb-3" style={{ border: "1px solid gray "}}>
                                                    <div className="multiselect-form-container">
                                                        <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.encountertemplates')}</CFormLabel>
                                                        <MultiSelect 
                                                            autoFocusSearch 
                                                            className="app-form-input encounterTemplates-multi-select" 
                                                            onChange={onSelectEncounterTemplatesChange} 
                                                            id="encounterTemplatesMultiSelect" 
                                                            placeholder={t('global.multiselect.placeholder')} 
                                                            options={componentState.encounterTemplatesOptions} 
                                                            />
                                                    </div>
                                                </CCol>
                                                }
                                                {/* END: Encounter Templates */}
                                                <CCol md={12} className="pt-3 pb-3" style={{ border: "1px solid #D5D8DE", borderRadius: "4px" }}>
                                                    <CRow>
                                                        <CCol>
                                                            <CFormCheck
                                                                label="Condition Detection Enabled"
                                                                checked={componentState.conditionDetectionEnabled === true}
                                                                onClick={() => handleIndividualChange(!componentState.conditionDetectionEnabled, "conditionDetectionEnabled")}
                                                            />
                                                        </CCol>
                                                        <CCol>
                                                            <CFormCheck
                                                                label="Coverage Detection Enabled"
                                                                checked={componentState.coverageDetectionEnabled === true}
                                                                onClick={() => handleIndividualChange(!componentState.coverageDetectionEnabled, "coverageDetectionEnabled")}
                                                            />
                                                        </CCol>
                                                    </CRow>
                                                </CCol>
                                                <CCol md={12} className="pt-3 pb-3" style={{ border: "1px solid #D5D8DE", borderRadius: "4px" }}>
                                                    <CFormCheck
                                                        label="Data Lookup Enabled"
                                                        checked={componentState.dataLookupEnabled === true}
                                                        onClick={() => handleIndividualChange(!componentState.dataLookupEnabled, "dataLookupEnabled")}
                                                    />
                                                </CCol>

                                                <CCol md={12} className="pt-3 pb-3" style={{ border: "1px solid #D5D8DE", borderRadius: "4px" }}>
                                                    <CFormCheck
                                                        label="AI Labs Enabled"
                                                        checked={componentState.aiLabsEnabled === true}
                                                        onClick={() => handleIndividualChange(!componentState.aiLabsEnabled, "aiLabsEnabled")}
                                                    />
                                                </CCol>
                                            </CRow>
                                        </CCol>
                                        {/* Data Integration */}
                                        {organizationViewType && 
                                        organizationViewType !== OrgTypeRefId.ManagementCompany &&
                                            <CCol md={6}>
                                                <CRow md={{ gutterY: 3 }}>
                                                    { organizationViewType &&  
                                                    organizationViewType !== OrgTypeRefId.PhysicianServices && 
                                                    organizationViewType !== OrgTypeRefId.SubSpecialtyServices &&
                                                        <CCol md={12} className="pt-2" style={{ border: "1px solid gray" }}>
                                                            <CRow>
                                                                <CCol md={6}>
                                                                    <CFormLabel 
                                                                        disabled={!componentState.dataSourceEditEnabled}
                                                                        className="col-sm-6 col-form-label"
                                                                        >{t('organizationmanager.labels.dataintegration')}</CFormLabel>
                                                                </CCol>
                                                                <CCol md={6}>
                                                                    <FormControlLabel
                                                                        control={
                                                                            <Switch 
                                                                                disabled={!componentState.dataSourceEditPermitted}
                                                                                checked={componentState.dataSourceEditPermitted && componentState.dataSourceEditEnabled} 
                                                                                onChange={() => handleIndividualChange(!componentState.dataSourceEditEnabled, "dataSourceEditEnabled")}                                                                        
                                                                            />
                                                                        }
                                                                        label={t('organizationmanager.labels.dataintegrationenable')}
                                                                    />
                                                                </CCol>
                                                            </CRow>
                                                            <CRow>
                                                                <CCol md={8}>
                                                                    <SelectControl 
                                                                        disabled={!(componentState.dataSourceEditPermitted && componentState.dataSourceEditEnabled)}
                                                                        inputClassName='app-form-input'
                                                                        inputId="datasource" 
                                                                        options={componentState.dataSources} 
                                                                        inputLabel={t('organizationmanager.labels.datasource')} 
                                                                        defaultValue={componentState.dataSource}
                                                                        onChangeEvent={event => handleIndividualChange(event.target.value, "dataSource")}
                                                                    />
                                                                </CCol>
                                                                <CCol md={4}>
                                                                    <CFormCheck
                                                                        disabled={!(componentState.dataSourceEditPermitted && componentState.dataSourceEditEnabled)}
                                                                        label={t('organizationmanager.labels.orgfacenabled')}
                                                                        checked={componentState.orgFacEnabled}
                                                                        onClick={() => handleIndividualChange(!componentState.orgFacEnabled, "orgFacEnabled")}
                                                                    />
                                                                    <CFormCheck
                                                                        disabled={!(componentState.dataSourceEditPermitted && componentState.dataSourceEditEnabled)}
                                                                        label={t('organizationmanager.labels.threeLeggedEnabled')}
                                                                        checked={componentState.threeLeggedEnabled}
                                                                        onClick={() => handleIndividualChange(!componentState.threeLeggedEnabled, "threeLeggedEnabled")}
                                                                    />
                                                                </CCol>
                                                            </CRow>
                                                            <FormControl 
                                                                disabled={!(componentState.dataSourceEditPermitted && componentState.dataSourceEditEnabled)}
                                                                inputClassName="form-control app-form-input" 
                                                                inputId="orguid" 
                                                                inputLabel={t('organizationmanager.labels.orguid')} 
                                                                onChangeEvent={event => handleIndividualChange(event.target.value, "orgUid")}
                                                                mask="********-****-****-****-************" 
                                                                defaultValue={componentState.orgUid}
                                                                pattern="[0-9a-zA-Z]{8}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{12}$"
                                                            />
                                                            <FormControl 
                                                                disabled={!(componentState.dataSourceEditPermitted && componentState.dataSourceEditEnabled)}
                                                                inputClassName="app-form-input margin-top-15 margin-bottom-15" 
                                                                inputId="facilityid"
                                                                maxLength={9}
                                                                inputLabel={t('organizationmanager.labels.facilityid')} 
                                                                defaultValue={componentState.facilityId}
                                                                onChangeEvent={event => {
                                                            event.target.value = event.target.value.replace(/[^\d]/g, '');
                                                            handleIndividualChange(event.target.value, "facilityId");
                                                        }}
                                                               />

                                                                <FormControl
                                                                    disabled={!(componentState.dataSourceEditPermitted && componentState.dataSourceEditEnabled)}
                                                                    inputClassName="app-form-input margin-top-15 margin-bottom-15"
                                                                    inputId="pccOrgCode"
                                                                    maxLength={255}
                                                                    inputLabel={t('organizationmanager.labels.pccOrgCode')}
                                                                    defaultValue={componentState.dataSourceOrgCode}
                                                                    onChangeEvent={event => {
                                                                        handleIndividualChange(event.target.value, "dataSourceOrgCode");
                                                                    }}
                                                                />

                                                            <FormControl 
                                                                disabled={!(componentState.dataSourceEditPermitted && componentState.dataSourceEditEnabled) || disableFacilityVMID}
                                                                inputClassName="app-form-input margin-top-15 margin-bottom-15" 
                                                                inputId="vmId"
                                                                maxLength={9}
                                                                inputLabel={t('organizationmanager.labels.vmid')} 
                                                                defaultValue={componentState.vmId}
                                                                onChangeEvent={event => 
                                                            {
                                                                event.target.value = event.target.value.replace(/[^\d]/g, '');
                                                                handleIndividualChange(event.target.value, "vmId")
                                                            }}
                                                            />
                                                            <SelectControl 
                                                                disabled
                                                                inputClassName="app-form-input" 
                                                                inputId="inputBillingCo" 
                                                                options={componentState.billingCompanies}
                                                                inputLabel={t('organizationmanager.labels.billingcompanies')} 
                                                                defaultValue={componentState.billingCo}
                                                                // onChangeEvent={event => handleIndividualChange(event.target.value, "billingCo")} 
                                                            />
                                                        </CCol>
                                                    }
                                                    {/* END: Data Integration */}
                                                    
                                                    { organizationViewType &&  
                                                    organizationViewType !== OrgTypeRefId.PhysicianServices && 
                                                    organizationViewType !== OrgTypeRefId.SubSpecialtyServices && 
                                                        <CCol md={12} className="pt-3 pb-3" style={{ border: "1px solid gray" }}>
                                                            <FormControl 
                                                                inputClassName="form-control app-form-input" 
                                                                inputId="updoxAccountId" 
                                                                inputLabel={t('organizationmanager.labels.updoxaccountid')} 
                                                                onChangeEvent={event => handleIndividualChange(event.target.value, "updoxAccountId")}
                                                                defaultValue={componentState.updoxAccountId}
                                                                maxLength={256}
                                                            />
                                                                <CRow className="mt-2">
                                                                    <CCol md={4}>                                                           
                                                                        <CFormCheck
                                                                            label={t('organizationmanager.labels.faxnotes')}
                                                                            checked={componentState.faxNotes}
                                                                            onClick={() => handleIndividualChange(!componentState.faxNotes, "faxNotes")}
                                                                        /> 
                                                                    </CCol>
                                                                    <CCol md={8}>
                                                                        <FormControl inputId="faxNumber" inputClassName="form-control app-form-input" inputLabel={t('organizationmanager.labels.faxnumber')} defaultValue={componentState.faxNumber} onChangeEvent={event => handleIndividualChange(event.target.value, "faxNumber")} mask="(999) 999-9999" pattern="\(\d{3}\) \d{3}-\d{4}"/>
                                                                    </CCol>
                                                                </CRow>
                                                        </CCol>
                                                    }

                                                    { organizationViewType &&  
                                                    organizationViewType !== OrgTypeRefId.PhysicianServices && 
                                                    organizationViewType !== OrgTypeRefId.SubSpecialtyServices && 
                                                        <CCol md={12} className="pt-3 pb-3" style={{ border: "1px solid gray" }}>
                                                            <SelectControl
                                                                inputClassName='app-form-input'
                                                                inputId="hieEnabled" 
                                                                options={componentState.healthGorillaTypes}
                                                                defaultValue={componentState.isHealthGorilla}
                                                                inputLabel={t('organizationmanager.labels.hieEnabled')} 
                                                                onChangeEvent={event => handleIndividualChange(event.target.value, "isHealthGorilla")}
                                                            />
                                                        </CCol>
                                                    }

                                                    { organizationViewType &&  
                                                    organizationViewType !== OrgTypeRefId.PhysicianServices && 
                                                    organizationViewType !== OrgTypeRefId.SubSpecialtyServices && 
                                                        <CCol md={12} className="pt-3" style={{ border: "1px solid gray" }}>
                                                            <SelectControl
                                                                populateDefaultSelectText={false}
                                                                inputClassName='app-form-input'
                                                                inputId="rcopiaexternalidtype" 
                                                                options={componentState.rcopiaexternalidtypes}
                                                                defaultValue={componentState.rcopiaexternalidtype}
                                                                inputLabel={t('organizationmanager.labels.rcopiaextidtype')} 
                                                                onChangeEvent={event => handleIndividualChange(event.target.value, "rcopiaexternalidtype")}
                                                            />
                                                        </CCol>
                                                    }
                                                </CRow>
                                            </CCol>
                                        }
                                    </CRow>
                                    <br />
                                    <ErrorAlertsContainer errors={componentState.errors} />
                                </CModalBody>
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="users-tab-pane" visible={componentState.activeKey === 2}>
                                <GetUsersTab
                                    roles={componentState.roles}
                                    items={componentState.providers}
                                    loading={componentState.isLoading}
                                    onSelectedItemsChangeHandler={onSelectUsersChangeHandler}
                                />
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="regions-tab-pane" visible={componentState.activeKey === 3}>
                                { componentState.activeKey === 3 && <RegionTab orgId={orgId ?? ""} /> } 
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="logo-tab-pane" visible={componentState.activeKey === 4}>
                                { componentState.activeKey === 4 && <LogoTab orgId={orgId ?? ""} /> } 
                            </CTabPane>
                            <CTabPane role="tabpanel" aria-labelledby="waystar-npi-tab-pane" visible={componentState.activeKey === 5}>
                                { componentState.activeKey === 5 && <WaystarNPITab orgId={orgId ?? ""} /> } 
                            </CTabPane>
                        </CTabContent>
                        <ModalFooter>
                                <>
                                    {componentState.activeKey === 1 && <>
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
                                                {t('global.buttons.text.submit')}
                                            </CLoadingButton>
                                        }
                                    </>}
                            </>
                        </ModalFooter>
                    </CForm>
                }
            </CModal>
        </>
    )
}

export default EditOrganization;

