import { useEffect, FormEvent, useRef, Suspense, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { t } from "i18next";
import { CModalBody, CForm, CSpinner, CCol, CRow, CTabContent, CTabPane } from "@coreui/react-pro";
import SmsConsentCheckbox from "../../../components/form/SmsConsentCheckbox";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";

// context
import { useService } from '../../../contexts/ServicesContext';
import store from "../../../store";

// types
import { AssignedFacility, KeyValuePair, User } from "../../../services/AdministrationService";

// services
import AdministrationService, { IdentityResult, InputUserRequest, Role } from '../../../services/AdministrationService';
import ReferenceService from "../../../services/ReferenceService";
import OrganizationService, { Organization } from "../../../services/OrganizationService";
import UserService from "../../../services/UserService";

// components
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import { SelectOption } from "../../../components/form/SelectControl";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import HierarchySelectTreeView from "../../../components/tree/HierarchySelectTreeView";

// helpers & hooks
import { useMultiState } from '../../../hooks/useMultiState'
import { getLookupFromList, getReferencesSelectOptionByType, unique } from "../../../helpers/GlobalHelper";
import { enumerate, TreeInfo, TreeItemElement } from "../../../helpers/TreeHelper";
import { IdentityError } from "../../../helpers/ErrorsHelper";

// config
import configData from '../../../config.json'
import Grid from "components/grid/Grid";

import MultiSelect from "components/multiSelect/MultiSelect";
import { userSelector } from "selectors/rootSelectors";
import { useCheckUserPermission } from "hooks/useCheckUserPermission";
import { useAlert } from "hooks/useAlert";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { USER_BILLABLE_ELIGIBILITY } from "constants/globalConstants";
import { SelectDropdown } from "components/dropdown/SelectDropdown";
import MultiDatePicker from "react-multi-date-picker"
import InputIcon from "react-multi-date-picker/components/input_icon";
import InputMask from 'react-input-mask';
import { SecondaryButton } from "components/buttons/SecondaryButton";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import { AppTabs, NewTabs } from "components/tabs/AppTabs";
import { CopyToClipboardInput } from "components/form/CopyToClipboardInput";
import { PillToggle } from "components/toggles/PillToggle";
import { RootState } from "reducers";

interface FacilityUserEditorProps {
    visible: boolean,
    loading: boolean,
    userid?: string,
    isNewUser: boolean,
    fetchData: () => Promise<void>,
    roles: Role[],
    stateTree: TreeInfo | undefined, 
    regionTree: TreeInfo | undefined,
    employmentOrganization: Organization | undefined,
    onStopLoading: () => void,
    onClose: () => void,
    onRoleCategoryIdChange: (roleCategoryId: string) => void,
    reloadData?: boolean
}

const FacilityUserEditor = ({ 
    visible, 
    loading, 
    onStopLoading, 
    fetchData, 
    onClose, 
    userid, 
    isNewUser,
    roles, 
    stateTree,
    regionTree,
    employmentOrganization, 
    onRoleCategoryIdChange,
    reloadData
} : FacilityUserEditorProps) => {

    const connectedUser = useSelector(userSelector);
    const alert = useAlert()
    const submitButton = useRef(null);

    const administrationService = useService(AdministrationService);
    const referenceService = useService(ReferenceService);
    const userService = useService(UserService);
    const organizationService = useService(OrganizationService);
    const user: User = useSelector((state: RootState) => state.auth.user);
    const claims = user.claims;
    const dateFormat = claims.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;

    const initialState = {
        isLoading: false,
        loaded: false,
        isEditRole: false,
        // editCategoryRoleId: '0',
        reloadData: false,
        currentUserRoleIds: [] as string[],
        prefix: "",
        firstName: '',
        middleName: "",
        lastName: '',
        suffix: "",
        startDate: null as null | Date,
        endDate: null as null | Date,
        dateOfBirth: null as null | Date,
        phoneNumber: '',
        email: '',
        selectedRoles: [] as string[],
        selectedFeatureSubscriptions: [] as string[],
        selectedEncounterTemplates: [] as string[],
        npiNumber: "",
        medicalLicenseNumber: "",
        selectedNPIState: "",
        npiExpiration: null as null | Date,
        deaCertificate: "",
        selectedDEAState: "",
        deaExpiration: null as null | Date,
        selectedOrganizations: [] as string[],
        hasDictation: true as boolean,
        smsConsent: true as boolean,

        validated: false,
        errors: [] as IdentityError[],

        prefixOptions: [] as SelectOption[],
        suffixOptions: [] as SelectOption[],
        roleOptions: [] as Option[],
        featureSubscriptionOptions: [] as Option[],
        encounterTemplateOptions: [] as Option[],

        states: [] as SelectOption[],

        selectedRegions: [] as string[],
        selectedStates: [] as string[],
        username: ""
    }
    const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState);

    const facilityColumns = [
        { label: t('usermanager.labels.state'), key: 'stateName', _style: { width: '20%' }},
        { label: t('usermanager.labels.region'), key: 'regionName', _style: { width: '40%' }},
        { label: t('usermanager.labels.facility'), key: 'facilityName', _style: { width: '40%' }},
    ];

    const [currentUserId, setCurrentUserId] = useState(userid);

    const [facilityItems, setFacilityItems] = useState<AssignedFacility[]>([]);
    const [treeItems, setTreeItems] = useState<TreeInfo|null>(null);
    const [selectedPillIndex, setSelectedPillIndex] = useState(0);

    const usedTree = useMemo(() => {
        if (selectedPillIndex === 0) {
            return stateTree;
        } else {
            return regionTree;
        }
    }, [selectedPillIndex, stateTree, regionTree])

    const [selectedStates, setSelectedStates] = useState<string[]>([]);
    const [selectedRegions, setSelectedRegions] = useState<string[]>([]);

    const [activeTab, setActiveTab] = useState(1)
    const tabs = useMemo(() => {
        const tabLabels = ["User Details", "Accessible Facilities"]
        const changeActiveTab = (index: number) => {
            setActiveTab(index);
        }
        return NewTabs(tabLabels, changeActiveTab);
    }, [])

    const roleLookup = useMemo(() => {
        if (roles) {
            const roleLookup = getLookupFromList(roles, "roleid")
            return roleLookup as Record<string, Role>
        }
        return {} as Record<string, Role>
    }, [roles])

    // permissions
    const canEdit = useCheckUserPermission("EDIT_USER")
    const requireLicenseRelatedFields = useMemo(() => {
        return componentState.selectedRoles.some(role => {
            const targetRole = roleLookup[role]
            if (targetRole) {
                const roleBillableRefId = targetRole.roleBillableRefId
                if (roleBillableRefId !== undefined && roleBillableRefId !== null) {
                    return USER_BILLABLE_ELIGIBILITY.has(roleBillableRefId)
                }
            }
            return false;
        })
    }, [componentState.selectedRoles, roleLookup])

// #region Saving user        
    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget;
        event.preventDefault()
        event.stopPropagation()

        const errors = validate();
        if(!(form.checkValidity() && event.nativeEvent.submitter === submitButton.current) ||
            errors.length > 0) {
            handleMultipleChange({
                errors,
                validated: false,
                isLoading: false,
            });
            return false;
        }

        const { email,
            firstName,
            lastName,
            phoneNumber,
            selectedRoles,
            selectedFeatureSubscriptions,
            selectedEncounterTemplates,
            prefix,
            middleName,
            suffix,
            startDate,
            endDate,
            dateOfBirth,
            npiNumber,
            deaCertificate,
            medicalLicenseNumber,
            selectedNPIState,
            selectedDEAState,
            npiExpiration,
            deaExpiration,
            hasDictation,
            smsConsent,
            username
        } = componentState;
        const providerProperties: Partial<InputUserRequest> = {
            npinumber: npiNumber,
            medicallicensenumber: medicalLicenseNumber,
            deacertificate: deaCertificate,
            medicallicstaterefid: selectedNPIState || componentState.selectedNPIState || null,
            deacertstaterefid: selectedDEAState || componentState.selectedDEAState || null,
            medicallicexpirationdate: npiExpiration,
            deacertstateexpirationdate: deaExpiration
        }

        // prepare organizations id array
        const filteredOrganizations = facilityItems
            .map(x => x.orgId)
            .filter(x => x !== employmentOrganization?.id);

        const notEmployedToOrgRoleIds = componentState.currentUserRoleIds.filter(roleId => !roles.some(y => y.roleid === roleId));
        const userRequest: InputUserRequest = {
            prefix: prefix === "" ? null : prefix,
            firstname: firstName,
            middlename: middleName === "" ? null : middleName,
            lastname: lastName,
            suffix: suffix === "" ? null : suffix,
            startdate: startDate,
            enddate: endDate,
            dateofbirth: dateOfBirth,
            phonenumber: phoneNumber,
            email: email,
            roles: [...selectedRoles, ...selectedFeatureSubscriptions, ...notEmployedToOrgRoleIds, ...selectedEncounterTemplates],
            organizations: filteredOrganizations,
            orgid: connectedUser.orgid,
            includeroles: true,
            includeorganizations: true,
            hasdictation: hasDictation,
            smsconsent: smsConsent,

            assignedregions: selectedRegions,
            assignedstates: selectedStates,
            username,

            ...providerProperties
        }

        if(isNewUser) {
            const identityResult: IdentityResult = await administrationService.CreateUser(userRequest);
            if (identityResult.succeeded) {
                handleIndividualChange([], "errors")
                alert(Severity.Success, t('usermanager.notifications.confirmcreation'))
                handleClose()   
                fetchData();
            } else {        
                if (identityResult.errors) {
                    handleIndividualChange(identityResult.errors, "errors")
                }
                handleIndividualChange(false, "validated")
                handleIndividualChange(false, "isLoading");
                return false;
            }          
        } else if (currentUserId) {
            const identityResult: IdentityResult = await administrationService.UpdateUser(currentUserId, userRequest);
            if (identityResult.succeeded) {
                handleMultipleChange(initialState)
                alert(Severity.Success, t('usermanager.notifications.confirmedit'))
                handleClose();
                await fetchData();
                // update the current user in store if loged in user modifies itself
                if(connectedUser.userid === currentUserId) {
                    userService.getUser(store);
                }
            } else {
                if (identityResult.errors) {
                    handleIndividualChange(identityResult.errors, "errors")
                }
                handleIndividualChange(false, "validated")
                handleIndividualChange(false, "isLoading");
                return false;
            }
        }
        else {
            handleMultipleChange({
                errors: [{ code: '', description: t('usermanager.notifications.usernotspecified') }],
                validated: false,
                isLoading: false
            })
            return false;
        }
        handleIndividualChange(false, "isLoading");
        return true;
    }
