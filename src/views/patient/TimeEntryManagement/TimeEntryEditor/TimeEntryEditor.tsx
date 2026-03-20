import { CRow, CCol } from "@coreui/react-pro";
import { TextField, } from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import SelectControl, { SelectOption } from "components/form/SelectControl";
import { t } from "i18next";
import moment from "moment";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from "react";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimeEntryModel } from "services/TimeEntryService";
import FormControl from "components/form/FormControl";
import { useService } from "contexts/ServicesContext";
import ReferenceService, { Reference } from "services/ReferenceService";
import configData from 'config.json';
import { useSelector } from "react-redux";
import { userSelector } from "selectors/rootSelectors";

export type TimeEntryEditorRef = {
    validate: () => boolean;
    getValue: () => Pick<TimeEntryModel, 'userId'|'dateOccured'|'activityRefId'|'comment'|'timeSpent'>;
}

type TimeEntryEditorModalProps = {
    patientId: string;
    providerId: string;
    organizationId: string;
    item?: TimeEntryModel;
    onClose: () => void;
    onValidation: (v: boolean) => void;
}

const TimeEntryEditorModal = forwardRef<TimeEntryEditorRef, TimeEntryEditorModalProps>((props, ref) => {

    const user = useSelector(userSelector);

    useImperativeHandle(ref, () => ({
        validate: () => {
            // TODO: Implement validation
            // !isNaN(timeSpent)
            // 0 < timeSpent <= MAX_TIME
            // if activityId == FREE_TEXT: comment is not empty
            // user is selected
            // activity is selected
            // date is not in future and reasonable

            return true;
        },
        getValue: () => ({
            activityRefId: selectedActivityId,
            comment: textActivity ?? '',
            dateOccured: date,
            userId: user.userid,
            timeSpent: parseInt(timeSpent),
        }),
    }));

    const referenceService = useService(ReferenceService);    
    const [activityOptions, setActivityOptions] = useState<SelectOption[]>([]);
    const [date, setDate] = useState(new Date(moment(props.item?.dateOccured).format()));
    const [selectedActivityId, setSelectedActivityId] = useState<number>(props.item?.activityRefId ?? 0);
    const [timeSpent, setTimeSpent] = useState((props.item?.timeSpent ?? 0).toString());
    const [textActivity, setTextActivity] = useState<string|undefined>(props.item?.comment);
    const [isLoading, setIsLoading] = useState(false);

    const timeSpentValue = useMemo(() => parseInt(timeSpent), [timeSpent]);
    const canSave = useMemo(() => {
        const r = !isNaN(timeSpentValue)
        // || timeSpentValue > MAX_TIME
        && (selectedActivityId != null && (selectedActivityId !== configData.ACTIVITY_TYPE.FREE_TEXT || textActivity));
        return !!r;
    }, [activityOptions, timeSpentValue, selectedActivityId, textActivity]);

    useEffect(() => {
        props.onValidation(canSave);
    }, [canSave]);

    async function loadoptions() {
        setIsLoading(true);
        const r = await referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.ACTIVITY_TYPE);
        const activityOptions = r.map((x: Reference) => ({
            label: x.value,
            value: x.id.toString(),
            selected: x.id === selectedActivityId
        } as SelectOption));
        setActivityOptions(activityOptions);
        setIsLoading(false);
    }

    useEffect(() => {
        loadoptions();
    }, []);

        return (
        <>
            <CRow>
                <CCol md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DatePicker
                            onChange={(value: any, keyboardInputValue?: string) => {
                                const dt = new Date(moment(value).format());
                                setDate(dt);
                            }}
                            value={date}
                            renderInput={(params) => (<TextField 
                                className="blue-date-picker border-blue" 
                                required {...params}
                                />)}
                            label={t('patient.detail.timeentries.dateaddedlabel')}
                            disableFuture={true}
                        />
                    </LocalizationProvider>
                </CCol>
                <CCol md={6}>
                    <span>Contributor</span>
                    <input disabled className="p-2 macro-text-area" value={`${user.firstname} ${user.lastname}`}/>
                </CCol>
            </CRow>

            <CRow className="mt-1">
                <CCol md={6}>
                    <SelectControl
                        inputId="inputActivity"
                        inputRequired={true}
                        inputClassName="patient-detail-form-input"
                        inputLabel={t('patient.detail.timeentries.actitivytype')}
                        options={activityOptions}
                        disabled={false}
                        onChangeEvent={event => {
                            setSelectedActivityId(Number(event.target.value));
                        }}
                        defaultValue={selectedActivityId}
                    />
                </CCol>
                <CCol md={3}>
                    <FormControl 
                        maxLength={4} 
                        disabled={false} 
                        type="number"
                        inputClassName="form-control patient-detail-form-input" 
                        inputId="timeSpentValue" 
                        inputRequired={true} 
                        feedBackText={t('patient.detail.timeentries.timespentvalidation')} 
                        inputLabel={t('patient.detail.timeentries.timespentvalue')} 
                        defaultValue={timeSpent.toString()} 
                        onChangeEvent={(e) => setTimeSpent(e.target.value)} 
                    />
                </CCol>
            </CRow>

            {selectedActivityId === configData.ACTIVITY_TYPE.FREE_TEXT &&
            <CRow>
                <CCol>
                    <textarea
                        className="macro-text-area p-2"
                        placeholder={t('patient.detail.timeentries.freetextactitivytype')}
                        onChange={e => setTextActivity(e.target.value)}
                        value={textActivity}
                    />
                </CCol>
            </CRow>
            }
        </>
    );
});

export default TimeEntryEditorModal;