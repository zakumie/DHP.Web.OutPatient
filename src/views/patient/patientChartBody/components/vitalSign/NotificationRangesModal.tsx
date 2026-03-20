import { CModal, CRow, CCol, CModalBody, CListGroup, CButton, CForm, CFormInput, CFormSelect, CLoadingButton, CFormCheck } from "@coreui/react-pro"
import { cilTrash } from "@coreui/icons-pro";
import SelectControl, { SelectOption } from "../../../../../components/form/SelectControl"
import PatientVitalsService, { VitalRange, VitalRangeTemplate, VitalRangeTemplateRequest } from "../../../../../services/PatientVitalsService"
import { ChangeEvent, ChangeEventHandler, FormEvent, useContext, useEffect, useRef } from "react"
import CIcon from "@coreui/icons-react";
import configData from '../../../../../config.json'
import { useMultiState } from "../../../../../hooks/useMultiState"
import { StratificationBullet, getStratificationColorFromSeverity } from "../../../../../helpers/PatientListHelper"
import { t } from "i18next"
import FormControl from "../../../../../components/form/FormControl";
import { GetReferencesSelectOptionsByTypeName } from "../../../../../helpers/GlobalHelper";
import { NotificationRangePatientSummary } from "./NotificationRangePatientSummary";
import { GlobalContext } from "../../../../../contexts/GlobalContext";
import { Severity } from "../../../../../components/notifications/GeneralSnackBar";
import { NotificationRangesManagerProps } from "./NotificationRangesManager";
import ErrorAlertsContainer from "../../../../../components/containers/ErrorAlertsContainer";
import { IdentityError } from "../../../../../helpers/ErrorsHelper";
import { ModalHeader } from "components/modals/ModalHeader";

