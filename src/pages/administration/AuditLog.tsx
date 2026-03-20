import { Fragment, useCallback, useEffect } from "react";
import AuditLogService, { AuditLog, AuditLogFilterModel } from "services/AuditLogService";
import { CRow, CCol, CCardBody, CCard, CFormSelect, CDatePicker, CSmartPagination, CFormFeedback } from "@coreui/react-pro";
import { SelectOption } from "components/form/SelectControl";
import { useSelector } from "react-redux";
import { KeyValuePair, User } from "../../services/AdministrationService";
import { RootState } from "reducers";
import { getFirstDayOfMonth, sortSelectOption } from "../../helpers/GlobalHelper";
import moment from "moment";
import configData from 'config.json'
import { useMultiState } from "hooks/useMultiState";
import { t } from "i18next";
import Grid from "../../components/grid/Grid";


const AuditLogPage = () => {
    const dateFormat = configData.DEFAULT_DATE_FORMAT;
    const timeFormat = configData.DEFAULT_TIME_FORMAT;
    const user: User = useSelector((state: RootState) => state.auth.user);
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState({
        auditLogs: [] as AuditLog[],
        pageIndex: 1 as number,
        totalPages: 0 as number,
        totalItems: 0 as number,
        pageSize: 20,
        isLoading: false,
        fromDate: getFirstDayOfMonth(),
        toDate: new Date(),
        orgId: sessionStorage.getItem("sorgid") ?? "",
        userEmail: '',
        patient: ''
    })
    const tableColumns = [
        { key: 'userName', label: t('auditLog.table.userName'), _style: { width: "10%" }, filter: false },
        { key: 'userEmail', label: t('auditLog.table.userEmail'), _style: { width: "10%" }, filter: true },
        { key: 'facility', label: t('auditLog.table.facility'), _style: { width: "10%" }, filter: false },
        { key: 'patient', label: t('auditLog.table.patient'), _style: { width: "10%" }, filter: true },
        { key: 'datetime', label: t('auditLog.table.datetime'), _style: { width: "10%" }, filter: false },
        { key: 'screen', label: t('auditLog.table.screen'), _style: { width: "10%" }, filter: false },
        { key: 'ipAddress', label: t('auditLog.table.ipAddress'), _style: { width: "10%" }, filter: false },
    ];
    function GetOptions() {
        const optionsArray: SelectOption[] = [{ label: "All", value: "00000000-0000-0000-0000-000000000000" }];
        if (user && user.organizationpairs) {
            user.organizationpairs.forEach((org: KeyValuePair) => optionsArray.push({ label: org.value, value: org.key }));
        }
        optionsArray.sort(sortSelectOption())
        return optionsArray;
    }

    const fetchData = async () => {
        handleIndividualChange(true, 'isLoading');
        const auditLogService = new AuditLogService();
        const fromDate = componentState.fromDate != null ? moment.utc(componentState.fromDate).local().toISOString() : null
        const toDate = componentState.toDate != null ? moment.utc(componentState.toDate).local().toISOString() : null
        if (fromDate != null && toDate != null) {
            const filter: AuditLogFilterModel = {
                facility: componentState.orgId,
                fromDate: fromDate!,
                toDate: toDate!,
                pageIndex: componentState.pageIndex,
                pageSize: componentState.pageSize,
                userEmail: componentState.userEmail,
                patient: componentState.patient,
                facilityIds: user.organizationpairs.map(x => x.key),
            };
            await auditLogService.GetAuditLogPaging(filter)
                .then(res => {
                    handleMultipleChange({
                        totalItems: res.totalCount,
                        totalPages: res.totalPages,
                        auditLogs: res.items
                    });
                })
        }
        handleIndividualChange(false, "isLoading")
    }
    const handlePageIndexChange = async (index: number) => {
        handleIndividualChange(index, "pageIndex")
    }
    const handlePageSizeChange = async (pageSize: number) => {
        handleMultipleChange({
            pageIndex: 1,
            pageSize: pageSize
        });
    }
    useEffect(() => {
        fetchData();
    }, [componentState.orgId, componentState.fromDate, componentState.toDate, componentState.pageIndex, componentState.pageSize, componentState.userEmail, componentState.patient]);

    const scopedColumns = {
        userName: (item: AuditLog) => <td>{item.userName}</td>,
        userEmail: (item: AuditLog) => <td>{item.userEmail}</td>,
        facility: (item: AuditLog) => <td>{item.facilityName}</td>,
        patient: (item: AuditLog) => <td>{item.patientName}</td>,
        datetime: (item: AuditLog) => <td>{item.datetime ? moment.utc(item.datetime).local().format(dateFormat + " " + timeFormat) : '-'}</td>,
        screen: (item: AuditLog) => <td>{item.screen}</td>,
        ipAddress: (item: AuditLog) => <td>{item.ipAddress}</td>,
    }

    const onColumnFilterChange = useCallback((value) => {
        if (Object.hasOwn(value, 'userEmail')) {
            handleIndividualChange(value.userEmail, "userEmail");
        }
        if (Object.hasOwn(value, 'patient'))
            handleIndividualChange(value.patient, "patient");
    }, []);

    return (

        <Fragment>
            <CCard className="min-vh-100-calc tab-container-height">
                <CCardBody>
                    <CRow className="mb-2 mt20">
                        <CCol style={{ width: "20%", flex: "0 0 auto" }}>
                            <div style={{ display: "flex", alignItems: "baseline" }}>
                                <p style={{ marginRight: "10px" }}>Facility</p>
                                <CFormSelect
                                    onChange={event => handleIndividualChange(event.target.value, "orgId")}
                                    value={componentState.orgId}
                                    options={GetOptions()}
                                />
                            </div>
                        </CCol>

                        <CCol style={{ width: '12%', flex: "0 0 auto" }}>
                            <CDatePicker
                                placeholder="From"
                                date={componentState.fromDate}
                                locale="en-US"
                                maxDate={componentState.toDate}
                                onDateChange={(value) => { handleIndividualChange(value!, 'fromDate') }}
                            />
                            {componentState.fromDate === null && <CFormFeedback invalid className="message-error">{t('auditLog.validation.fromDate')}</CFormFeedback>}
                        </CCol>
                        <CCol style={{ width: '12%', flex: "0 0 auto" }}>
                            <CDatePicker
                                placeholder="To"
                                date={componentState.toDate}
                                locale="en-US"
                                minDate={componentState.fromDate}
                                onDateChange={(value) => handleIndividualChange(value!, 'toDate')}
                            />
                            {componentState.toDate === null && <CFormFeedback invalid className="message-error">{t('auditLog.validation.toDate')}</CFormFeedback>}
                        </CCol>
                    </CRow>
                    <Grid
                        sortingColumn={t('auditLog.table.auditlog')}
                        sortingDirection="asc"
                        loading={componentState.isLoading}
                        columns={tableColumns}
                        scopedColumns={scopedColumns}
                        items={componentState.auditLogs}
                        pagination={true}
                        itemsPerPage={componentState.pageSize}
                        onItemsPerPageChange={handlePageSizeChange}
                        onColumnFilterChange={onColumnFilterChange}
                        inputClassName="table-auditlogs sticky-header"
                    />
                    <div className='sticky-header default-grid'>
                        {componentState.auditLogs && componentState.totalPages > 1 ? <CSmartPagination
                            align='center'
                            activePage={componentState.pageIndex}
                            pages={componentState.totalPages}
                            onActivePageChange={handlePageIndexChange}
                        /> : null}
                    </div>
                </CCardBody>
            </CCard>
        </Fragment>
    )
}

export default AuditLogPage;