// #endregion Saving user            

    const onSelectRoleChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedRoles")
    };

    const onSelectFeatureSubscriptionChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedFeatureSubscriptions")
    };

    const onSelectEncounterTemplateChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedEncounterTemplates")
    };

//#region Loading initial data    
    useEffect(() => {
        const initializeUserEdit = async () => {
            const references = await referenceService.GetReferences();
            const assignments = userid ?
                await organizationService.GetUserAssignments({ userId: userid, }) :
                [];

            const assignedRegions = new Set<string>();
            const assignedStates = new Set<string>();
            assignments.forEach(x => {
                if(x.assignmentType === 0) {
                    assignedStates.add(x.stateRefId!.toString());
                } else {
                    assignedRegions.add(x.regionId!);
                }
            });
            setSelectedRegions(Array.from(assignedRegions));
            setSelectedStates(Array.from(assignedStates));

            const stateOptions = getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.STATES);
            handleMultipleChange({
                prefixOptions: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.PREFIX),
                suffixOptions: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.SUFFIX),
                states: stateOptions,
            });
        }
        const initializeNewUser = async () => {
            const referenceService = new ReferenceService();
            const references = await referenceService.GetReferences();
            handleMultipleChange({
                prefixOptions: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.PREFIX),
                suffixOptions: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.SUFFIX),
                states: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.STATES),
                errors: [],
                validated: false,
                selectedOrganizations: [],
                selectedRoles: [],
                startDate: null,
                endDate: null,
                npiExpiration: null,
                deaExpiration: null,
                dateOfBirth: null
            });
            if (roles) {
                const roleOptions: Option[] = [];
                const featureSubscriptionOptions: Option[] = [];
                const templateOptions: Option[] = [];
                roles.forEach((role) => {
                    const option:Option = { value: role.roleid, text: role.rolename }
                    if(role.rolecategory === "0") roleOptions.push(option);
                    if(role.rolecategory === "1") featureSubscriptionOptions.push(option);
                    if(role.rolecategory === "2") templateOptions.push(option);
                })
                handleMultipleChange({
                    roleOptions: [...roleOptions],
                    featureSubscriptionOptions: [...featureSubscriptionOptions],
                    encounterTemplateOptions: [...templateOptions],
                    loaded: true
                })
            }
            onStopLoading();
        }
        if (visible) {
            if(isNewUser) {
                initializeNewUser();
            } else {
                initializeUserEdit();
            }
        }
    }, [handleMultipleChange, referenceService, visible, roles])

    useEffect(() => {
        const fetchData = async() => {    
            if(isNewUser) {
                handleMultipleChange({
                    prefix: '',
                    firstName: '',
                    middleName: '',
                    lastName: '',
                    suffix: '',
                    startDate: new Date(),
                    endDate: new Date(),
                    npiNumber: '',
                    medicalLicenseNumber: '',
                    deaCertificate: '',
                    selectedOrganizations: [],
                    errors: [],
                    loaded: true,
                    validated: false,
                    selectedNPIState: '',
                    hasDictation: false,
                    smsConsent: true,
                    currentUserRoleIds: [],
                    username: ''
                });

            } else if (currentUserId) {
                const user = await administrationService.GetUserById(currentUserId);

                // orgs that should be selected in the tree depending on selected faciities
                const selectedOrganizationIds = user.organizationpairs.map(org => org.key) ?? [];

                handleMultipleChange({
                    prefix: user.prefix?.trimEnd() ?? "",
                    firstName: user.firstname ?? '',
                    middleName: user.middlename ?? "",
                    lastName: user.lastname ?? '',
                    suffix: user.suffix?.trimEnd() ?? "",
                    startDate: user.startdate ? new Date(user.startdate) : null,
                    endDate: user.enddate ? new Date(user.enddate) : null,
                    dateOfBirth: user.dateofbirth ? new Date(user.dateofbirth) : null,
                    phoneNumber: user.phonenumber ?? '',
                    email: user.email,
                    npiNumber: user.npinumber ?? "",
                    medicalLicenseNumber: user.medicallicensenumber ?? "",
                    deaCertificate: user.deacertificate ?? "",
                    selectedOrganizations: selectedOrganizationIds,
                    errors: [],
                    loaded: true,
                    validated: false,
                    selectedNPIState: user.medicallicstaterefid ?? "",
                    npiExpiration: user.medicallicexpirationdate ? new Date(user.medicallicexpirationdate) : null,
                    selectedDEAState: user.deacertstaterefid ?? "",
                    deaExpiration: user.deacertstateexpirationdate ? new Date(user.deacertstateexpirationdate) : null,
                    hasDictation: Boolean(user.hasdictation),
                    smsConsent: user.smsconsent ?? true,
                    currentUserRoleIds: user.roleids,
                    username: user.username
                });

                if (roles) {
                    // init selected items in organizations tree:
                    // roles and feature subscriptions
                    const userRoleIds: string[] = user.roleids ?? [];
                    const roleOptions: Option[] = [];
                    const featureSubscriptionOptions: Option[] = [];
                    const encounterTemplateOptions: Option[] = [];
                    const selectedRoles: string[] = [];
                    const selectedFeatureSubscriptions: string[] = [];
                    const selectedEncounterTemplates: string[] = [];
                    roles.forEach((role) => {
                        const option:Option = {
                            value: role.roleid,
                            text: role.rolename,
                            selected: userRoleIds.includes(role.roleid),
                            disabled: !canEdit
                        }
                        if (role.rolecategory === '0') {
                            roleOptions.push(option);
                            if (option.selected) {
                                selectedRoles.push(option.value.toString())
                            }
                        }
                        if (role.rolecategory === '1') {
                            featureSubscriptionOptions.push(option);
                            if (option.selected) {
                                selectedFeatureSubscriptions.push(option.value.toString())
                            }
                        }
                        if (role.rolecategory === '2') {
                            encounterTemplateOptions.push(option);
                            if (option.selected) {
                                selectedEncounterTemplates.push(option.value.toString())
                            }
                        }
                    })
                    handleMultipleChange({
                        roleOptions,
                        featureSubscriptionOptions,
                        encounterTemplateOptions,
                        selectedRoles,
                        selectedFeatureSubscriptions,
                        selectedEncounterTemplates
                    })
                }
            }     
            handleMultipleChange({
                validated: false,
                errors: []
            })
            onStopLoading();
        }
        if (visible) {
            fetchData();
        }
    }, [
        roles, 
        visible, 
        currentUserId, 
        handleMultipleChange, 
        administrationService, 
        canEdit, 
        reloadData
    ]);
