import { Fragment, useEffect } from "react";
import CDCLogService, { CDCLogFilterModel } from "services/CDCLogService";
import { CRow, CCol, CCardBody, CCard, CFormSelect, CDatePicker, CSmartPagination, CFormFeedback, CMultiSelect, CFormInput } from "@coreui/react-pro";
import moment from "moment";
import { useMultiState } from "hooks/useMultiState";
import { t } from "i18next";
import Grid from "../../components/grid/Grid";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { SelectOption } from "components/form/SelectControl";
import { getFirstDayOfMonth, getLocalTimeInISOFormat } from "helpers/GlobalHelper";

const CDCLogPage = () => {
    const dateFormat = "YYYY-MM-DD";
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState({
        cdcLogs: [] as any[],
        pageIndex: 1 as number,
        totalPages: 0 as number,
        totalItems: 0 as number,
        pageSize: 20,
        isLoading: false,
        loaded: false,
        fromDate: getFirstDayOfMonth(),
        toDate: new Date(),
        tableName: '',
        tables: [''] as string[],
        columns: [] as string[],
        columnOptions: [] as Option[],
        tableColumns: [] as any[],
        scopedColumns: [] as any[],
        operation: '',
        userName: '',
    })
    const defaultColumns = ['Actions', 'Created By', 'Updated By', 'Date']

    function GetOptions() {
        const optionsArray: SelectOption[] = [{ label: "All", value: "0" }, { label: "Delete", value: "1" }
            , { label: "Insert", value: "2" }, { label: "Update", value: "3" }];
        return optionsArray;
    }

    useEffect(() => {
        const getTables = async () => {
            const cdcLogService = new CDCLogService();
            await cdcLogService.getCDCTable()
                .then(res => {
                    handleMultipleChange({
                        tableName: res[0],
                        tables: res
                    })
                });
        }
        getTables();
    }, []);

    useEffect(() => {
        const getColumns = async () => {
            if (componentState.tableName) {
                handleIndividualChange(false, "loaded");
                const cdcLogService = new CDCLogService();
                await cdcLogService.getCDCColumnsByTable(componentState.tableName)
                    .then(res => {
                        const options: Option[] = [];
                        const tableColumn: any[] = [];
                        res.forEach((column) => {
                            options.push({ value: column, text: column, disabled: false, selected: defaultColumns.includes(column) });
                        })
                        options.filter(x => x.selected === true).forEach((column) => {
                            tableColumn.push({ key: column.value, label: t(column.text), _style: { width: "5%" }, filter: false, sorter: false });
                        })
                        handleMultipleChange({
                            columnOptions: options,
                            tableColumns: tableColumn,
                            loaded: true
                        })
                    });
            }
        }
        getColumns();
    }, [componentState.tableName]);


    const fetchData = async () => {
        handleIndividualChange(true, 'isLoading');
        const cdcLogService = new CDCLogService();
        const localTime = getLocalTimeInISOFormat();
        const fromDate = componentState.fromDate != null ? moment.utc(componentState.fromDate).local().format(dateFormat) : null
        const toDate = componentState.toDate != null ? moment.utc(componentState.toDate).local().format(dateFormat) : null
        if (fromDate != null && toDate != null) {
            const filter: CDCLogFilterModel = {
                tableName: componentState.tableName,
                fromDate: fromDate!,
                toDate: toDate!,
                pageIndex: componentState.pageIndex ?? 1,
                pageSize: componentState.pageSize,
                localTime: localTime,
                operation: componentState.operation,
                userName: componentState.userName,
            };
            await cdcLogService.GetCDCLogPaging(filter)
                .then(res => {
                    handleMultipleChange({
                        totalItems: res.totalCount,
                        totalPages: res.totalPages,
                        cdcLogs: res.items,
                        pageIndex: res.pageIndex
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
        if (componentState.tableName)
            fetchData();
    }, [componentState.tableName, componentState.fromDate, componentState.toDate, componentState.pageIndex, componentState.pageSize, componentState.operation, componentState.userName]);

    useEffect(() => {
        if (componentState.columns.length > 0) {
            //sort columns in default columns first
            const sortedItems = componentState.columns.sort((a, b) => {
                const priorityA = defaultColumns.indexOf(a);
                const priorityB = defaultColumns.indexOf(b);
                if (priorityA === -1) return 1;
                if (priorityB === -1) return -1;
                return priorityA - priorityB;
            });
            const tableColumn: any[] = [];
            sortedItems.forEach((column) => {
                tableColumn.push({ key: column, label: t(column), _style: { width: "5%" }, filter: false, sorter: false })
            })
            handleIndividualChange(tableColumn, "tableColumns")
        }
    }, [componentState.columns]);

    const onSelectChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "columns")
    };

    return (

        <Fragment>
            <CCard className="min-vh-100-calc tab-container-height">
                <CCardBody>
                    <CRow className="mb-2 mt20">
                        <CCol style={{ width: "15%", flex: "0 0 auto" }}>
                            <div style={{ display: "flex", alignItems: "baseline" }}>
                                <p style={{ marginRight: "10px" }}>Tables</p>
                                <CFormSelect
                                    onChange={event => handleIndividualChange(event.target.value, "tableName")}
                                    value={componentState.tableName}
                                    options={componentState.tables}
                                />
                            </div>
                        </CCol>
                        <CCol style={{ width: "25%", flex: "0 0 auto" }}>
                            <div style={{ display: "flex", alignItems: "baseline" }}>
                                <p style={{ marginRight: "10px" }}>Columns</p>
                                {componentState.loaded && <CMultiSelect className="app-form-input"
                                    onChange={onSelectChange}
                                    id="rolesMultiSelect"
                                    selectionType="counter"
                                    optionsMaxHeight={377}
                                    options={componentState.columnOptions} />}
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
                            {componentState.fromDate === null && <CFormFeedback invalid className="message-error">{t('cdcLog.validation.fromDate')}</CFormFeedback>}
                        </CCol>
                        <CCol style={{ width: '12%', flex: "0 0 auto" }}>
                            <CDatePicker
                                placeholder="To"
                                date={componentState.toDate}
                                locale="en-US"
                                minDate={componentState.fromDate}
                                onDateChange={(value) => handleIndividualChange(value!, 'toDate')}
                            />
                            {componentState.toDate === null && <CFormFeedback invalid className="message-error">{t('cdcLog.validation.toDate')}</CFormFeedback>}
                        </CCol>
                        <CCol style={{ width: "15%", flex: "0 0 auto" }}>
                            <div style={{ display: "flex", alignItems: "baseline" }}>
                                <p style={{ marginRight: "10px" }}>Actions</p>
                                <CFormSelect
                                    onChange={event => handleIndividualChange(event.target.value, "operation")}
                                    value={componentState.operation}
                                    options={GetOptions()}
                                />
                            </div>
                        </CCol>
                        <CCol style={{ width: "15%", flex: "0 0 auto" }}>
                            <div style={{ display: "flex", alignItems: "baseline" }}>
                                <p style={{ marginRight: "10px" }}>User</p>
                                <CFormInput
                                    onChange={event => handleIndividualChange(event.target.value, "userName")}
                                    value={componentState.userName}
                                    type="text"
                                />
                            </div>
                        </CCol>
                    </CRow>
                    <Grid
                        sortingColumn={t('cdcLog.table.cdclog')}
                        sortingDirection="asc"
                        loading={componentState.isLoading}
                        columns={componentState.tableColumns}
                        items={componentState.cdcLogs}
                        pagination={true}
                        itemsPerPage={componentState.pageSize}
                        onItemsPerPageChange={handlePageSizeChange}
                        inputClassName="table-cdc-logs sticky-header"
                    />
                    <div className='default-grid'>
                        {componentState.cdcLogs && componentState.totalPages > 1 ? <CSmartPagination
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

export default CDCLogPage;