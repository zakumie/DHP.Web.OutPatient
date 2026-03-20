import { CButton, CCol, CDatePicker, CForm, CFormFeedback, CFormInput, CFormLabel, CFormSelect, CFormSwitch, CModal, CModalBody, CNav, CNavItem, CNavLink, CRow, CSmartTable, CTabContent, CTabPane, CTooltip } from "@coreui/react-pro"
import { ModalFooter } from "components/modals/ModalFooter"
import { ModalHeader } from "components/modals/ModalHeader"
import { t } from "i18next"
import configData from "../../config.json";
import PersonService from "services/PersonService"
import OrganizationService, { Organization } from "services/OrganizationService";
import { useMultiState } from "hooks/useMultiState";
import { FormEvent, useCallback, useEffect, useState } from "react";
import PatientAcoService, { AcoPatientRequest, AcoStatusEnums, AcoStatusMap, AcoStatusOptions, HighCostColorMap, HighCostEnums, HighCostOptions, PatientValidAcoModel } from "services/PatientAcoService";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import { useGlobalContext } from "hooks/useCustomContexts";
import { KeyValuePair, User } from "services/AdministrationService";
import { SelectOption } from "components/form/SelectControl";
import { HasUserPermission, sortSelectOption } from "helpers/GlobalHelper";
import { Severity } from "components/notifications/GeneralSnackBar";
import moment from "moment";
import { PatientTagModel, TagModel, tagService } from "services/TagService";
import ReferenceService from 'services/ReferenceService';
import { VBC_FILTER } from "constants/globalConstants";
import CIcon from "@coreui/icons-react";
import { cilExclamationCircle } from '@coreui/icons-pro';
import { cilTrash } from "@coreui/icons-pro";
import { DeleteModal } from "components/modals/DeleteModal";
import ConsentHistoryModalButton from "./ConsentManagement/ConsentHistoryModal/ConsentHistoryModalButton";
import StyledTag from "components/tags/StyledTag";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { renderAcoTooltip } from "helpers/PatientTagHelper";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TextField } from "@mui/material";
import editCalendar from "assets/images/icons/editCalendar.svg";