//#endregion Loading initial data    

//#region Constants and event handlers
    const handleClose = () => {
        onClose();
        handleMultipleChange(initialState)
    }

    const handleReload = () => {
        handleMultipleChange({
            isEditRole: false,
            reloadData: !componentState.reloadData,
            roleOptions: [],
            featureSubscriptionOptions: [],
            encounterTemplateOptions: []
        });
    }

    const getFullName = () => {
        let result = `${componentState.firstName} ${componentState.lastName}`;
        if(componentState.suffix) {
            const suffix = componentState.suffixOptions.find(x => x.value === componentState.suffix);
            if(suffix) {
                result += `, ${suffix.label}`;
            }
        }

        return result;
    }

    const [checkedTreeItems, setCheckedTreeItems] = useState<string[]>([]);

//#endregion Constants and event handlers    

//#region Preparing tree items    

    useEffect(() => {
        if (stateTree) {
            const originalTreeItems = stateTree?.tree.reduce((acc, x) => x.children == null ? acc : acc.concat(x.children), [] as TreeItemElement[]) ?? [];
            const treeItems = originalTreeItems.filter(treeItem => treeItem.id != undefined);

            const paths: string[] = [];
            enumerate(treeItems, x => paths.push(x.id));

            const filteredPaths = paths.filter(x => componentState.selectedOrganizations.some(o => x.endsWith(`/${o}`)));
            const checkedIds = filteredPaths.reduce((acc, x) => {
                const arr = x.split('/').filter(y => y !== '' && y != null);
                if(arr.length !== 2) return [...acc];

                return [
                    ...acc,
                    ...[`/${arr[0]}/`, `/${arr[0]}/${arr[1]}`, ],
                ];
            }, [] as string[])
            const uniqueCheckedIds = unique([...checkedIds])
            setCheckedTreeItems(uniqueCheckedIds)

            const tree = {
                ...stateTree,
                tree: treeItems,
            } as TreeInfo;

            setTreeItems(tree);
        }
    }, [stateTree, componentState.selectedOrganizations])

    useEffect(() => {
        // Rebuild tree to remove top-level organizations and go down to the STATE level
        const originalTreeItems = usedTree?.tree.reduce((acc, x) => x.children == null ? acc : acc.concat(x.children), [] as TreeItemElement[]) ?? [];
        const treeItems = originalTreeItems.filter(treeItem => treeItem.id != undefined);

        const paths: string[] = [];
        enumerate(treeItems, x => paths.push(x.id));

        setCheckedTreeItems(prevCheckedTreeItems => {
            let checkedIds = paths.filter(x => prevCheckedTreeItems.some(o => x.endsWith(`${o.substring(o.lastIndexOf("/"))}`)) );
            checkedIds = checkedIds.reduce((acc, x) => {
                const arr = x.split('/').filter(y => y !== '' && y != null);
                if(arr.length !== 2) return [...acc];

                return [
                    ...acc,
                    ...[`/${arr[0]}/`, `/${arr[0]}/${arr[1]}`, ],
                ];
            }, [] as string[]);

            const newCheckedIds = unique([
                ...checkedIds,
            ])
            return newCheckedIds
        })

        const tree = {
            ...usedTree,
            tree: treeItems,
        } as TreeInfo;

        setTreeItems(tree);
    }, [usedTree]);

