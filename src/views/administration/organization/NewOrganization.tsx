import {
    CButton,
    CCol,
    CForm,
    CFormLabel,
    CModal,
    CModalBody,
    CRow,
    CLoadingButton,
    CFormCheck,
    CDropdown,
    CDropdownMenu,
    CDropdownToggle,
    CSpinner
} from "@coreui/react-pro";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { FormEvent, useContext, useEffect, useRef, useMemo } from "react";
import AddIcon from '@mui/icons-material/Add';
import { SelectChangeEvent } from "@mui/material";
import { t } from "i18next";

import FormControl from "../../../components/form/FormControl";
import SelectControl, { SelectOption } from "../../../components/form/SelectControl";
import { IdentityResult } from "../../../services/AdministrationService";
import configData from '../../../config.json'
import { getReferencesByType, GetReferencesOptionsByTypeName, getReferencesSelectOptionByType, GetReferencesSelectOptionsByTypeName } from "../../../helpers/GlobalHelper";
import OrganizationService, { Organization, OrganizationRequest } from "../../../services/OrganizationService";
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { createDataTree, createModifiedTree, enumerate, filterNodes, TreeInfo, TreeItemElement } from "../../../helpers/TreeHelper";
import HierarchySelectTreeView from "../../../components/tree/HierarchySelectTreeView";
import { GlobalContext } from "../../../contexts/GlobalContext";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import { useMultiState } from "../../../hooks/useMultiState";
import ReferenceService from "../../../services/ReferenceService";
import { ORGANIZATION_ADDRESS, ORGANIZATION_FAX_NUMBER, ORGANIZATION_PHONE_NUMBER } from "../../../constants/referenceTypes";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import { IdentityError } from "../../../helpers/ErrorsHelper";
import RegionSelect, {RegionSelectOption} from "../../../components/form/RegionSelect";
import AdminstrationService from "../../../services/AdministrationService";
import { OrgTypeRefId } from "constants/enums";
import MultiSelect from "../../../components/multiSelect/MultiSelect";

interface NewOrganizationProps {
    onSuccess: () => Promise<void>
    visible: boolean
    onOpen: () => void;
    onClose: () => void;
    orgOptions: Option[],
    patientOrg: string | null,
    organizations: Organization[]
}

