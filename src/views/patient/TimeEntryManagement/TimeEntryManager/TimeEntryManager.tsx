import { useService } from "contexts/ServicesContext";
import { FC, memo, SyntheticEvent, useCallback, useEffect, useMemo, useState } from "react";
import TimeEntryService, { TimeEntryHistoryRequest, TimeEntryModel, TimeEntryServiceInterface } from "services/TimeEntryService";
import moment from "moment";
import TimeEntryEditorModal from "../TimeEntryEditorModal";
import { CRow, CCol, CTableDataCell, CButton, CTooltip } from "@coreui/react-pro";
import ActionButton from "components/buttons/ActionButton";
import { t } from "i18next";
import 'react-datepicker/dist/react-datepicker.css';
import DatePicker from "react-datepicker";
import { DashboardButton } from "views/widgets/WidgetStyledComponents";
import calendar from "assets/images/dashboards/calendar.png";
import { createDateRange, formatFullName, formatTime } from "helpers/GlobalHelper";
import { useAlerts } from "hooks/useAlert";
import Grid from "components/grid/Grid";
import CIcon from "@coreui/icons-react";
import { cilPen, cilTrash } from "@coreui/icons";
import { DeleteModal } from "components/modals/DeleteModal";
import configData from 'config.json';

type TimeEntryManagerProps = {
    entryId?: string;
    patientId: string;
    providerId: string;
    organizationId: string;
}