//#endregion Preparing tree items    

    useEffect(() => {
        const fis: AssignedFacility[] = [];
        const processItem = (x: TreeItemElement) => {
            // we're looking for state-region-faculty nodes only
            if (x.level !== 2 || !checkedTreeItems.includes(x.id)) return;

            fis.push({
                orgId: x.item.id,
                stateId: x.item.state.id,
                stateName: x.item.state.name,
                regionId: x.item.region.id, // we should have proper id for all the region nodes
                regionName: x.item.region.name,
                facilityName: x.item.name,
            });
        }
        enumerate(treeItems?.tree, processItem);
        setFacilityItems(fis);
    }, [treeItems, checkedTreeItems]);

    const handleTreeSelectionChange = (arr: string[]) => {
        const incoming = new Set<string>(arr);
        const current = new Set<string>(checkedTreeItems);

        const added = arr.filter(x => !current.has(x));
        const unchanged = [...arr, ...checkedTreeItems].filter(x => current.has(x) && incoming.has(x));

        // we're going to

        // add ALL the added and their children
        let toAdd = added.reduce((acc, x) => {
            const arr = x.split('/').filter(y => y !== '' && y != null);
            if(arr.length !== 2) return [...acc];

            return [
                ...acc,
                ...[`/${arr[0]}/`, `/${arr[0]}/${arr[1]}`, ],
            ];
        }, [] as string[]);

        // do nothing with the unchanged
        // combine the results and save it into checkedTreeItems        
        const checkedIds = unique([
            ...toAdd,
            ...unchanged,
        ]);
        setCheckedTreeItems(checkedIds);
    }

    const formRef = useRef<HTMLFormElement | null>(null);
    const validate = () => {
        const form = formRef.current;
        const errors = [] as IdentityError[];

        if(!isNewUser && !currentUserId) {
            errors.push({ 
                code: "UserMissing", 
                description: t("usermanager.notifications.usernotspecified"),
            });
        }
        if(facilityItems.length === 0) {
            errors.push({ 
                code: "OrganizationsMissing", 
                description: t("usermanager.notifications.organizationsrequired"),
            });
        }
        if (componentState.selectedRoles.length === 0) {
            errors.push({ 
                code: "RolesMissing", 
                description: t("usermanager.notifications.rolesrequired"),
            });
        }

        if (requireLicenseRelatedFields && (componentState.npiNumber.length === 0 || componentState.medicalLicenseNumber.length === 0 || componentState.deaCertificate.length === 0)) {
            errors.push({ 
                code: "RequiredLicenseFieldsMissing", 
                description: "There are required license fields that are missing."
            });        
        }

        if (componentState.username.length === 0) {
            errors.push({
                code: "UsernameMissing",
                description: "Please fill out a username."
            })
        }

        const isValid = form?.checkValidity() ?? false;
        if(!isValid) {
            errors.push({
                code: '', 
                description: "Please fill out all required fields.",
            });
        }

        return errors;
    }
    const checkFormValidity = () => {
        const errors = validate();
        handleMultipleChange({
            errors,
            validated: errors.length === 0,
        });    
    };