const NewOrganization = ({ onSuccess, visible, onOpen, onClose, orgOptions, patientOrg, organizations }: NewOrganizationProps) => {
    
    const organizationService = new OrganizationService();
    const referenceService = new ReferenceService()
    const administrationService = new AdminstrationService();
    const submitButton = useRef(null);
    const globalInfo = useContext(GlobalContext)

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
        isLoaded: false,
        parentOrganizationsTree: undefined as TreeInfo | undefined,
        organizationsTree: undefined as TreeInfo | undefined,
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
        regions: [] as SelectOption[],
        region: -6,
        isSubmitting: false,
        dataSources: [] as SelectOption[],
        dataSource: "",
        orgUid: "",
        facilityId: "",
        dataSourceOrgCode: "",
        threeLeggedEnabled: false,
        orgFacEnabled: false,
        conditionDetectionEnabled: false as boolean | null,
        coverageDetectionEnabled: false as boolean | null,
        dataLookupEnabled: false as boolean | null,
        aiLabsEnabled: false as boolean | null,
        VMId: "",
        billingCompanies: [] as SelectOption[],
        billingCo: "",
        faxNotes: false,
        updoxAccountId: "",
        isHealthGorilla: "",
        healthGorillaTypes: [{ value: '0', label: '0'}, { value: '1', label: '1'}, { value: '2', label: '2'}] as SelectOption[],
        selectedParentOrgName: "select...",
        rcopiaexternalidtypes: [] as SelectOption[],
        rcopiaexternalidtype: "",
        employedRegionId: [] as string[],
        roleOptions: [] as Option[],
        featureSubscriptionOptions: [] as Option[],
        encounterTemplatesOptions: [] as Option[],
        practiceTypeOptions: [] as Option[],
        selectedRoles: [] as string[],
        selectedFeatures: [] as string[],
        selectedPracticeTypes: [] as string[],
        selectedEncounterTemplates: [] as string[],
        disabledItems: [] as string[],
    }

    const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState)

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isSubmitting");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()    
        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
            const {
                organizationName,
                ccn,
                zip4,
                region,
                organizationCode,
                organizationType,
                oid,
                ein,
                npi,
                dea,
                selectedParentOrg,
                selectedTaxonomyCodes,
                selectedOrganizations,
                address1,
                address2,
                zip,
                city,
                selectedState,
                phoneNumber,
                faxNumber,
                selectedRoles,
                selectedFeatures,
                selectedEncounterTemplates,
                selectedPracticeTypes: selectedCareTypes,
                employedRegionId
            } = componentState
            const phoneObject = {
                commTypeRefId: ORGANIZATION_PHONE_NUMBER,
                commValue: phoneNumber,
                isPreferredComm: false
            }
            const faxObject = faxNumber !== "" ? {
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
                addressmodel: {
                    addrTypeRefId: ORGANIZATION_ADDRESS,
                    street1: address1,
                    street2: address2 === "" ? undefined : address2,
                    city: city,
                    zip: zip,
                    zip4: zip4 === "" ? undefined : zip4,
                    state: selectedState
                },
                communicationmodels: faxObject !== null ? [phoneObject, faxObject] : [phoneObject],
                dataSource: componentState.dataSources.find((element) => element.value === componentState.dataSource)?.label,
                billingcorefid: componentState.billingCo !== "" ? parseInt(componentState.billingCo) : null,
                datasourcevmid: componentState.VMId !== "" ? parseInt(componentState.VMId): null,
                dataSourceOrgUuid: componentState.orgUid === "" ? null : componentState.orgUid,
                dataSourceFacId: componentState.facilityId !== "" ? parseInt(componentState.facilityId): null,
                dataSourceOrgCode: componentState.dataSourceOrgCode !== "" ? componentState.dataSourceOrgCode?.trim(): null,
                threeLeggedEnabled: componentState.threeLeggedEnabled,
                dataSourceEnabled: componentState.orgFacEnabled,
                conditionDetectionEnabled: componentState.conditionDetectionEnabled,
                coverageDetectionEnabled: componentState.coverageDetectionEnabled,
                isDataLookup: componentState.dataLookupEnabled,
                isAILabResult: componentState.aiLabsEnabled,
                faxnotes: componentState.faxNotes,
                isHealthGorilla: componentState.isHealthGorilla === "" ? null : +componentState.isHealthGorilla,
                updoxaccountid: componentState.updoxAccountId,
                rcopiaexternalidtype: componentState.rcopiaexternalidtypes.find((element) => element.value === componentState.rcopiaexternalidtype)?.label,
                features: [
                    ...selectedRoles, 
                    ...selectedFeatures,
                    ...selectedEncounterTemplates
                ],
                regionids: employedRegionId,
                practicetypes: selectedCareTypes,
            }
            const identityResult: IdentityResult = await organizationService.CreateOrganization(organizationRequest);
            if (identityResult.succeeded) {
                handleMultipleChange(initialState)
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('organizationmanager.notifications.confirmcreation'))
                onClose();
                onSuccess();
            } else {
                if (identityResult.errors) {
                    handleIndividualChange(identityResult.errors, "errors")
                }
                handleIndividualChange(false, "validated")
                handleIndividualChange(false, "isSubmitting");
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
        handleMultipleChange({
            selectedTaxonomyCodes: selectedItems,
            errors: []
        })
    };

    useEffect(() => {
        async function FetchReferences() {
            const [codes, types, references, datasources, billingcompanies, practiceTypeOptions, roles, orgRegionData] = await Promise.all([
                GetReferencesOptionsByTypeName(configData.REFERENCE_TYPES.TAXONOMYCODE, "valueAndDesc"),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.ORGTYPE),
                referenceService.GetReferences(),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.DATASOURCE),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.BILLINGCO),
                GetReferencesOptionsByTypeName(configData.REFERENCE_TYPES.PHYSICIANSERVICESTYPE),
                administrationService.GetRoles(),
                organizationService.GetAllEmployedByOrgRegions()
            ]);
            const rcopiaexternalidtypes: SelectOption[] = [{value: 'State', label: 'State'}, {
                value: 'Facility',
                label: 'Facility'
            }]
            const regions = getReferencesByType(references, configData.REFERENCE_TYPES.USTIMEZONE)
            const regionOptions: SelectOption[] = []
            regions.forEach((region) => regionOptions.push({
                label: region.text,
                value: region.orderby?.toString()
            }))
            if (types && types.length > 0) {
                handleIndividualChange(types[0].value?.replaceAll(",", "") ?? "", "organizationType")
            }
            /*if (billingcompanies && billingcompanies.length > 0) {
                handleIndividualChange(billingcompanies[0].value?.replaceAll(",","") ?? "", "billingCo")
            }*/
            organizations.sort((a, b) => a.name > b.name ? 1 : -1);

            const orgRegions: RegionSelectOption[] = orgRegionData.map((region) => ({
                value: region.id,
                orgName: organizations.find((org) => org.id === region.employedByOrgId)!.name,
                regionName: region.regionName,
                orgType: organizations.find((org) => org.id === region.employedByOrgId)!.type
            }))

            const roleOptions: Option[] = [];
            const featureSubscriptionOptions: Option[] = [];
            const encounterTemplatesOptions: Option[] = [];

            roles.forEach((role) => {
                const option: Option = {
                    value: role.roleid,
                    text: role.rolename,
                }
                if (role.rolecategory === "0") roleOptions.push(option);
                if (role.rolecategory === "1") featureSubscriptionOptions.push(option);
                if (role.rolecategory === "2") encounterTemplatesOptions.push(option);
            });

            const tree = createDataTree(organizations);
            tree.expandedItems = [];

            handleMultipleChange({
                taxonomyCodes: codes,
                orgTypes: types,
                validated: false,
                isLoaded: true,
                organizationsTree: tree,
                parentOrganizationsTree: tree,
                states: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.STATES),
                orgRegions: orgRegions,
                regions: regionOptions,
                dataSources: datasources,
                billingCompanies: billingcompanies,
                rcopiaexternalidtypes: rcopiaexternalidtypes,
                rcopiaexternalidtype: rcopiaexternalidtypes[0]?.value,
                roleOptions: roleOptions,
                featureSubscriptionOptions: featureSubscriptionOptions,
                encounterTemplatesOptions,
                practiceTypeOptions: practiceTypeOptions
            })
        }

        if (visible) {
            FetchReferences();
            handleMultipleChange({
                selectedParentOrg: patientOrg,
                selectedParentOrgName: !patientOrg ? "select..." : orgOptions.find((element) => element.value === patientOrg)?.text!
            });
        }
    }, [visible, organizations])

    useEffect(() => {
        const parentTree = createDataTree(organizations);
        const contractedTree = createModifiedTree(organizations, []);

        const treeFilter = (x: TreeItemElement) => {
            if(componentState.organizationType === OrgTypeRefId.PhysicianServices.toString() || componentState.organizationType === OrgTypeRefId.SubSpecialtyServices.toString()) {
                return (x as any).typeid === OrgTypeRefId.MedicalFacility 
                || (x as any).typeid === OrgTypeRefId.HQN;
            } else if(componentState.organizationType === OrgTypeRefId.MedicalFacility.toString()) {
                return (x as any).typeid === OrgTypeRefId.PhysicianServices || (x as any).typeid === OrgTypeRefId.SubSpecialtyServices;
            } else return true;
        }
        const parentFilter = (x: TreeItemElement) => {
            if(componentState.organizationType === OrgTypeRefId.MedicalFacility.toString()) {
                return (x as any).typeid === OrgTypeRefId.ManagementCompany;
            } else return true;
        }

        const filteredParentTree = filterNodes(parentTree.tree, parentFilter) ?? [];
        const filteredTree = filterNodes(contractedTree.tree, treeFilter) ?? [];
        parentTree.expandedItems = [];
        contractedTree.expandedItems = [];
        
        let disabledItems = [] as string[];
        if(componentState.organizationType === OrgTypeRefId.MedicalFacility.toString()) {
            enumerate(filteredTree, x => disabledItems.push(x.id));
        }

        handleMultipleChange({
            organizationsTree: {
                ...contractedTree,
                tree: filteredTree,
            },
            parentOrganizationsTree: {
                ...parentTree,
                tree: filteredParentTree,
            },
            disabledItems
        });
    }, [ componentState.organizationType, organizations ]);

    const onSelectRoleChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedRoles");
    }

    const onSelectFeatureChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedFeatures");
    }

    const onSelectEncounterTemplatesChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedEncounterTemplates");
    };

    const onSelectCareTypeChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedPracticeTypes");
    }

    const onSelectRegionChange = (event: SelectChangeEvent<string[]>) => {
        const selectedItems = [...(event.target.value as string[])];
        handleIndividualChange(selectedItems, "employedRegionId");
    }

    const organizationViewType = useMemo(() => {
        switch(componentState.organizationType) {
            case OrgTypeRefId.ManagementCompany.toString():
                return 'managementcompany';
            case OrgTypeRefId.MedicalFacility.toString():
                return 'medicalfacility';
            case OrgTypeRefId.Pharmacy.toString():
                return 'pharmacy';
            case OrgTypeRefId.PhysicianServices.toString():
                return 'physicianservices';
            case OrgTypeRefId.SubSpecialtyServices.toString():
                return 'subspecialservices';
        }
    }, [componentState.organizationType]) as 'managementcompany' 
        | 'medicalfacility' 
        | 'pharmacy' 
        | 'physicianservices' 
        | 'subspecialservices';


    return (
        <>
            <CButton className="btn-main-default" type="button" onClick={() => onOpen()}><AddIcon style={{color: '#1483b3'}} /> {t('organizationmanager.buttons.text.neworganization')}</CButton>
            <CModal size="xl" alignment="center" backdrop="static" visible={visible} onClose={() => onClose()}>
                <ModalHeader titleCode="organizationmanager.modals.neworganizationtitle"/>
                {
                    (!componentState.isLoaded) ?
                    <div className="window-spinner">
                        <CSpinner color="primary" variant="grow"/>
                    </div> :
                    <CForm className="row g-3 needs-validation mx-0" validated={componentState.validated} onSubmit={handleSubmit}>
                        <CModalBody className="form-body">
                            <CRow>
                                <CCol className="pt-3 pb-3" md={12} style={{ border: "1px solid gray"}}>
                                    <CRow>
                                        <CCol md={12}>
                                            <FormControl inputClassName="app-form-input" maxLength={128} inputId="inputOrganizationName" inputRequired inputLabel={t('organizationmanager.labels.organizationname')} onChangeEvent={event => handleIndividualChange(event.target.value, "organizationName")} />
                                        </CCol>
                                    </CRow>
                                    <CRow className="mt-3">
                                        <CCol md={4}>
                                            <SelectControl inputClassName="app-form-input" inputId="inputOrganizationType" options={componentState.orgTypes} inputRequired inputLabel={t('organizationmanager.labels.organizationtype')} defaultValue={componentState.organizationType} onChangeEvent={event => handleIndividualChange(event.target.value, "organizationType")} />
                                        </CCol>
                                        <CCol md={4}>
                                            <FormControl inputClassName="text-upper app-form-input" inputId="inputOrganizationCode" inputLabel={t('organizationmanager.labels.organizationcode')} disabled/>
                                        </CCol>
                                        {/* TODO: Add label for Region */}
                                        <CCol md={4}>
                                            <SelectControl inputClassName="app-form-input" inputId="inputRegion" populateDefaultSelectText={false} options={componentState.regions} defaultValue={componentState.region} inputRequired inputLabel={t('organizationmanager.labels.timeregion')} onChangeEvent={event => {handleIndividualChange(event.target.value, "region")}} />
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
                                        {organizationViewType !== 'physicianservices' &&
                                        organizationViewType !== 'subspecialservices' &&
                                            <CCol md={4}>
                                                <RegionSelect inputId="orgRegion" options={componentState.orgRegions}  value={componentState.employedRegionId} label={t('organizationmanager.labels.region')} onChange={onSelectRegionChange}/>
                                            </CCol>
                                        }
                                        {/* <CCol md={3}>
                                    <FormControl inputClassName="form-control app-form-input" inputId="zipcode4" inputLabel={t('patient.address.zip4')} mask="9999" pattern="[0-9]{4}$" defaultValue={componentState.zip4} onChangeEvent={event => handleIndividualChange(event.target.value, "zip4")}/>
                                </CCol> */}
                                    </CRow>
                                    <CRow>
                                        <CCol md={6}>
                                            <FormControl inputId="phoneNumber" inputClassName="form-control app-form-input" inputRequired feedBackText={t('patient.communication.validation.phoneNumber')} inputLabel={t('patient.communication.phoneNumber')} defaultValue={componentState.phoneNumber} onChangeEvent={event => handleIndividualChange(event.target.value, "phoneNumber")} mask="(999) 999-9999" pattern="[(][0-9]{3}[)] [0-9]{3}-[0-9]{4}$"/>
                                        </CCol>
                                        {organizationViewType !== 'medicalfacility' &&
                                            <CCol md={6}>
                                                <div className="multiselect-form-container">
                                                    <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.practicetype')}</CFormLabel>
                                                    {componentState.isLoaded &&
                                                    <MultiSelect
                                                        autoFocusSearch
                                                        className="app-form-input careTypes-multi-select"
                                                        onChange={onSelectCareTypeChange}
                                                        id="practiceTypeTypesMultiSelect"
                                                        placeholder={t('global.multiselect.placeholder')}
                                                        options={componentState.practiceTypeOptions}
                                                        />
                                                    }
                                                </div>
                                            </CCol>
                                            }
                                    </CRow>
                                    {organizationViewType !== 'managementcompany' && 
                                    <>
                                        <CRow className="mt-3">
                                            <CCol md={6}>
                                                <div className="mb-3 multiselect-form-container">
                                                    <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.taxonomycode')}</CFormLabel>
                                                    <MultiSelect autoFocusSearch key={componentState.organizationName} className="app-form-input taxonomy-multi-select" onChange={onTaxonomyCodeMultiSelectChange} id="inputTaxonomyCodeMultiSelect" selectionType="counter" placeholder={t('global.multiselect.placeholder')} options={componentState.taxonomyCodes} />
                                                </div>
                                            </CCol>
                                            <CCol md={6}>
                                                <FormControl inputClassName="app-form-input" maxLength={9} inputId="inputEIN" inputLabel={t('organizationmanager.labels.ein')} onChangeEvent={event => handleIndividualChange(event.target.value, "ein")} />
                                            </CCol>
                                        </CRow>
                                        <CRow>
                                            <CCol md={6}>
                                                <FormControl inputClassName="app-form-input" maxLength={10} inputId="inputNPI" inputLabel={t('organizationmanager.labels.npi')} onChangeEvent={event => handleIndividualChange(event.target.value, "npi")} />
                                            </CCol>
                                            <CCol md={6}>
                                                <FormControl inputClassName="app-form-input" maxLength={9} inputId="inputDEA" inputLabel={t('organizationmanager.labels.dea')} onChangeEvent={event => handleIndividualChange(event.target.value, "dea")} />
                                            </CCol>
                                        </CRow>
                                        <CRow className="mt-3">
                                            {/* TODO: Add Input Label for CCN */}
                                            <CCol md={6}>
                                                <FormControl inputClassName="app-form-input" maxLength={6} inputId="inputCCN" inputLabel={t('organizationmanager.labels.ccn')} onChangeEvent={event => handleIndividualChange(event.target.value, "ccn")} />
                                            </CCol>
                                            <CCol md={6}>
                                                <FormControl inputClassName="app-form-input" maxLength={128} inputId="inputOID" inputLabel={t('organizationmanager.labels.oid')} onChangeEvent={event => handleIndividualChange(event.target.value, "oid")} />
                                            </CCol>
                                        </CRow>
                                    </>
                                    }
                                </CCol>
                            </CRow>
                            <CRow className="mt-3" md={{ gutterX: 5 }}>
                                <CCol md={6}>
                                    <CRow md={{ gutterY: 3 }}>
                                        {organizationViewType &&
                                        organizationViewType !== 'managementcompany' && 
                                            <CCol md={12} className="pt-2 pb-3" style={{ border: "1px solid gray" }}>
                                                {
                                                    organizationViewType !== 'physicianservices' &&
                                                    organizationViewType !== 'subspecialservices' &&
                                                    <>
                                                        <CFormLabel className="col-sm-6 col-form-label">
                                                            {t('organizationmanager.labels.parentorganizationname')}
                                                        </CFormLabel>
                                                        <CDropdown autoClose="outside" style={{width: "100%"}}>
                                                            <CDropdownToggle color="secondary" variant="outline">{componentState.selectedParentOrgName}</CDropdownToggle>
                                                            <CDropdownMenu style={{width: "100%"}}>
                                                                {
                                                                    componentState.parentOrganizationsTree &&
                                                                    <div style={{width: "100%"}}>
                                                                        <HierarchySelectTreeView
                                                                            data={componentState.parentOrganizationsTree}
                                                                            selected={componentState.selectedParentOrg ? [componentState.selectedParentOrg] : []}
                                                                            setSelected={(arr: string[]) => onParentSelectChange(arr)}
                                                                            type="Radio"
                                                                            hideLabel={true}
                                                                        />
                                                                    </div>
                                                                }
                                                            </CDropdownMenu>
                                                        </CDropdown>
                                                    </>
                                                }
                                                <CFormLabel className="col-sm-6 col-form-label">{organizationViewType === 'medicalfacility' ? t('organizationmanager.labels.contractedwithpracticegroup') : t('organizationmanager.labels.contractedorganizations')}</CFormLabel>
                                                {componentState.organizationsTree && 
                                                    <HierarchySelectTreeView 
                                                        data={componentState.organizationsTree}
                                                        selected={componentState.selectedOrganizations}
                                                        setSelected={(arr: string[]) => handleIndividualChange(arr, "selectedOrganizations")}
                                                        type="Checkbox"
                                                        disabled={componentState.disabledItems}
                                                    />
                                                }
                                            </CCol>
                                        }
                                        { organizationViewType &&  
                                        organizationViewType !== 'medicalfacility' && 
                                        organizationViewType !== 'managementcompany' &&
                                            <CCol md={12} className="pt-3 pb-3" style={{ border: "1px solid gray "}}>
                                                <div className="multiselect-form-container">
                                                    <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.roles')}</CFormLabel>
                                                    {componentState.isLoaded && <MultiSelect autoFocusSearch className="app-form-input roles-multi-select" onChange={onSelectRoleChange} id="rolesMultiSelect" placeholder={t('global.multiselect.placeholder')} options={componentState.roleOptions} />}
                                                </div>
                                                <div className="multiselect-form-container mt-2">
                                                    <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.featuresubscriptions')}</CFormLabel>
                                                    {componentState.isLoaded && <MultiSelect autoFocusSearch className="app-form-input features-multi-select" onChange={onSelectFeatureChange} id="featuresMultiSelect" placeholder={t('global.multiselect.placeholder')} options={componentState.featureSubscriptionOptions} />}
                                                </div>
                                            </CCol>
                                        }
                                        { organizationViewType &&  
                                        organizationViewType !== 'medicalfacility' && organizationViewType !== 'managementcompany' &&
                                            <CCol md={12} className="pt-3 pb-3" style={{ border: "1px solid gray "}}>
                                                <div className="multiselect-form-container">
                                                    <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.encountertemplates')}</CFormLabel>
                                                    {componentState.isLoaded && 
                                                    <MultiSelect 
                                                        autoFocusSearch 
                                                        className="app-form-input encounterTemplates-multi-select" 
                                                        onChange={onSelectEncounterTemplatesChange} 
                                                        id="encounterTemplatesMultiSelect" 
                                                        placeholder={t('global.multiselect.placeholder')} 
                                                        options={componentState.encounterTemplatesOptions} 
                                                        />
                                                    }
                                                </div>
                                            </CCol>
                                        }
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
                                {organizationViewType && 
                                organizationViewType !== 'managementcompany' &&
                                    <CCol md={6}>
                                        <CRow md={{ gutterY: 3 }}>
                                            { organizationViewType &&  
                                            organizationViewType !== 'physicianservices' && 
                                            organizationViewType !== 'subspecialservices' &&
                                                <CCol md={12} className="pt-2" style={{ border: "1px solid gray" }}>
                                                    <CFormLabel className="col-sm-6 col-form-label">
                                                        {t('organizationmanager.labels.dataintegration')}
                                                    </CFormLabel>
                                                    <CRow>
                                                        <CCol md={8}>
                                                            <SelectControl
                                                                inputClassName='app-form-input'
                                                                inputId="datasource"
                                                                options={componentState.dataSources}
                                                                inputLabel={t('organizationmanager.labels.datasource')}
                                                                onChangeEvent={event => handleIndividualChange(event.target.value, "dataSource")}
                                                            />
                                                        </CCol>
                                                        <CCol md={4}>
                                                            <CFormCheck
                                                                label={t('organizationmanager.labels.orgfacenabled')}
                                                                checked={componentState.orgFacEnabled}
                                                                onClick={() => handleIndividualChange(!componentState.orgFacEnabled, "orgFacEnabled")}
                                                            />
                                                            <CFormCheck
                                                                label={t('organizationmanager.labels.threeLeggedEnabled')}
                                                                checked={componentState.threeLeggedEnabled}
                                                                onClick={() => handleIndividualChange(!componentState.threeLeggedEnabled, "threeLeggedEnabled")}
                                                            />
                                                        </CCol>
                                                    </CRow>
                                                    <FormControl
                                                        inputClassName="form-control app-form-input"
                                                        inputId="orguid"
                                                        inputLabel={t('organizationmanager.labels.orguid')}
                                                        onChangeEvent={event => handleIndividualChange(event.target.value, "orgUid")}
                                                        mask="********-****-****-****-************"
                                                        pattern="[0-9a-zA-Z]{8}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{4}-[0-9a-zA-Z]{12}$"
                                                    />
                                                    <FormControl
                                                        inputClassName="app-form-input margin-top-15 margin-bottom-15"
                                                        inputId="facilityid"
                                                        maxLength={9}
                                                        inputLabel={t('organizationmanager.labels.facilityid')}
                                                        onChangeEvent={event =>{
                                                    event.target.value = event.target.value.replace(/[^\d]/g, '');
                                                    handleIndividualChange(event.target.value, "facilityId");
                                                }}
                                                    />

                                                        <FormControl
                                                            inputClassName="app-form-input margin-top-15 margin-bottom-15"
                                                            inputId="dataSourceOrgCode"
                                                            maxLength={255}
                                                            inputLabel={t('organizationmanager.labels.pccOrgCode')}
                                                            defaultValue={componentState.dataSourceOrgCode}
                                                            onChangeEvent={event => {
                                                                handleIndividualChange(event.target.value, "dataSourceOrgCode");
                                                            }}
                                                        />

                                                    <FormControl
                                                        inputClassName="app-form-input margin-top-15 margin-bottom-15"
                                                        inputId="inputVMId"
                                                        maxLength={9}
                                                        inputLabel={t('organizationmanager.labels.vmid')}
                                                        onChangeEvent={event => {
                                                    event.target.value = event.target.value.replace(/[^\d]/g, '');
                                                    handleIndividualChange(event.target.value, "VMId")
                                                }}
                                                    />
                                                    <SelectControl
                                                        disabled
                                                        inputClassName="app-form-input"
                                                        inputId="inputBillingCo"
                                                        options={componentState.billingCompanies}
                                                        inputLabel={t('organizationmanager.labels.billingcompanies')}
                                                        // onChangeEvent={event => handleIndividualChange(event.target.value, "billingCo")}
                                                    />
                                                </CCol>
                                            }

                                            { organizationViewType &&  
                                            organizationViewType !== 'physicianservices' && 
                                            organizationViewType !== 'subspecialservices' && 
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
                                                            <FormControl inputId="faxNumber" inputClassName="form-control app-form-input" inputLabel={t('organizationmanager.labels.faxnumber')} defaultValue={componentState.faxNumber} onChangeEvent={event => handleIndividualChange(event.target.value, "faxNumber")} mask="(999) 999-9999" pattern="[(][0-9]{3}[)] [0-9]{3}-[0-9]{4}$"/>
                                                        </CCol>
                                                    </CRow>
                                            </CCol>
                                            }

                                            { organizationViewType &&  
                                            organizationViewType !== 'physicianservices' && 
                                            organizationViewType !== 'subspecialservices' && 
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
                                            organizationViewType !== 'physicianservices' && 
                                            organizationViewType !== 'subspecialservices' && 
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
                            <br/>
                            <ErrorAlertsContainer errors={componentState.errors} />
                        </CModalBody>
                        <ModalFooter>
                            <>
                                <CButton className="app-cancel-btn me-2" onClick={() => onClose()}>
                                    {t('global.buttons.text.close')}
                                </CButton>
                                <CLoadingButton
                                    ref={submitButton}
                                    className="btn-main ms-2"
                                    type="submit"
                                    disabled={componentState.isSubmitting}
                                    loading={componentState.isSubmitting}
                                >
                                    {t('global.buttons.text.submit')}
                                </CLoadingButton>
                            </>
                        </ModalFooter>
                    </CForm>
                }
            </CModal>
        </>
    )
}

export default NewOrganization;