interface PatientTagsModalProps {
    patient: any,
    patientAcos: PatientValidAcoModel[],
    visible: boolean,
    patientTags: PatientTagModel[],
    onClose: () => void;
    getAcoOrg: (id: string) => Promise<void>,
    getPatientTags: (id: string) => Promise<void>,
    orgId?: string;
}
const PatientTagsModal = ({ patient, patientAcos, visible, patientTags, onClose, getAcoOrg, getPatientTags, orgId, }: PatientTagsModalProps) => {
    const user: User = useSelector((state: RootState) => state.auth.user);
    const globalInfo = useGlobalContext()
    const canEditPatientAco = HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT_ACO, globalInfo?.Permissions);
    const dateFormat = user.claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const patientAcoService = new PatientAcoService();
    const organizationService = new OrganizationService();
    const personService = new PersonService();

    const defaultCCM = patient?.ccmConsentStatusRefId !== null
        ? patient?.ccmConsentStatusRefId === configData.CONSENT_STATUSES.VERIFIED
            ? configData.CONSENT_STATUSES.CONSENTED
            : patient?.ccmConsentStatusRefId === configData.CONSENT_STATUSES.NOT_ELIGIBLE
                ? configData.CONSENT_STATUSES.CONSENTED
                : patient?.ccmConsentStatusRefId
        : configData.CONSENT_STATUSES.HAS_NOT_BEEN_ASKED;
    const defaultTabs = [
        {
            id: 1,
            name: 'CCM',
            controls: 'details-tab-pane'
        },
        {
            id: 2,
            name: 'Hospice',
            controls: 'regions-tab-pane'
        },
        {
            id: 3,
            name: 'Tags',
            controls: 'logo-tab-pane'
        },
    ]
    const [vbcTypes, setVcbType] = useState<any[]>([]);
    const [tabs, setTabs] = useState<any[]>([...defaultTabs]);


    const initialState = {
        organizations: [] as Organization[],
        selectedOrganizations: [] as PatientValidAcoModel[],
        ccmConsentStatus: defaultCCM,
        isHospice: patient.isHospice ?? false,
        requestDate: new Date(),
        isLoading: false,
        showConfirmModal: false,
        tags: [] as TagModel[],
        patientTags: patientTags,
        activeTab: tabs[0].id,
        isLoaded: false,
        itemToDelete: '',
        showEndDateModal: false,
        itemToEndDate: {} as PatientValidAcoModel,
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);
    const [originalState, setOriginalState] = useState(initialState);
    const [errmsg, setErrorMsg] = useState<any[]>([]);

    const handleClose = () => {
        onClose();
        handleMultipleChange(initialState)
    }
    function GetAcoOptions(vbcType: number) {
        const optionsArray: SelectOption[] = [{ label: '', value: '' }];
        if (componentState.organizations) {
            componentState.organizations.filter(p => p.typeid === vbcType).forEach((org: Organization) => optionsArray.push({ label: org.name, value: org.id }));
        }
        optionsArray.sort(sortSelectOption())
        return optionsArray;
    }

    useEffect(() => {
        const fetchOrgType = async () => {
            const referenceService = new ReferenceService()
            const orgTypes = await referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.ORGTYPE);
            if (orgTypes) {
                const currentVbcTypes = orgTypes.filter(type => type.text && type.text.startsWith(VBC_FILTER)).map(type => ({
                    id: type.id,
                    name: type.value,
                    controls: 'logo-tab-pane'
                }))
                setVcbType(currentVbcTypes);
                const tabs = [
                    defaultTabs[0],
                    ...currentVbcTypes,
                    ...defaultTabs.slice(1)
                ];
                setTabs(tabs)
            }
        }
        const fetchOrganizations = async () => {
            const organizations = await organizationService.GetAcoByOrganizationId(user.orgid);
            handleMultipleChange({
                isLoaded: true,
                organizations: organizations,
            });
        };
        const fetchDefault = () => {
            const latestAcoByType = Object.values(
                patientAcos.reduce<Record<string, PatientValidAcoModel>>((acc, aco) => {
                    if (!aco.acoType) return acc;

                    const type = aco.acoType;
                    const current = acc[type];

                    if (
                        !current ||
                        (aco.effectiveDate &&
                            current.effectiveDate &&
                            new Date(aco.effectiveDate) > new Date(current.effectiveDate))
                    ) {
                        acc[type] = aco;
                    }

                    return acc;
                }, {})
            );
            setOriginalState((prev: any) => ({
                ...prev,
                selectedOrganizations: latestAcoByType,
                ccmConsentStatus: defaultCCM,
                isHospice: patient.isHospice ?? false,
            }));

            handleMultipleChange({
                selectedOrganizations: latestAcoByType,
                ccmConsentStatus: defaultCCM,
                isHospice: patient.isHospice ?? false,
            });
        }

        const fetchTags = async () => {
            const tags = await tagService.getListTagFullForProvider();
            const { patientTags } = componentState;

            const updatedTags = tags.map((tag) => {
                const patientTag = patientTags.find((p: PatientTagModel) => p.tagId === tag.id);

                return {
                    ...tag,
                    checked: !!patientTag,
                    startDate: patientTag?.startDate ? moment.utc(patientTag.startDate).local().toDate() : undefined,
                    endDate: patientTag?.endDate ? moment.utc(patientTag.endDate).local().toDate() : undefined,
                    comment: patientTag?.comment ?? '',
                };
            });

            handleMultipleChange({ tags: updatedTags });
            setOriginalState((prev: any) => ({ ...prev, tags: updatedTags }));
        };

        if (visible) {
            fetchDefault();
            fetchOrganizations();
            fetchOrgType();
            fetchTags();
        }

    }, [visible, patientAcos]);

    const canSave = useCallback(() => {
        let person = patient;
        if (componentState.isHospice !== originalState.isHospice) {
            person.isHospice = componentState.isHospice;
            return true;
        }
        if (isTagsChanged(componentState.tags, originalState.tags)) {
            return true;
        }
        return componentState.selectedOrganizations.some((val, i) => val.acoId !== originalState.selectedOrganizations[i]?.acoId || val.status !== originalState.selectedOrganizations[i]?.status || val.highCost !== originalState.selectedOrganizations[i]?.highCost);
    }, [componentState.ccmConsentStatus, componentState.isHospice, componentState.tags, componentState.selectedOrganizations, originalState]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        let errorMessage = [];
        for (const item of componentState.selectedOrganizations) {
            const originalItem = originalState.selectedOrganizations.find(o => o.acoType === item.acoType);
            if (originalItem && item.acoId === originalItem?.acoId) continue;
            if (!item.effectiveDate) {
                errorMessage.push({ type: item.acoType, errorMessage: "Effective Start date is required!" });
            } else if (item.effectiveDate < originalItem?.effectiveDate! && originalItem) {
                errorMessage.push({ type: item.acoType, errorMessage: `Effective Start date must be greater than ${moment(originalItem.effectiveDate).format(dateFormat)}!` });
            }
        }
        if (errorMessage.length > 0) {
            setErrorMsg(errorMessage);
            return;
        }

        if (form.checkValidity()) {
            handleIndividualChange(true, "isLoading");

            let updated = false;
            let person = patient;

            if (componentState.ccmConsentStatus !== originalState.ccmConsentStatus) {
                person.ccmConsentStatusRefId = Number(componentState.ccmConsentStatus);
                updated = true;
            }

            if (componentState.isHospice !== originalState.isHospice) {
                person.isHospice = componentState.isHospice;
                updated = true;
            }

            let patientUpdated = false;

            if (updated) {
                patientUpdated = await updatePatient(person);
                setOriginalState((prev: any) => ({
                    ...prev,
                    ccmConsentStatus: componentState.ccmConsentStatus,
                    isHospice: componentState.isHospice,
                }));
            }
            updated = isTagsChanged(componentState.tags, originalState.tags);
            let patientTagUpdated
            if (updated) {
                patientTagUpdated = await setPatientTag();
            }

            const acoUpdated = await updateACO();

            if (componentState)
                if (patientUpdated || acoUpdated || patientTagUpdated) {
                    if (acoUpdated) {
                        await getAcoOrg(patient.id);
                    }
                    if (patientTagUpdated) {
                        await getPatientTags(patient.id)
                        setOriginalState((prev: any) => ({
                            ...prev,
                            tags: componentState.tags
                        }));
                    }
                    // handleClose();
                }

            handleIndividualChange(false, "isLoading");
        }
    }
    const isTagsChanged = (newTags: TagModel[], oldTags: TagModel[]) => {
        if (newTags.length !== oldTags.length) return true;

        return newTags.some(newTag => {
            const oldTag = oldTags.find(old => old.id === newTag.id);
            if (!oldTag) return true;

            return (
                oldTag.checked !== newTag.checked ||
                !moment.utc(oldTag.startDate).local().isSame(newTag.startDate, 'day') ||
                !moment.utc(oldTag.endDate).local().isSame(newTag.endDate, 'day') ||
                oldTag.comment !== newTag.comment
            );
        });
    };

    const handleTagChange = (tagId: string, field: keyof TagModel, value: any) => {
        const updatedTags = componentState.tags.map((tag: TagModel) =>
            tag.id === tagId ? { ...tag, [field]: value } : tag
        );
        handleIndividualChange(updatedTags, "tags");
    };

    const updateACO = async (): Promise<boolean> => {
        if (
            componentState.selectedOrganizations.length === 0 ||
            JSON.stringify(componentState.selectedOrganizations) === JSON.stringify(originalState.selectedOrganizations)
        ) {
            return false;
        }

        let allSucceeded = true;

        for (const item of componentState.selectedOrganizations) {
            const originalItem = originalState.selectedOrganizations.find(o => o.acoType === item.acoType);
            if (originalItem && item.acoId === originalItem.acoId && moment(item.effectiveDate).isSame(originalItem.effectiveDate, 'day')
                && item.status === originalItem.status && item.highCost === originalItem.highCost
            ) {
                continue; // No changes made
            }
            const request: AcoPatientRequest = {
                requestDate: moment(item.effectiveDate).local().format(dateFormat),
                patientId: patient.id,
                physicianGroupId: user.orgid,
                acoId: item.acoId,
                typeId: componentState.organizations.find(x => x.id === item.acoId)!.typeid,
                status: item.status,
                highCost: item.highCost
            };

            const result = await patientAcoService.changeAcoPatient(request);

            if (result.succeeded) {
                globalInfo?.setSeverityType(Severity.Success);
                globalInfo?.setNotificationMessage(t('acopatient.labels.changeacopatientssuccess'));
            } else {
                globalInfo?.setSeverityType(Severity.Error);
                globalInfo?.setNotificationMessage(result.errors?.map(x => x.description).join(', '));
                allSucceeded = false;
            }
        }

        return allSucceeded;
    };


    const updatePatient = async (person: any) => {
        return await personService.savePerson(person).then(() => {
            globalInfo?.setSeverityType(Severity.Success)
            globalInfo?.setNotificationMessage(t('patient.detail.savesuccess'))
            return true;
        });
    };

    const setPatientTag = async () => {
        const setTagModel = {
            patientId: patient.id,
            patientTags: componentState.tags.filter((p: TagModel) => p.checked)
        };
        return await tagService.setPatientTags(setTagModel).then(() => {
            globalInfo?.setSeverityType(Severity.Success)
            globalInfo?.setNotificationMessage(t('patient.detail.savesuccess'))
            return true;
        });
    }

    const scopedColumns = {
        acoName: (item: PatientValidAcoModel) => <td>{item.acoName}</td>,
        status: (item: PatientValidAcoModel) =>
            <td>
                <OverflowToolTip key={item.id} title={renderAcoTooltip(item)} placement="bottom" arrow>
                    <span>
                        <StyledTag
                            text={AcoStatusMap[item.status ?? 0].toUpperCase()}
                            textColor={HighCostColorMap[Number(item.highCost)]}
                            backgroundColor={HighCostColorMap[Number(item.highCost)]}
                        />
                    </span>
                </OverflowToolTip>
            </td>,
        effectiveDate: (item: PatientValidAcoModel) => <td>{item.effectiveDate ? moment(item.effectiveDate).local().format(dateFormat) : '-'}</td>,
        endDate: (item: PatientValidAcoModel) => <td>{item.endDate ? moment(item.endDate).local().format(dateFormat) : '-'}</td>,
        actions: (item: PatientValidAcoModel) => { return acoTagActions(item) }
    }

    const acoTagActions = (item: PatientValidAcoModel) => {
        const canDelete = item.isManual && patientAcos.filter(p => p.acoType === item.acoType)[0]?.id === item.id;
        const canEndPeriod = patientAcos.filter(p => p.acoType === item.acoType)[0]?.id === item.id;
        const renderActionButton = canDelete &&
            (
                <CTooltip
                    content={t('global.buttons.text.delete')}
                    placement="top"
                >
                    <CIcon
                        icon={cilTrash}
                        size="sm"
                        style={{ marginLeft: 5, color: "red", cursor: "pointer", marginRight: 5 }}
                        onClick={() => {
                            handleMultipleChange({ itemToDelete: item.id, showConfirmModal: true });
                        }}
                    />
                </CTooltip>
            )
        const renderEditEndateButton = canEndPeriod &&
            (
                <CTooltip
                    content={t('End Period')}
                    placement="top"
                >
                    <span>
                        <img src={editCalendar} style={{ cursor: "pointer", height: 17, marginTop: -2 }} onClick={() => handleMultipleChange({ showEndDateModal: true, itemToEndDate: { ...item, endDate: item.endDate ?? new Date() } })}  ></img>
                    </span>
                </CTooltip>
            )
        return (
            <td className="py-2" style={{ width: 80 }}>
                <div>
                    {renderActionButton}
                    {renderEditEndateButton}
                </div>
            </td>
        )
    }

    const handleSelectedOrganizationChange = (
        newItem: PatientValidAcoModel,
        acoType: string
    ) => {
        let replaced = false;

        const updatedOrganizations = componentState.selectedOrganizations.map(item => {
            if (item.acoType === acoType) {
                replaced = true;
                return newItem;
            }
            return item;
        });
        if (!replaced) {
            updatedOrganizations.push(newItem);
        }

        handleMultipleChange({ selectedOrganizations: updatedOrganizations });
    };

    const onCloseACOPeriod = async () => {
        if (!componentState.itemToEndDate.id) return;
        const result = await patientAcoService.closeAcoHistory(componentState.itemToEndDate.id!, componentState.itemToEndDate.endDate);
        if (result.succeeded) {
            globalInfo?.setSeverityType(Severity.Success);
            globalInfo?.setNotificationMessage(t('acopatient.labels.endacoperiodsuccess'));
            await getAcoOrg(patient.id);
            handleMultipleChange({ showEndDateModal: false, itemToEndDate: {} as PatientValidAcoModel });
        } else {
            globalInfo?.setSeverityType(Severity.Error);
            globalInfo?.setNotificationMessage(result.errors?.map(x => x.description).join(', '));
        }
        handleIndividualChange(false, "isLoading");
    };
    const hasChanges = (a: PatientValidAcoModel, b?: PatientValidAcoModel) => {
        return a.acoId !== b?.acoId || a.status !== b?.status || a.highCost !== b?.highCost;
    }

    const validateEndDate = () => {
        const { endDate, effectiveDate } = componentState.itemToEndDate;

        if (!endDate) return true;

        const end = moment(endDate).local().toDate();
        const min = moment(effectiveDate).local().toDate();

        if (!end || !min) return false;

        return end >= min;
    };

    const isValidEndDate = validateEndDate();

    return (
        <>
            <CModal size="lg" alignment="center" backdrop="static" visible={visible} onClose={handleClose}>
                <ModalHeader titleCode="Tags" />
                <CForm className="row g-3 needs-validation mx-0" onSubmit={handleSubmit}>
                    <CNav variant="underline" style={{ marginTop: "25px" }}>
                        {tabs.map((tab) => {
                            const dateError = errmsg.find((item: any) => item.type === tab.name);
                            return (
                                <CNavItem className="min-width-10" key={tab.id}>
                                    <CNavLink
                                        active={componentState.activeTab === tab.id}
                                        aria-controls={tab.controls}
                                        aria-selected={componentState.activeTab === tab.id}
                                        onClick={() => handleIndividualChange(tab.id, "activeTab")}
                                    >
                                        {tab.name}
                                        {dateError &&
                                            <CIcon size="sm" icon={cilExclamationCircle} style={{ color: "red", backgroundColor: "#fff", margin: "2px 2px 0", borderRadius: "50%" }} />
                                        }
                                    </CNavLink>
                                </CNavItem>
                            )
                        })}
                    </CNav>
                    <CTabContent style={{ marginTop: "0px" }}>
                        <CTabPane role="tabpanel" visible={componentState.activeTab === 1}>
                            <CModalBody className="form-body">
                                <CRow className="mb-2">
                                    <span style={{ fontWeight: "bold", fontSize: 13 }}>CCM</span>
                                </CRow>
                                <CRow className="mb-2">
                                    <CCol md={1}>
                                        <ConsentHistoryModalButton
                                            onClose={() => { }}
                                            patientId={patient.id}
                                            patientFirstName={patient?.firstname ?? ""}
                                            patientLastName={patient?.lastname ?? ""}
                                            providerId={user.userid}
                                            facilityId={orgId!}
                                        />
                                    </CCol>
                                </CRow>
                            </CModalBody>
                        </CTabPane>
                        {vbcTypes.map((tab) => {
                            const tableColumns = [
                                { key: 'acoName', label: `${tab.name} Name`, filter: false },
                                ...(tab.name === "ACO"
                                    ? [{ key: 'status', label: t('acopatient.tables.statusandhighcost'), filter: false }]
                                    : []),
                                { key: 'effectiveDate', label: t('acopatient.tables.effectivedate'), filter: false },
                                { key: 'endDate', label: t('acopatient.tables.enddate'), filter: false },
                                { key: 'actions', label: t('acopatient.tables.action'), filter: false },
                            ];
                            const currentOrganization = componentState.selectedOrganizations.find((item: PatientValidAcoModel) => item.acoType === tab.name);
                            const originOrganization = originalState.selectedOrganizations.find((item: PatientValidAcoModel) => item.acoType === tab.name);
                            const acoId = componentState.selectedOrganizations.find((item: PatientValidAcoModel) => item.acoType === tab.name)?.acoId;
                            const effectiveDate = currentOrganization && currentOrganization.effectiveDate ? moment(currentOrganization.effectiveDate).local().toDate() : undefined;
                            const originEffectiveDate = originOrganization?.effectiveDate ? moment(originOrganization.effectiveDate).toDate() : undefined;
                            const originEndDate = originOrganization?.endDate ? moment(originOrganization.endDate).toDate() : undefined;
                            const baseDate = originEndDate ?? originEffectiveDate;
                            const minDate = baseDate ? moment(baseDate).add(1, 'day').local().toDate() : undefined;
                            const dateError = errmsg.find((item: any) => item.type === tab.name);
                            const isChanged = currentOrganization?.acoId !== originOrganization?.acoId || (currentOrganization?.acoId === originOrganization?.acoId && (currentOrganization?.status !== originOrganization?.status || currentOrganization?.highCost !== originOrganization?.highCost));
                            const status = componentState.selectedOrganizations.find((item: PatientValidAcoModel) => item.acoType === tab.name)?.status;
                            const highCost = componentState.selectedOrganizations.find((item: PatientValidAcoModel) => item.acoType === tab.name)?.highCost;
                            const isAco = componentState.selectedOrganizations.find((item: PatientValidAcoModel) => item.acoType === tab.name)?.acoType === "ACO";

                            return (<CTabPane role="tabpanel" visible={componentState.activeTab === tab.id && canEditPatientAco} key={tab.id}>
                                <CModalBody className="form-body">
                                    <CRow className="mb-2">
                                        <span style={{ fontWeight: "bold", fontSize: 13 }}>
                                            Current {tab.name}
                                        </span>
                                    </CRow>
                                    <CRow className="mb-2">
                                        <CCol style={{ display: 'flex' }}>
                                            <CFormLabel style={{ width: 120, marginRight: 5, marginTop: 5 }}>{tab.name} Name:</CFormLabel>
                                            <CCol md={componentState.selectedOrganizations || originalState.selectedOrganizations ? 9 : 10}>
                                                <CFormSelect
                                                    key={acoId}
                                                    options={GetAcoOptions(tab.id)}
                                                    style={{ width: "100%", paddingTop: "0px", paddingBottom: "0px", height: 32 }}
                                                    size="sm"
                                                    required={isChanged}
                                                    value={acoId}
                                                    onChange={(e) => {
                                                        const changedObj = { ...currentOrganization, acoId: e.target.value };
                                                        const isAcoChanged = hasChanges(changedObj, originOrganization!);
                                                        const newItem: PatientValidAcoModel = {
                                                            acoId: e.target.value,
                                                            acoType: tab.name,
                                                            effectiveDate: !isAcoChanged ? originEffectiveDate : minDate ?? new Date(),
                                                            status: currentOrganization?.status ?? AcoStatusEnums.ASSIGNED,
                                                            highCost: currentOrganization?.highCost ?? Boolean(HighCostEnums.No)
                                                        };
                                                        handleSelectedOrganizationChange(newItem, tab.name);
                                                    }}
                                                />
                                            </CCol>
                                        </CCol>
                                        {
                                            (componentState.selectedOrganizations || originalState.selectedOrganizations) &&
                                            <CCol style={{ display: 'flex' }}>
                                                <CFormLabel style={{ width: 120, marginRight: 5, marginTop: 5 }}>Effective date:</CFormLabel>
                                                <CCol md={9}>
                                                    <CDatePicker
                                                        key={effectiveDate ? effectiveDate.toString() : new Date().toString()}
                                                        date={effectiveDate}
                                                        locale="en-US"
                                                        disabled={!isChanged}
                                                        minDate={minDate}
                                                        style={{ width: '100%' }}
                                                        inputReadOnly={isChanged}
                                                        onDateChange={(date: Date | null) => {
                                                            handleMultipleChange({
                                                                selectedOrganizations: componentState.selectedOrganizations.map((item: PatientValidAcoModel) => {
                                                                    if (item.acoType === tab.name) {
                                                                        return { ...item, effectiveDate: date! };
                                                                    }
                                                                    return item;
                                                                })
                                                            })
                                                        }}
                                                    />
                                                    {dateError && <CFormFeedback invalid className="message-error">{t(dateError.errorMessage)}</CFormFeedback>}

                                                </CCol>
                                            </CCol>
                                        }
                                    </CRow>
                                    {
                                        isAco && (
                                            <CRow className="mt-3">
                                                <CCol style={{ display: 'flex' }}>
                                                    <CFormLabel style={{ width: 120, marginRight: 5, marginTop: 5 }}>Status:</CFormLabel>
                                                    <CCol md={componentState.selectedOrganizations || originalState.selectedOrganizations ? 9 : 10}>
                                                        <CFormSelect
                                                            key={acoId}
                                                            options={AcoStatusOptions}
                                                            style={{ width: "100%", paddingTop: "0px", paddingBottom: "0px", height: 32 }}
                                                            size="sm"
                                                            required={isChanged}
                                                            value={status}
                                                            onChange={(e) => {
                                                                const changedObj = { ...currentOrganization, status: Number(e.target.value) };
                                                                const isStatusChanged = hasChanges(changedObj, originOrganization!);
                                                                const newItem: PatientValidAcoModel = {
                                                                    acoId: acoId,
                                                                    acoType: tab.name,
                                                                    effectiveDate: !isStatusChanged ? originEffectiveDate : minDate ?? new Date(),
                                                                    status: Number(e.target.value),
                                                                    highCost: currentOrganization?.highCost
                                                                };
                                                                handleSelectedOrganizationChange(newItem, tab.name);
                                                            }}
                                                        />
                                                    </CCol>
                                                </CCol>
                                                <CCol style={{ display: 'flex' }}>
                                                    <CFormLabel style={{ width: 120, marginRight: 5, marginTop: 5 }}>High Cost:</CFormLabel>
                                                    <CCol md={componentState.selectedOrganizations || originalState.selectedOrganizations ? 9 : 10}>
                                                        <CFormSelect
                                                            key={acoId}
                                                            options={HighCostOptions}
                                                            style={{ width: "100%", paddingTop: "0px", paddingBottom: "0px", height: 32 }}
                                                            size="sm"
                                                            required={isChanged}
                                                            value={highCost ? HighCostEnums.Yes : HighCostEnums.No}
                                                            onChange={(e) => {
                                                                const changedObj = { ...currentOrganization, highCost: Number(e.target.value) === HighCostEnums.Yes };
                                                                const isHighScoreChanged = hasChanges(changedObj, originOrganization!);
                                                                const newItem: PatientValidAcoModel = {
                                                                    acoId: acoId,
                                                                    acoType: tab.name,
                                                                    effectiveDate: !isHighScoreChanged ? originEffectiveDate : minDate ?? new Date(),
                                                                    status: currentOrganization?.status,
                                                                    highCost: Number(e.target.value) === HighCostEnums.Yes
                                                                };
                                                                handleSelectedOrganizationChange(newItem, tab.name);
                                                            }}
                                                        />
                                                    </CCol>
                                                </CCol>
                                            </CRow>
                                        )
                                    }
                                    <CRow className="mt-2">
                                        <span style={{ fontWeight: "bold", fontSize: 13 }}>
                                            {tab.name} History
                                        </span>
                                    </CRow>
                                    <CRow >
                                        <div className="sticky-header" style={{ maxHeight: 500 }}>
                                            <CSmartTable
                                                columns={tableColumns}
                                                items={patientAcos.filter((item: PatientValidAcoModel) => item.acoType === tab.name)}
                                                itemsPerPageLabel={t('global.grids.footer.itemsperpage')}
                                                itemsPerPageSelect
                                                itemsPerPage={10}
                                                pagination
                                                itemsPerPageOptions={[10, 20, 25, 50, 75, 100]}
                                                scopedColumns={scopedColumns}
                                                noItemsLabel={t('global.grids.noitemslabel')}
                                                columnSorter={true}
                                                tableProps={{
                                                    hover: true,
                                                    striped: true,
                                                    responsive: true,
                                                }}
                                                paginationProps={{
                                                    align: 'end',
                                                    pages: 10,
                                                    onActivePageChange: () => { }
                                                }}
                                                tableHeadProps={{ className: `default-grid-header` }}
                                            />
                                        </div>
                                    </CRow>
                                </CModalBody>
                                <DeleteModal
                                    visible={componentState.showConfirmModal}
                                    handleVisible={(bool: boolean) => handleIndividualChange(bool, "showConfirmModal")}
                                    deleteFunction={patientAcoService.deleteAcoHistory}
                                    notificationMessage={t('acopatient.notifications.deleteSuccess')}
                                    itemToDelete={componentState.itemToDelete}
                                    callback={() => getAcoOrg(patient.id)}
                                    deleteText={t('acopatient.notifications.deleteConfirm')}
                                    deleteTitle={t('acopatient.notifications.deleteTitle')}
                                />
                            </CTabPane>)
                        })}
                        <CTabPane role="tabpanel" visible={componentState.activeTab === 2}>
                            <CModalBody className="form-body">
                                <CRow className="mb-2">
                                    <CCol md={1}>
                                        <CFormLabel style={{ maxWidth: 200, minWidth: 100, marginTop: 5 }}>Hospice:</CFormLabel>
                                    </CCol>
                                    <CCol md={1}>
                                        <CFormSwitch
                                            id={`hospice_formSwitchCheckChecked`}
                                            checked={componentState.isHospice}
                                            style={{ marginTop: 8 }}
                                            onChange={(e) => handleIndividualChange(e.target.checked, "isHospice")}
                                        />
                                    </CCol>
                                </CRow>
                            </CModalBody>
                        </CTabPane>
                        <CTabPane role="tabpanel" visible={componentState.activeTab === 3}>
                            <CModalBody className="form-body">
                                <CRow className="mb-2">
                                    <div style={
                                        componentState.tags.length >= 14
                                            ? { maxHeight: "60vh", overflowY: "auto", overflowX: "hidden" }
                                            : {}}>
                                        {componentState.tags.map((tag: TagModel) => (
                                            <CRow className="mb-2" key={tag.id}>
                                                <CCol key={tag.id} md={1} style={{ width: 80 }} >
                                                    <CFormLabel style={{ width: 80, marginTop: 5, overflowWrap: "break-word", whiteSpace: "normal", display: "block" }}>{tag.tagName}:</CFormLabel>
                                                </CCol>
                                                <CCol md={1} style={{ width: 40 }}>
                                                    <CFormSwitch
                                                        id={`${tag.id}_formSwitchCheckChecked`}
                                                        checked={tag.checked}
                                                        style={{ marginTop: 8 }}
                                                        onChange={(e) => handleTagChange(tag.id, "checked", e.target.checked)}
                                                    />
                                                </CCol>
                                                {tag.checked &&
                                                    <>
                                                        <CCol md={1} style={{ width: 65 }}>
                                                            <CFormLabel style={{ width: 120, marginRight: 5, marginTop: 5 }}>Start Date:</CFormLabel>
                                                        </CCol>
                                                        <CCol md={2} style={{ width: 150 }}>
                                                            <CDatePicker
                                                                date={tag.startDate}
                                                                key={`startDate_${tag.id}`}
                                                                maxDate={tag.endDate ?? undefined}
                                                                inputReadOnly
                                                                placement="auto"
                                                                onDateChange={(value) => handleTagChange(tag.id, "startDate", value ? moment(value).startOf("day").toDate() : undefined)}
                                                            />
                                                        </CCol>
                                                        <CCol md={1} style={{ width: 60 }}>
                                                            <CFormLabel style={{ width: 120, marginRight: 5, marginTop: 5 }}>End Date:</CFormLabel>
                                                        </CCol>
                                                        <CCol md={2} style={{ width: 150 }}>
                                                            <CDatePicker
                                                                date={tag.endDate}
                                                                locale="en-US"
                                                                key={`endDate_${tag.id}`}
                                                                inputReadOnly
                                                                placement="auto"
                                                                minDate={tag.startDate ?? undefined}
                                                                onDateChange={(value) => handleTagChange(tag.id, "endDate", value ? moment(value).endOf("day").subtract(1, "second").toDate() : undefined)}
                                                            />
                                                        </CCol>
                                                        <CCol md={1} style={{ width: 65 }}>
                                                            <CFormLabel style={{ width: 120, marginRight: 5, marginTop: 5 }}>Comment:</CFormLabel>
                                                        </CCol>
                                                        <CCol>
                                                            <CFormInput
                                                                type="text"
                                                                value={tag.comment}
                                                                key={`comment_${tag.id}`}
                                                                maxLength={200}
                                                                onChange={(e) => handleTagChange(tag.id, "comment", e.target.value)}
                                                            />
                                                        </CCol>
                                                    </>
                                                }

                                            </CRow>
                                        ))}
                                    </div>
                                </CRow>
                            </CModalBody>
                        </CTabPane>
                    </CTabContent>
                    <ModalFooter>
                        <>
                            <CButton className="app-cancel-btn me-2" onClick={handleClose}>
                                {t('global.buttons.text.close')}
                            </CButton>
                            <PrimaryLoadingButton
                                className="ms-2"
                                type="submit"
                                disabled={componentState.isLoading || !canSave()}
                                loading={componentState.isLoading}
                            >
                                {t('global.buttons.text.update')}
                            </PrimaryLoadingButton>
                        </>
                    </ModalFooter>
                </CForm>
            </CModal>
            {componentState.showEndDateModal &&
                <CModal visible={componentState.showEndDateModal} onClose={() => handleMultipleChange({ showEndDateModal: false })} backdrop="static" alignment="center">
                    <ModalHeader titleCode="End Period Confirmation" />
                    <CModalBody>
                        <CRow className="mb-2">
                            <CCol>
                                <CFormLabel htmlFor="inputDOB" className="col-sm-4 col-form-label input-title-color">{t('Select End Date')}</CFormLabel>
                                <div className='custom-date-picker'>
                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                        <DatePicker
                                            value={componentState.itemToEndDate.endDate ? moment.utc(componentState.itemToEndDate.endDate).local().toDate() : new Date()}
                                            minDate={moment.utc(componentState.itemToEndDate.effectiveDate).local().toDate()}
                                            onChange={newValue => handleIndividualChange({ ...componentState.itemToEndDate, endDate: newValue }, "itemToEndDate")}
                                            renderInput={(params) => <TextField {...params} />}
                                        />
                                    </LocalizationProvider>
                                </div>
                            </CCol>
                        </CRow>
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <CButton type="button" className="app-cancel-btn me-2" onClick={() => handleMultipleChange({ showEndDateModal: false })}>
                                {t('global.buttons.text.close')}
                            </CButton>
                            <PrimaryLoadingButton
                                className="ms-2"
                                type="button"
                                disabled={componentState.isLoading || !isValidEndDate}
                                onClick={onCloseACOPeriod}
                            >
                                {t('global.buttons.text.ok')}
                            </PrimaryLoadingButton>
                        </>
                    </ModalFooter>
                </CModal>
            }
        </>

    );
}



export default PatientTagsModal;