//#region Markup
    return (
        <>
            { loading ? (
                <div className="window-spinner"><CSpinner color="primary" variant="grow" /></div>
            ) : (
                <CForm 
                    ref={formRef} 
                    className="g-3 needs-validation mx-0" 
                    validated={componentState.validated} 
                    onSubmit={handleSubmit}
                >
                    <CRow className="d-flex w-100 align-items-center">
                        <CCol xs={9}>
                            <AppTabs tabs={tabs} activeValue={activeTab} tabsClassName="modal-tabs" centered variant="fullWidth"/>
                        </CCol>
                        <CCol xs={3}>
                            <span style={{ fontWeight: "bold", textAlign: "center" }}>{t('usermanager.labels.organization')}: {employmentOrganization?.name ?? '' }</span>
                        </CCol>
                    </CRow>
                    <CTabContent style={{ marginTop: "0px" }}>
                        <CTabPane role="tabpanel" aria-labelledby="details-tab-pane" visible={activeTab === 1}>
                            <CModalBody className="form-body">
                                <div className="mb-2" style={{ fontSize: "14px", fontWeight: "bold", width: "fit-content" }}>{t('usermanager.labels.userdetails')} *</div>
                                <CRow className="mb-3">
                                    <CCol md={2}>
                                        <span>{t('patient.detail.prefix')}</span>
                                        <SelectDropdown id="prefix" value={componentState.prefix} onChange={e => handleIndividualChange(e.target.value, "prefix")}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                componentState.prefixOptions.map((prefixOption, index) => (
                                                    <option key={index} value={prefixOption.value}>{prefixOption.label}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                    <CCol md={3}>
                                        <span>{t('usermanager.labels.firstname')} *</span>
                                        <input id="inputFirstName" className="macro-text-area" required value={componentState.firstName} onChange={e => handleIndividualChange(e.target.value, "firstName")}/>
                                    </CCol>
                                    <CCol md={2}>
                                        <span>{t('patient.detail.middleName')}</span>
                                        <input id="inputMiddleName" className="macro-text-area" value={componentState.middleName} onChange={e => handleIndividualChange(e.target.value, "middleName")}/>
                                    </CCol>
                                    <CCol md={3}>
                                        <span>{t('usermanager.labels.lastname')} *</span>
                                        <input id="inputLastName" className="macro-text-area" required value={componentState.lastName} onChange={e => handleIndividualChange(e.target.value, "lastName")}/>
                                    </CCol>
                                    <CCol md={2}>
                                        <span>{t('patient.detail.suffix')}</span>
                                        <SelectDropdown id="suffix" value={componentState.suffix} onChange={e => handleIndividualChange(e.target.value, "suffix")}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                componentState.suffixOptions.map((suffixOption, index) => (
                                                    <option key={index} value={suffixOption.value}>{suffixOption.label}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                </CRow>
                                <CRow className="mb-3">
                                    <CCol md={2}>
                                        <span style={{ color: "#6B7A99" }}>{t('usermanager.labels.startdate')}</span>
                                        <br/>
                                        <MultiDatePicker
                                            render={<InputIcon/>}
                                            value={componentState.startDate}
                                            onChange={newValue => handleIndividualChange(newValue ? newValue.toDate() : null, "startDate")}
                                            format={dateFormat}
                                        />
                                    </CCol>
                                    <CCol md={2}>
                                        <span style={{ color: "#6B7A99" }}>{t('usermanager.labels.enddate')}</span>
                                        <br/>
                                        <MultiDatePicker
                                            render={<InputIcon/>}
                                            value={componentState.endDate}
                                            onChange={newValue => handleIndividualChange(newValue ? newValue.toDate() : null, "endDate")}
                                            format={dateFormat}
                                        />
                                    </CCol>
                                    <CCol md={2}>
                                        <span style={{ color: "#6B7A99" }}>{t('patient.detail.dateOfBirth')}</span>
                                        <br/>
                                        <MultiDatePicker
                                            render={<InputIcon/>}
                                            value={componentState.dateOfBirth}
                                            maxDate={new Date()}
                                            onChange={newValue => handleIndividualChange(newValue ? newValue.toDate() : null, "dateOfBirth")}
                                            format={dateFormat}
                                        />
                                    </CCol>
                                    <CCol md={3}>
                                        <span style={{ color: "#6B7A99" }}>{t('usermanager.labels.phonenumber')} *</span>                                        
                                        <InputMask disabled={!canEdit} className="macro-text-area" id="inputPhone" required mask="+1 (999) 999-9999" pattern="[+]1[(][0-9]{3}[)] [0-9]{3}-[0-9]{4}$" alwaysShowMask={false} onChange={e => handleIndividualChange(e.target.value, 'phoneNumber')} value={componentState.phoneNumber} />
                                        <SmsConsentCheckbox
                                            checked={componentState.smsConsent}
                                            onChange={(value) => handleIndividualChange(value, "smsConsent")}
                                        />
                                    </CCol>
                                    <CCol md={3}>
                                        <span style={{ color: "#6B7A99" }}>{t('usermanager.labels.email')} *</span>
                                        <input className="macro-text-area" minLength={6} id="inputEmail" type="email" required value={componentState.email} disabled={!canEdit} onChange={event => handleIndividualChange(event.target.value, 'email')} />
                                    </CCol>
                                </CRow>
                                <CRow className="mb-3">
                                    <CCol md={6}>
                                        <span style={{ color: "#6B7A99" }}>Username *</span>
                                        <div className="d-flex align-items-center">
                                            <div style={{ width: "75%" }}>
                                                <input className="macro-text-area p-2" id="username" required value={componentState.username} disabled={!canEdit} onChange={e => handleIndividualChange(e.target.value, "username")}/>
                                            </div>
                                            <div style={{ width: "25%" }}>
                                                <SecondaryButton type="button" onClick={_ => handleIndividualChange(componentState.email, "username")}>Use Email</SecondaryButton>
                                            </div>
                                        </div>
                                    </CCol>
                                    <CCol md={6}>
                                        <span style={{ color: "#6B7A99" }}>{t('usermanager.labels.id')}</span>
                                        <CopyToClipboardInput className="macro-text-area p-2" id="userId" value={currentUserId?.toUpperCase()} disabled/>
                                    </CCol>
                                </CRow>

                                <div className="mb-2" style={{ fontSize: "14px", fontWeight: "bold" }}>{t('usermanager.labels.roles')} *</div>
                                <div className="mb-1" style={{ cursor: "pointer", width: "fit-content" }} onClick={() => onRoleCategoryIdChange('0')}><span style={{ color: "#6B7A99" }}>{t('usermanager.labels.roles')} *</span></div>
                                <CRow className="mb-3">
                                    <CCol md={12}>
                                        {componentState.loaded && 
                                        <MultiSelect 
                                            autoFocusSearch
                                            key={JSON.stringify(componentState.roleOptions)}
                                            className="app-form-input roles-multi-select"
                                            onChange={onSelectRoleChange} 
                                            id="rolesMultiSelect" 
                                            placeholder={t('global.multiselect.placeholder')} 
                                            options={componentState.roleOptions} 
                                            />
                                        }
                                    </CCol>
                                </CRow>

                                <div className="mb-2" style={{ fontSize: "14px", fontWeight: "bold" }}>{t('usermanager.labels.featuresubscriptions')}</div>
                                <div className="mb-1" style={{ cursor: "pointer", width: "fit-content" }} onClick={() => onRoleCategoryIdChange('1')}><span style={{ color: "#6B7A99" }}>{t('usermanager.labels.featuresubscriptions')}</span></div>
                                <CRow className="mb-3">
                                    <CCol md={12}>
                                        {componentState.loaded && <MultiSelect key={JSON.stringify(componentState.featureSubscriptionOptions)} className="app-form-input" onChange={onSelectFeatureSubscriptionChange} id="featureSubscriptionsMultiSelect" placeholder={t('global.multiselect.placeholder')} options={componentState.featureSubscriptionOptions} autoFocusSearch={false} />}
                                    </CCol>
                                </CRow>

                                {/* Encounter Selector */}
                                <div className="mb-2" style={{ fontSize: "14px", fontWeight: "bold" }}>{t('organizationmanager.labels.encountertemplates')}</div>
                                <div className="mb-1" style={{ cursor: "pointer", width: "fit-content" }} onClick={() => onRoleCategoryIdChange('2')}><span style={{ color: "#6B7A99" }}>{t('organizationmanager.labels.encountertemplates')}</span></div>
                                <CRow className="mb-3">
                                    <CCol 
                                        md={12} 
                                        >
                                        <MultiSelect 
                                            key={JSON.stringify(componentState.encounterTemplateOptions)}
                                            autoFocusSearch 
                                            className="app-form-input encounterTemplates-multi-select" 
                                            onChange={onSelectEncounterTemplateChange} 
                                            id="encounterTemplatesMultiSelect" 
                                            placeholder={t('global.multiselect.placeholder')} 
                                            options={componentState.encounterTemplateOptions} 
                                            />
                                    </CCol>
                                </CRow>
                                <div className="mb-2" style={{ fontSize: "14px", fontWeight: "bold" }}>{t('usermanager.labels.licenseandexpiration')}</div>
                                <CRow className="mb-3">
                                    <CCol md={3}>
                                        <span>{t('usermanager.labels.npi')}{requireLicenseRelatedFields && ` *`}</span>
                                        <input className="macro-text-area" minLength={10} maxLength={10} id="inputNpiNumber" required={requireLicenseRelatedFields} value={componentState.npiNumber} onChange={e => handleIndividualChange(e.target.value, "npiNumber")}/>
                                    </CCol>
                                    <CCol md={3}>
                                        <span>{t('usermanager.labels.medicallicense')}{requireLicenseRelatedFields && ` *`}</span>
                                        <input className="macro-text-area" id="inputMedicalNumber" required={requireLicenseRelatedFields} value={componentState.medicalLicenseNumber} onChange={e => handleIndividualChange(e.target.value, "medicalLicenseNumber")}/>
                                    </CCol>
                                    <CCol md={3}>
                                        <span>{t('patient.address.state')}</span>
                                        <SelectDropdown id="npi-state" value={componentState.selectedNPIState} onChange={e => handleIndividualChange(e.target.value, "selectedNPIState")}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                componentState.states.map((stateOption, index) => (
                                                    <option key={index} value={stateOption.value}>{stateOption.label}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                    <CCol md={3}>
                                        <span>{t('usermanager.labels.expirationdate')}</span>
                                        <br/>
                                        <MultiDatePicker
                                            render={<InputIcon/>}
                                            value={componentState.npiExpiration}
                                            onChange={newValue => handleIndividualChange(newValue ? newValue.toDate() : null, "npiExpiration")}
                                            format={dateFormat}
                                        />
                                    </CCol>
                                </CRow>
                                <div className="mb-2" style={{ fontSize: "14px", fontWeight: "bold" }}>{t('usermanager.labels.deaandexpiration')}</div>
                                <CRow className="mb-3">
                                    <CCol md={6}>
                                        <span>{t('usermanager.labels.deacertificate')}{requireLicenseRelatedFields && ` *`}</span>
                                        <input className="macro-text-area" minLength={9} maxLength={9} id="inputDEACertificate" required={requireLicenseRelatedFields} value={componentState.deaCertificate} onChange={e => handleIndividualChange(e.target.value, "deaCertificate")} />
                                    </CCol>
                                    <CCol md={3}>
                                        <span>{t('patient.address.state')}</span>
                                        <SelectDropdown id="dea-state" value={componentState.selectedDEAState} onChange={e => handleIndividualChange(e.target.value, "selectedDEAState")}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                componentState.states.map((stateOption, index) => (
                                                    <option key={index} value={stateOption.value}>{stateOption.label}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                    <CCol md={3}>
                                        <span>{t('usermanager.labels.expirationdate')}</span>
                                        <br/>
                                        <MultiDatePicker
                                            render={<InputIcon/>}
                                            value={componentState.deaExpiration}
                                            onChange={newValue => handleIndividualChange(newValue ? newValue.toDate() : null, "deaExpiration")}
                                            format={dateFormat}
                                        />
                                    </CCol>
                                </CRow>

                                <ErrorAlertsContainer errors={componentState.errors} />
                            </CModalBody>
                        </CTabPane>
                        {/* #region Accessible facilities */}
                        <CTabPane role="tabpanel" aria-labelledby="users-tab-pane" className="m-2" visible={activeTab === 2}>
                            <CRow className="mt-3 mb-2">
                                <CCol md={12}>
                                    <CRow className="mb-3">
                                        <div style={{ display: 'flex', justifyContent: 'center', fontSize: "14px", fontWeight: "bold" }}>
                                            {getFullName()}
                                        </div>
                                    </CRow>
                                    {/* //Regions Selector */}
                                    <CRow className="mb-3">
                                        <CCol md={6}>
                                            <div className="d-flex mb-2 align-items-center" style={{ justifyContent: 'space-between' }}>
                                                <span style={{ fontSize: "14px", fontWeight: "bold" }}>{t('usermanager.labels.organizations')}</span>
                                                <PillToggle selected={selectedPillIndex} setSelected={setSelectedPillIndex} pills={[{ value: 'State', selectedVariant: 'full-blue' }, { value: 'Region', selectedVariant: 'full-blue' }]}/>
                                            </div>
                                            <div className="multiselect-form-container">
                                                {treeItems ? (
                                                    <Suspense fallback={<CSpinner color="primary" variant="grow" />}>
                                                        <HierarchySelectTreeView
                                                            data={treeItems}
                                                            selected={checkedTreeItems}
                                                            setSelected={handleTreeSelectionChange}
                                                            type="Checkbox"
                                                            showSelectAll
                                                        />
                                                    </Suspense>
                                                ) : null }
                                            </div>
                                        </CCol>
                                        <CCol md={6}>
                                            <div className="d-flex mb-2 align-items-center" style={{ fontSize: "14px", fontWeight: "bold" }}>{t('usermanager.labels.selectedfacilities')}</div>
                                            <div className="multiselect-form-container">
                                                <Grid 
                                                    sortingColumn=""
                                                    sortingDirection="asc"
                                                    columns={facilityColumns} 
                                                    items={facilityItems}
                                                    loading={loading}
                                                    clickableRows={true}
                                                    selectable={false}
                                                />
                                            </div>
                                        </CCol>
                                    </CRow>
                                </CCol>
                            </CRow>
                            <ErrorAlertsContainer errors={componentState.errors} />
                        </CTabPane>
                        {/* #region Accessible facilities */}
                    </CTabContent>
                    <ModalFooter>
                        <>
                            <TertiaryButton className={canEdit ? "me-2" : ""} onClick={handleClose}>
                                {t('global.buttons.text.close')}
                            </TertiaryButton>
                            {
                                (canEdit) ? 
                                <PrimaryLoadingButton 
                                    ref={submitButton} 
                                    className="ms-2" 
                                    type="submit" 
                                    disabled={componentState.isLoading} 
                                    loading={componentState.isLoading}
                                    onClick={checkFormValidity}
                                >
                                    {t('global.buttons.text.update')}
                                </PrimaryLoadingButton>
                                : null
                            }
                        </>
                    </ModalFooter>
                </CForm>
            )}
        </>
//#endregion Markup
)}

export default FacilityUserEditor;