const TimeEntryManager : FC<TimeEntryManagerProps> = (props: TimeEntryManagerProps) => {
    const alerts = useAlerts();
    const service = useService(TimeEntryService) as TimeEntryServiceInterface;
    const [showEdit, setShowEdit] = useState(false);
    const [timeEntries, setTimeEntries] = useState<TimeEntryModel[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const load = async () => {
        const req : TimeEntryHistoryRequest = {
            patientId: props.patientId,
            from: startDate,
            to: endDate,
        };
        const data = await service.getEntries(req);
        if(data.success) {
            setActiveEntry(undefined);
            setTimeEntries(data.value);
        } else {
            // process errors
        }
    }

    const totalTime = useMemo(() => timeEntries.reduce((acc, c, ci, arr) => acc + c.timeSpent, 0), [timeEntries]);

    const handleShowEdit = useCallback(() => {
        setShowEdit(true);
    }, []);

    const [startDate, setStartDate] = useState(moment().startOf('month').toDate());
    const endDate = useMemo(() => moment(startDate).endOf('month').toDate(), [startDate]);
    const dateRangeText = useMemo(() => createDateRange(startDate, endDate), [startDate, endDate]);

    useEffect(() => {
        load();
    }, [endDate]);

    const dateSelector = () => {
        return (
            <span style={{ float: 'right', display: "inline-flex", paddingRight: "12px" }}>
                <div style={{ zIndex:"5", border: "1px solid #D9D9D9", borderRadius: "5px", marginRight: "2.5px" }} className="d-flex flex-row">
                <DatePicker 
                    showIcon
                    icon={
                        <div style={{ margin: "auto", borderRadius: "1px solid #D9D9D9" }}>
                            <img 
                                src={calendar}
                                alt={t("ccmdashboard.daterangealt")}
                                />
                        </div>
                    }
                    selected={startDate} 
                    onChange={(date) => {
                        if(date) {
                            setStartDate(moment(date).startOf('month').toDate());
                        }
                    }} 
                    excludeScrollbar={false}
                    selectsMultiple={undefined}
                    onSelect={() => {}}
                    showMonthYearPicker={true}
                    showWeekPicker={false}
                    value={dateRangeText}
                    wrapperClassName="rvu-calendar"
                    disabled={false}
                />
                </div>
                <DashboardButton
                    onClick={() => {
                        const dt = moment().startOf('month').toDate();
                        setStartDate(dt);
                    }}
                    className="selectable"
                    >{t("ccmdashboard.currentmonthbutton")}</DashboardButton>
            </span>
        );
    }

    const columns = [
        { 
            key: '_dateOccured', 
            label: t('patient.detail.timeentries.dateaddedcolumn'),
            filter: false, 
        },
        { 
            key: '_activityName', 
            label: t('patient.detail.timeentries.activitytypecolumn'),
            filter: false, 
        },
        { 
            key: '_userName', 
            label: t('patient.detail.timeentries.contributorcolumn'),
            filter: false, 
            _style: { width: '80px' },
        },
        { 
            key: '_timeSpent', 
            label: t('patient.detail.timeentries.timespentcolumn'),
            filter: false, 
            _style: { width: '80px' },
        },
        {
            key: 'actions', 
            label: t('global.grids.header.actions'),
            filter: false,
            sorter: false,
            _style: { width: '80px' },
        }
    ];

    const [activeEntry, setActiveEntry] = useState<TimeEntryModel|undefined>(undefined);
    const entryName = useMemo(() => {
        const s = `${moment(activeEntry?.dateOccured).format("L")} -- ${activeEntry?.activityName}`;
        return {
            entityName: s,
            interpolation: { escapeValue: false },
        }
    }, [activeEntry]);

    const handleBeginDelete = (item: TimeEntryModel) => {
        setActiveEntry(item);
        setShowDeleteModal(true);
    }

    const handleBeginEdit = (item: TimeEntryModel) => {
        setActiveEntry(item);
        setShowEdit(true);
    }
    
    const ActionsCell = (item: TimeEntryModel) => (
        <CTableDataCell>
            <CButton
                color="primary"
                variant="ghost"
                size="sm"
                onClick={(e) => { 
                    e.stopPropagation(); 
                    handleBeginEdit(item);
                }} 
            >
            <CTooltip content={t('patient.detail.timeentries.edittooltip')}>
                <CIcon icon={cilPen} />
            </CTooltip>
            </CButton>

            <CButton
                color="danger"
                variant="ghost"
                size="sm"
                onClick={(e) => { 
                    e.stopPropagation(); 
                    handleBeginDelete(item);
                }} 
            >
            <CTooltip content={t('patient.detail.timeentries.deletetooltip')}>
                <CIcon icon={cilTrash} />
            </CTooltip>
            </CButton>
        </CTableDataCell>
    );

    const scopedColumns = {
        _dateOccured: (item: TimeEntryModel) => (<td>{new Date(item.dateOccured).toLocaleDateString()}</td>),
        _userName: (item: TimeEntryModel) => (<td>{formatFullName(item.contributorFirstName, item.contributorLastName)}</td>),
        _timeSpent: (item: TimeEntryModel) => (<td>{item.timeSpent} mins</td>),
        _activityName: (item: TimeEntryModel) => (<td>{item.activityRefId === configData.ACTIVITY_TYPE.FREE_TEXT ? item.comment : item.activityName}</td>),
        actions: ActionsCell,
    }

    const handleEditClose = async () => {
        setShowEdit(false);
        setActiveEntry(undefined);
        await load();
    }

    // const canSave = true;

    return (
        <>
        <CRow>
            <CCol md={6} className="p-0">
                <div className="d-flex align-items-right gap-3">
                {dateSelector()}
                </div>
            </CCol>
            <CCol md={6}>
                <div className="d-flex align-items-right justify-content-end gap-3">
                    <ActionButton 
                        onClick={handleShowEdit}
                        inputClassName="app-edit-btn fs-6"
                        text={t('patient.detail.timeentries.addtimespentbutton')}
                        isOutline
                    />
                </div>
            </CCol>
        </CRow>
        <CRow>
            <CCol md={12}>
                <Grid 
                    columns={columns}
                    scopedColumns={scopedColumns}
                    sortingColumn={'dateOccured'}
                    sortingDirection={'desc'}
                    loading={isLoading}
                    items={timeEntries}
                    responsive
                    striped={false}
                    pagination={true}
                    tableClassName="white-bg"
                    bodyClassName="white-bg"
                    inputClassName="table-ccm sticky-header"
                />
            </CCol>
        </CRow>
        {showDeleteModal &&
        <div onClick={(e: SyntheticEvent) => e.stopPropagation()}>
        <DeleteModal
            visible={showDeleteModal}
            handleVisible={(b: boolean) => (setShowDeleteModal(b))}
            deleteFunction={async (e: string) => {
                if(activeEntry == null) {
                    return Promise.resolve({
                        succeeded: false,
                        errors: [],
                    });
                }

                setIsLoading(true);

                const deleteResult = await service.deleteEntry(activeEntry.id!)
                if(deleteResult.success) {
                    alerts.showSuccess(t('patient.detail.timeentries.deleteconfirmation'));
                } else {
                    alerts.showError(t('patient.detail.timeentries.deleteerror'));
                }

                setActiveEntry(undefined);
                setShowDeleteModal(false);
                await load();
                setIsLoading(false);
                
                return {
                    succeeded: true,
                    errors: [],
                };
            }}
            notificationMessage={t('global.notification.deleted', entryName)}
            itemToDelete={activeEntry}
            callback={async () => {}}
            deleteText={t('global.modals.deleteText', entryName)}
            deleteTitle={t('global.modals.deleteTitle', entryName)}
            />
        </div>
        }
        {showEdit &&
        <TimeEntryEditorModal 
            patientId={props.patientId}
            providerId={props.providerId} 
            organizationId={props.organizationId}
            onClose={handleEditClose}
            item={activeEntry}
        />
        }
        </>
    );
}

export default memo(TimeEntryManager);