interface NotificationRangesModalProps extends NotificationRangesManagerProps {
    visible: boolean,
    onClose: () => void
}
export const NotificationRangesModal = ({ visible, vitalRange, patientId, setVitalRanges, onClose }: NotificationRangesModalProps) => {
    const initialState = {
        rangeTypeOptions: [] as SelectOption[],
        rangeTemplateOptions: [] as SelectOption[],
        vitalLabelOptions: [] as SelectOption[],
        selectedRangeType: '',
        selectedTemplateValue: '',
        selectedRange: [] as VitalRange[],
        activeRangeTemplates: [] as VitalRangeTemplate[],
        currentEditedTemplate: null as VitalRangeTemplateRequest | null,
        isLoaded: false,
        isNewTemplate: false,
        isValidated: false,
        errors: [] as IdentityError[],
        isEditing: false,
        isSaving: false,
        isSavingAndApplying: false
    }
    const globalInfo = useContext(GlobalContext)
    const submitButton = useRef(null);
    const saveAndApplyButton = useRef(null);
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)
    const patientVitalsService = new PatientVitalsService();
    const chartTableHeaderClass = "pt-2 pb-2 pad-left-20 chart-table-header";
    const customTemplateDefaultName = "Custom";
    const AllowEdit = false; // TODO Edit support
    const severityOptions: SelectOption[] = [{ label: 'Urgent', value: '1' }, { label: 'Critical', value: '2' }, { label: 'No notification', value: '0' }]

    useEffect(() => {
        const getData = async () => {
            if (!componentState.isLoaded && visible) {
                const vitalLabelOptions = await GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.VITALRANGELABEL);
                const rangeRefTypes: SelectOption[] = [];
                const rangeNames = new Set();
                if (vitalRange?.length > 0) {
                    for (const range of vitalRange.filter(p => p.refType !== null).sort((a, b) => a.refType!.localeCompare(b.refType!))) {
                        const refType = range.refType;
                        if (!rangeNames.has(refType)) {
                            rangeNames.add(refType);
                            if (rangeRefTypes.length === 0) {
                                populateVitalRangeTemplates(range.typeRefId, range.templateId ?? '');
                            }
                            rangeRefTypes.push({ label: refType!, value: range.typeRefId.toString() });
                        }
                    }
                }
                handleMultipleChange({
                    isLoaded: true,
                    rangeTypeOptions: rangeRefTypes,
                    vitalLabelOptions: vitalLabelOptions,
                    errors: []
                });
            }
        }

        getData();

    }, [visible, vitalRange])

    const getRangeByTemplateId = (vitalRanges: VitalRange[], rangeTemplate: string | null) => {
        return [...vitalRanges].filter(p => (p.templateId ?? '') === (rangeTemplate ?? '')).sort((a, b) => { return (a.lowValue - b.lowValue) });
    }

    const populateVitalRangeTemplates = async (typeId: number, selectedTemplateValue: string) => {
        const rangeTemplates = await patientVitalsService.GetPatientVitalRangeTemplatesByTypeId(typeId, patientId!)
        const currentTemplatedUser = t('patient.notificationranges.currentlyapplied');
        const rangeTemplateOptions: SelectOption[] = [];
        let selectedRange: VitalRange[] = [];
        let selectedTemplate: VitalRangeTemplate | null = null;
        if (rangeTemplates.length > 0) {
            for (const rangeTemplate of rangeTemplates.sort((a, b) => a.name!.localeCompare(b.name!))) {
                rangeTemplateOptions.push({ label: `${rangeTemplate.name}  ${(rangeTemplate.id ?? '') === selectedTemplateValue ? currentTemplatedUser : ''}`, value: rangeTemplate.id ?? '' })
                if ((rangeTemplate.id ?? '') === selectedTemplateValue) {
                    selectedRange = getRangeByTemplateId(rangeTemplate.vitalRanges, rangeTemplate.id);
                    selectedTemplate = { ...rangeTemplate };
                    selectedTemplate.vitalRanges = selectedTemplate.vitalRanges.sort((a, b) => { return (a.lowValue - b.lowValue) });
                }
            }
        }
        handleMultipleChange({
            rangeTemplateOptions: rangeTemplateOptions,
            selectedRange: selectedRange,
            selectedTemplateValue: selectedTemplate?.id ?? '',
            selectedRangeType: typeId.toString(),
            currentEditedTemplate: selectedTemplate === null ? null : { ...selectedTemplate!, createNewTemplate: false, patientId: patientId!, useTemplate: false, applyTemplate: false },
            activeRangeTemplates: [...rangeTemplates],
            errors: []
        });
    }

    const createHeaderCol = (size: number, children: React.ReactNode) => (
        <CCol className={chartTableHeaderClass} xs={size}>
            {children}
        </CCol>
    );

    const createRowCol = (index: number, property: string, row: any, size: number, type: 'Text' | 'Number' = 'Text', required: boolean = false) => (

        <CCol className={`pt-2 pb-2 pad-left-20 ${index % 2 ? "table-background-dark" : "table-background-light"}`}
            xs={size}
        >
            {
                (componentState.isEditing)
                    ? <CFormInput
                        value={row[property]}
                        required={required}
                        id={`input-${index}`}
                        type={(type === 'Text') ? 'text' : 'number'}
                        invalid={!((required) ? ((type === 'Text') ? row[property].length > 0 : row[property] >= 0) : true)}
                        onChange={(event: ChangeEvent<HTMLInputElement>) => handleChange(event, property, index)} />
                    : <>{row[property]}</>
            }
        </CCol>
    );

    const createNotificationSeverityCol = (index: number, row: VitalRange, size: number) => {
        return (
            <CCol className={`pt-2 pb-2 pad-left-20 ${index % 2 ? "table-background-dark" : "table-background-light"}`}
                xs={size}
            >
                {
                    (componentState.isEditing)
                        ? <CFormSelect id={`select-notification-severity-${index}`}
                            options={severityOptions}
                            onChange={(event: ChangeEvent<HTMLSelectElement>) => handleChange(event, "notificationSeverity", index)}
                            value={(row.notificationSeverity ?? 0).toString()} />
                        : (row.notificationSeverity !== null && row.notificationAssessment)
                            ? <StratificationBullet style={{ backgroundColor: getStratificationColorFromSeverity(row.notificationSeverity!) }}></StratificationBullet>
                            : null

                }
            </CCol>)
    };

    const createVitalLabelCol = (index: number, row: VitalRange, size: number) => {
        return (
            <CCol className={`pt-2 pb-2 pad-left-20 ${index % 2 ? "table-background-dark" : "table-background-light"}`}
                xs={size}
            >
                {
                    (componentState.isEditing)
                        ? <CFormSelect id={`select-label-${index}`}
                            options={componentState.vitalLabelOptions}
                            onChange={(event: ChangeEvent<HTMLSelectElement>) => handleChange(event, "vitalLabelRefId", index)}
                            value={(row.vitalLabelRefId).toString()} />
                        : <>{row.vitalLabel}</>

                }
            </CCol>)
    };

    const onVitalTypeChange: ChangeEventHandler<HTMLSelectElement> = (event: ChangeEvent<HTMLSelectElement>) => {
        const currentRange = vitalRange.filter(p => p.typeRefId.toString() === event.target.value);
        let selectTemplateId = '';
        if (currentRange.length > 0) {
            selectTemplateId = currentRange[0].templateId ?? '';
        }
        populateVitalRangeTemplates(parseInt(event.target.value), selectTemplateId);
    }

    const onTemplateChange: ChangeEventHandler<HTMLSelectElement> = (event: ChangeEvent<HTMLSelectElement>) => {
        const activeRanges = componentState.activeRangeTemplates.slice();
        const selectedTemplate = activeRanges.filter(p => (p.id ?? '') === event.target.value)[0];
        selectedTemplate.vitalRanges = [...selectedTemplate.vitalRanges].sort((a, b) => { return (a.lowValue - b.lowValue) });
        handleMultipleChange({
            selectedRange: getRangeByTemplateId(selectedTemplate.vitalRanges!, event.target.value),
            selectedTemplateValue: selectedTemplate.id ?? '',
            currentEditedTemplate: { ...selectedTemplate!, createNewTemplate: false, patientId: patientId!, useTemplate: false, applyTemplate: false },
            errors: []
        });
    }
    const cancelEdit = async () => {
        const rangeTemplates = await patientVitalsService.GetPatientVitalRangeTemplatesByTypeId(parseInt(componentState.selectedRangeType), patientId!);
        const originalTemplate = rangeTemplates.filter(p => (p.id ?? '') === componentState.selectedTemplateValue)[0];
        originalTemplate.vitalRanges = originalTemplate.vitalRanges.sort((a, b) => { return (a.lowValue - b.lowValue) });
        handleMultipleChange({
            isEditing: false,
            currentEditedTemplate: { ...originalTemplate!, createNewTemplate: false, patientId: patientId!, useTemplate: false, applyTemplate: false },
            activeRangeTemplates: rangeTemplates,
            selectedRange: originalTemplate.vitalRanges,
            isNewTemplate: false,
            errors: []
        });
    }
    const removeRange = (index: number) => {
        if (componentState.currentEditedTemplate && componentState.currentEditedTemplate.vitalRanges.length > 0) {
            const currentTemplate = { ...componentState.currentEditedTemplate };
            const currentRange = currentTemplate.vitalRanges.sort((a, b) => { return (a.lowValue - b.lowValue) });
            const highValue = currentRange[index].highValue;
            if (index > 0) {
                currentRange[index - 1].highValue = highValue;
            }
            if (index < currentRange.length - 1) {
                currentRange[index + 1].lowValue = highValue;
            }
            currentRange.splice(index, 1);
            currentTemplate.vitalRanges = currentRange;
            handleIndividualChange(currentTemplate, 'currentEditedTemplate')
        }
    }

    const addRange = (index: number) => {
        if (componentState.currentEditedTemplate && componentState.currentEditedTemplate.vitalRanges.length > 0) {
            const currentTemplate = { ...componentState.currentEditedTemplate };
            const currentRange = currentTemplate.vitalRanges.sort((a, b) => { return (a.lowValue - b.lowValue) });
            const prevHighValue = currentRange[index].highValue;
            currentRange[index].highValue = currentRange[index].highValue - Math.round((currentRange[index].highValue - currentRange[index].lowValue) / 2);
            const newRange = { ...currentRange[index] }
            newRange.id = null;
            newRange.notificationAssessment = '';
            newRange.lowValue = currentRange[index].highValue;
            newRange.highValue = prevHighValue;
            currentRange.splice(index + 1, 0, newRange);
            currentTemplate.vitalRanges = currentRange;
            handleIndividualChange(currentTemplate, 'currentEditedTemplate')
        }
    }

    const newOrCustomTemplate = (isCustom: boolean = false) => {
        const editTemplate = { ...componentState.currentEditedTemplate! };
        editTemplate.name = isCustom ? customTemplateDefaultName : "";
        editTemplate.createNewTemplate = false;
        editTemplate.isCustom = isCustom;
        handleMultipleChange({
            isEditing: true,
            isNewTemplate: true,
            currentEditedTemplate: editTemplate
        })
    }

    const handleChange = (event: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLSelectElement>, property: string, index: number) => {
        const editTemplate = { ...componentState.currentEditedTemplate! };
        if (["lowValue", "highValue"].includes(property)) {
            let newValue = Math.min(Math.max(parseInt(event.target.value), 0), 999);
            // @ts-ignore
            editTemplate.vitalRanges[index][property] = newValue;
            if (property === 'lowValue') {
                if (index > 0) {
                    // @ts-ignore
                    editTemplate.vitalRanges[index - 1].highValue = newValue;
                }
            }
            if (property === 'highValue') {
                if (index < editTemplate.vitalRanges.length - 1) {
                    // @ts-ignore
                    editTemplate.vitalRanges[index + 1].lowValue = newValue;
                }
            }
        }
        else {
            // @ts-ignore
            editTemplate.vitalRanges[index][property] = event.target.value;
        }
        handleIndividualChange(editTemplate, 'currentEditedTemplate');
    }

    const templateNameChange = (event: FormEvent<HTMLInputElement>) => {
        const editTemplate = { ...componentState.currentEditedTemplate! };
        // @ts-ignore
        editTemplate.name = event.target.value;
        handleIndividualChange(editTemplate, 'currentEditedTemplate');
    }

    const applyTemplate = async () => {
        const result = await patientVitalsService.ApplyVitalRangeTemplate({
            patientId: patientId!,
            typeRefId: parseInt(componentState.selectedRangeType),
            templateId: (componentState.selectedTemplateValue === '') ? null : componentState.selectedTemplateValue
        })
        if (result.succeeded) {
            globalInfo?.setSeverityType(Severity.Success)
            globalInfo?.setNotificationMessage(t('patient.notificationranges.appliedwithsuccess'))
            const patientVitalService = new PatientVitalsService();
            vitalRange = await patientVitalService.GetPatientVitalRangesByPatientId(patientId!);
            setVitalRanges(vitalRange);
            populateVitalRangeTemplates(parseInt(componentState.selectedRangeType), componentState.selectedTemplateValue);
            handleIndividualChange([], "errors")
        }
        else {
            if (result.errors) {
                handleIndividualChange(result.errors, "errors")
            }
        }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()

        if (form.checkValidity() && componentState.currentEditedTemplate && (event.nativeEvent.submitter === submitButton.current || event.nativeEvent.submitter === saveAndApplyButton.current)) {
            handleIndividualChange(true, event.nativeEvent.submitter === submitButton.current ? "isSaving" : "isSavingAndApplying");
            const newTemplate = componentState.currentEditedTemplate;
            newTemplate.fromTemplateId = componentState.selectedTemplateValue === '' ? null : componentState.selectedTemplateValue;
            newTemplate.patientId = patientId!;
            newTemplate.applyTemplate = event.nativeEvent.submitter === saveAndApplyButton.current;
            const result = await patientVitalsService.CreatePatientVitalRangeTemplate(newTemplate);
            if (result.succeeded) {
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('patient.notificationranges.savedwithsuccess'))
                const patientVitalService = new PatientVitalsService();
                vitalRange = await patientVitalService.GetPatientVitalRangesByPatientId(patientId!);
                setVitalRanges(vitalRange);
                populateVitalRangeTemplates(newTemplate.typeRefId, newTemplate.applyTemplate ? result.entityid! : componentState.selectedTemplateValue);
                handleMultipleChange({
                    isEditing: false,
                    errors: [],
                    isNewTemplate: false
                });
            }
            else {
                if (result.errors) {
                    handleIndividualChange(result.errors, "errors")
                }
            }

        }
        handleMultipleChange({
            isSavingAndApplying: false,
            isSaving: false
        })
    }
    const handleSaveAsNewTemplateChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const editTemplate = { ...componentState.currentEditedTemplate! };
        editTemplate.name = (editTemplate.isCustom ? (event.target.checked ? "" : customTemplateDefaultName) : editTemplate.name);
        editTemplate.createNewTemplate = event.target.checked;
        handleIndividualChange(editTemplate, 'currentEditedTemplate');
    }

    return (
        <CModal size="xl" alignment="center" visible={visible} onClose={onClose}>
            <ModalHeader titleCode="patient.notificationranges.title"/>

            <CModalBody>
                <NotificationRangePatientSummary vitalRanges={vitalRange} />
                <CRow className="mt-2">
                    <CCol xs={4}>
                        <SelectControl inputClassName="app-form-input"
                            inputId="vitalType"
                            options={componentState.rangeTypeOptions}
                            inputLabel={t('patient.notificationranges.vitaltype')}
                            disabled={componentState.isEditing}
                            defaultValue={componentState.selectedRangeType}
                            populateDefaultSelectText={false}
                            onChangeEvent={onVitalTypeChange} />
                    </CCol>
                    <CCol xs={4}>
                        <SelectControl inputClassName="app-form-input"
                            inputId="vitalTemplate"
                            options={componentState.rangeTemplateOptions}
                            inputLabel={t('patient.notificationranges.rangedefinition')}
                            disabled={componentState.isEditing}
                            defaultValue={componentState.selectedTemplateValue}
                            populateDefaultSelectText={false}
                            onChangeEvent={onTemplateChange} />
                    </CCol>
                    <CCol xs={4} style={{ display: 'inline-flex' }}>
                        {
                            (componentState.isEditing) ?
                                null
                                : <>
                                    {
                                        (AllowEdit)
                                            ? <button onClick={() => handleIndividualChange(true, 'isEditing')}
                                                className={`btn btn-outline-primary btn-sm square app-edit-btn`}
                                                disabled={(componentState.selectedTemplateValue === '')}
                                                style={{ height: '32px', marginTop: '5px', marginRight: '5px', opacity: (componentState.selectedTemplateValue === '') ? 0.5 : 1 }} >
                                                {t('patient.notificationranges.edit')}
                                            </button>
                                            : null
                                    }
                                    <button onClick={() => applyTemplate()} style={{ height: '32px', marginTop: '5px', marginLeft: '5px' }} className={`btn btn-primary btn-sm square`}>
                                        {t('patient.notificationranges.apply')}
                                    </button>
                                    <button onClick={() => newOrCustomTemplate(true)} style={{ height: '32px', marginTop: '5px', marginLeft: '5px' }} className={`btn btn-outline-primary btn-sm square app-edit-btn`}>
                                        {t('patient.notificationranges.customize')}
                                    </button>
                                    <button onClick={() => newOrCustomTemplate()} style={{ height: '32px', marginTop: '5px', marginLeft: '5px' }} className={`btn btn-outline-primary btn-sm square app-edit-btn`} >
                                        {t('patient.notificationranges.newtemplate')}
                                    </button>
                                </>
                        }
                    </CCol>
                </CRow>
                <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
                    <CForm
                        noValidate
                        validated={componentState.isValidated}
                        onSubmit={handleSubmit}
                    >
                        {
                            (componentState.isEditing) ?
                                <CRow>
                                    {
                                        <CCol xs={4}>
                                            <FormControl
                                                inputClassName='app-form-input mt-2 mb-2 mx-2'
                                                inputId="input-template-name"
                                                inputLabel={t('patient.notificationranges.templatename')}
                                                feedBackText={' '}
                                                inputRequired
                                                defaultValue={componentState.currentEditedTemplate?.name}
                                                disabled={(componentState.selectedTemplateValue === '' && !componentState.isNewTemplate) || (componentState.currentEditedTemplate?.isCustom && (componentState.currentEditedTemplate?.createNewTemplate === false))}
                                                maxLength={256}
                                                autoFocus={true}
                                                inputAutoFocus={true}
                                                onChangeEvent={templateNameChange}
                                                keyphrase="input-allergy-allergen"
                                            />
                                        </CCol>
                                    }

                                    <CCol className="mt-2 mb-2 mx-2" style={{ display: 'inline-flex' }}>
                                        {
                                            componentState.currentEditedTemplate?.isCustom === false
                                                ? <CLoadingButton
                                                    ref={submitButton}
                                                    style={{ height: '32px', marginTop: '5px', marginRight: '5px' }}
                                                    className="btn btn-outline-primary btn-sm square app-edit-btn"
                                                    type="submit"
                                                    disabled={componentState.isSaving}
                                                    loading={componentState.isSaving}
                                                >
                                                    {t('patient.notificationranges.save')}
                                                </CLoadingButton>
                                                : null
                                        }
                                        <CLoadingButton
                                            ref={saveAndApplyButton}
                                            style={{ height: '32px', marginTop: '5px', marginRight: '5px' }}
                                            className="btn btn-outline-primary btn-sm square app-edit-btn"
                                            type="submit"
                                            disabled={componentState.isSavingAndApplying}
                                            loading={componentState.isSavingAndApplying}
                                        >
                                            {t('patient.notificationranges.saveandapply')}
                                        </CLoadingButton>
                                        <CButton
                                            color="secondary"
                                            style={{ height: '32px', marginTop: '5px', marginRight: '5px' }}
                                            onClick={cancelEdit}
                                        >
                                            {t("global.buttons.text.close")}
                                        </CButton>
                                        {
                                            componentState.isEditing && componentState.currentEditedTemplate?.isCustom
                                                ? <span style={{ paddingTop: '10px' }}>
                                                    <CFormCheck onChange={handleSaveAsNewTemplateChange}
                                                        checked={componentState.currentEditedTemplate.createNewTemplate}
                                                        label={'Save as new template as well'} />
                                                </span>
                                                : null
                                        }
                                    </CCol>
                                </CRow>
                                : null
                        }
                        <CRow>
                            {createHeaderCol(2, t('patient.notificationranges.lowvalue'))}
                            {createHeaderCol(2, t('patient.notificationranges.highvalue'))}
                            {createHeaderCol(3, t('patient.notificationranges.vitallabel'))}
                            {createHeaderCol(2, t('patient.notificationranges.notificationseverity'))}
                            {createHeaderCol(componentState.isEditing ? 2 : 3, t('patient.notificationranges.notificationassessment'))}
                            {
                                (componentState.isEditing)
                                    ? <CCol className="pt-2 pb-2 pad-right-20 chart-table-header" style={{ textAlign: 'center' }} xs={1}>
                                        {t('patient.notificationranges.addremove')}
                                    </CCol>
                                    : null
                            }
                        </CRow>
                        <section className="scroll-wrapper" style={{maxHeight: "530px"}}>
                            {
                                (componentState.isEditing ? componentState.currentEditedTemplate?.vitalRanges : componentState.selectedRange)?.map((row, index) => (
                                    <CRow key={`edit-row-${index}`}>
                                        {createRowCol(index, 'lowValue', row, 2, 'Number', true)}
                                        {createRowCol(index, 'highValue', row, 2, 'Number', true)}
                                        {createVitalLabelCol(index, row, 3)}
                                        {createNotificationSeverityCol(index, row, 2)}
                                        {createRowCol(index, 'notificationAssessment', row, componentState.isEditing ? 2 : 3)}
                                        {(componentState.isEditing)
                                            ?
                                            <CCol style={{ textAlign: 'center' }} className={`pt-2 pb-2 pad-right-20 ${index % 2 ? "table-background-dark" : "table-background-light"}`}
                                                xs={1}>

                                                <CButton
                                                    className="btn-add"
                                                    size="sm" type="button"
                                                    onClick={() => addRange(index)}
                                                >+</CButton>
                                                <CIcon
                                                    icon={cilTrash}
                                                    size="sm"
                                                    style={{ marginLeft: "5px", color: "red", opacity: (componentState.currentEditedTemplate?.vitalRanges.length === 1) ? 0.5 : 1 }}
                                                    onClick={() => (componentState.currentEditedTemplate?.vitalRanges.length === 1) ? undefined : removeRange(index)}
                                                />
                                            </CCol>
                                            : null}
                                    </CRow>
                                ))
                            }
                        </section>
                        <CRow>
                            <CCol className="mt-2 mx-2">
                                <ErrorAlertsContainer errors={componentState.errors} />
                            </CCol>
                        </CRow>
                    </CForm>

                </CListGroup>
            </CModalBody>
        </CModal>
    )
}