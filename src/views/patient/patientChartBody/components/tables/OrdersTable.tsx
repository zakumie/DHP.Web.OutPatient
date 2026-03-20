import React, { useState, useEffect, useCallback, useMemo, memo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { t } from "i18next";
import moment from "moment";
import { CListGroup, CRow, CCol, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle } from "@coreui/react-pro";
import { Grid, styled } from "@mui/material";

import OrderService , { Order } from "services/OrderService";
import ReferenceService from "services/ReferenceService";

import { BaseTableProps } from "./Tables.type";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { TableTitle } from "./TableTitle";

import { useSortingByColumn } from "modules/table-sorting/useSortingByColumn"; 
import { sortByDate } from "modules/table-sorting/sorting"; 
import SortingIndicator from "modules/table-sorting/SortingIndicator";
import { HasUserPermission } from "helpers/GlobalHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import { useErrorAlert, useSuccessAlert } from 'hooks/useAlert';
import { RootState } from "reducers";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import configData from 'config.json';
import { DATE_FORMAT_PATIENT_CHART } from "constants/globalConstants";


const ColumnWrapper = styled((props: any) => (
    <Grid {...props} style={{ width: props.width, color: props.color, fontWeight: 'bold', flex: '0 0 auto', backgroundColor: 'white', marginLeft: "10px" }}>
        {props.children}
    </Grid>
))(() => ({}));

export const OrderTable = memo(({patientId}: BaseTableProps) => {
    const dispatch = useDispatch();
    const globalContext = useGlobalContext();
    const providerId = useSelector((state: RootState) => state.auth.user.userid);
    const onSaveOrderSucces = useSuccessAlert(t('progressnote.texts.ordersavesuccess'));
    const onSaveOrderFail = useErrorAlert(t('progressnote.texts.ordersavefail'));

    const [orders, setOrders] = useState<Order[]>([]);
    const [orderTypes, setOrderTypes] = useState<Record<number, string>>({});
    const [showModal, setShowModal] = useState(false);
    const {sort, onSort} = useSortingByColumn({key: 'dateOfOrder', order: 'desc'});
    const hasCreatePermission = HasUserPermission(configData.PERMISSIONS.CREATE_ORDER, globalContext?.Permissions)

    useEffect(() => {
        const fetchReferenceData = async () => {
       

            const referenceService = new ReferenceService();
            const typeData = await referenceService.GetReferencesByTypeName("CONSULT_ORDER_TYPE");

            const orderTypesData: Record<number, string> = {};
            if (typeData && typeData.length) {
                typeData.forEach((type) => {
                    orderTypesData[type.id] = type.value;
                });
            }

            setOrderTypes(orderTypesData);

        }
        fetchReferenceData();
    }, [])

    const getOrderData = useCallback(async () => {
        if (!patientId)
            return;

        const orderService = new OrderService();          
        const orderData = await orderService.GetOrdersByPatientId(patientId);
        if (orderData && orderData.length) {
            orderData.sort((a, b) => a.orderTypeRefId < b.orderTypeRefId ? 1 : -1)
                     .sort((a, b) => a.dateOfOrder < b.dateOfOrder ? 1 : -1);
        }
        setOrders(orderData);

        
    },[patientId])
    
    useEffect(() => {        
        getOrderData();
    }, [patientId, getOrderData]);

    const handleShowModal = () => setShowModal(true);
    const handleCloseModal = () => setShowModal(false);
    const saveOrderData = async (
        orderType: number, 
        consultationOrder: string, 
        consultationOrganization: string,
        taxonomyRefId: number,
        comments: string
    ) => {
        const service = new OrderService();
        const result = await service.CreateOrder({
            patientId: patientId,
            dateOfOrder: (new Date()).toISOString(),
            orderingProviderId: providerId,
            orderTypeRefId: orderType,
            consultationOrganizationId: consultationOrganization,
            reasonForConsultation: consultationOrder,
            comments: comments,
            taxonomyRefId: taxonomyRefId,
            statusRefId: 2959
        });
        await getOrderData();
        result ? onSaveOrderSucces() : onSaveOrderFail();
    }

    const sortedOrders = useMemo(() => {
        switch (sort.key) {
            case 'reasonForConsultation':
                return sortByDate<Order>(orders, 'reasonForConsultation', sort.order);
            case 'consultationOrganization':
                return sortByDate<Order>(orders, 'consultationOrganization', sort.order);
            case 'dateOfOrder':
            default:
                return sortByDate<Order>(orders, 'dateOfOrder', sort.order);
        }
        
    },[orders, sort])

    return ( 
        <div className="chartTable">
            <CRow className="table-header-row align-items-center">
                <CCol xl={8} md={8} xs={8} style={{ display: 'flex' }}>
                    <TableTitle
                        title={t('patient.chart.orders')}
                    />
                </CCol>
                <CCol xl={4} md={4} xs={4} className="button-group justify-content-end">
                    { hasCreatePermission &&
                        <CDropdown variant="btn-group" className="dropdown-header" placement="left-start">
                            <CDropdownToggle
                                className="custom-dropdown-toggle"
                                aria-label="options"
                                variant="ghost"
                                caret={false}
                            >
                                <MoreVertIcon style={{ fontSize: "24px", color: "#6B7A99" }} />
                            </CDropdownToggle>
                            <CDropdownMenu className="p-2">
                                <CDropdownItem onClick={handleShowModal} className="custom-dropdown-item">
                                    {t('progressnote.labels.addorder')}
                                </CDropdownItem>
                            </CDropdownMenu>
                        </CDropdown>
                    }
                </CCol>                
            </CRow>
            <CListGroup className="nopadding-list-group progress-notes-list-group thin-border">
                <CRow>
                    <CCol
                        className="pt-2 pb-2 pad-left-20 chart-table-header"
                        sm={3} md={3} xl={3}
                        onClick={() => onSort('dateOfOrder', 'desc')}
                    >
                        {t("progressnote.tables.orders.date")}
                        <SortingIndicator displayKey='dateOfOrder' sort={sort}/>
                    </CCol>
                    <CCol
                        className="pt-2 pb-2 chart-table-header"
                        sm={4} md={4} xl={4}
                        onClick={() => onSort('reasonForConsultation')}
                    >
                        {t("progressnote.tables.orders.consultaionorder")}
                        <SortingIndicator displayKey='reasonForConsultation' sort={sort}/>
                    </CCol>
                    <CCol
                        className="pt-2 pb-2 chart-table-header"
                        sm={5} md={5} xl={5}
                        onClick={() => onSort('consultationOrganization')}
                    >
                        {t("progressnote.tables.orders.organization")}
                        <SortingIndicator displayKey='consultationOrganization' sort={sort}/>
                    </CCol>
                </CRow>
                {
                    !orders.length ? (<></>) : (
                        sortedOrders.map((row, i) => (
                            <React.Fragment key={`order-${i}`}>
                                {
                                    (i === 0 || row.orderTypeRefId !== orders[i - 1].orderTypeRefId) &&
                                    <ColumnWrapper width="100%" color="#107DAC">
                                        <div style={{ width: '100%', textAlign: 'left', borderTop: '1px solid #D0DDEA', lineHeight: '0.1em', margin: '10px 0 10px' }}>
                                            <span style={{ background: 'white'}}>{orderTypes[row.orderTypeRefId]}&nbsp;&nbsp;</span>
                                        </div>
                                    </ColumnWrapper>
                                }
                                <CRow key={`${row.consultationOrganizationId}-${row.reasonForConsultation}`} className="table-data-row">
                                    <CCol
                                        className={`pt-1 pb-1 pad-left-20 chart-table-body`}
                                        sm={3}
                                        md={3}
                                        xl={3}
                                    >
                                        {moment.utc(row.dateOfOrder).format(DATE_FORMAT_PATIENT_CHART)}
                                    </CCol>
                                    <CCol
                                        className={`pt-1 pb-1 chart-table-body`}
                                        sm={4}
                                        md={4}
                                        xl={4}
                                    >
                                        <OverflowToolTip
                                            title={
                                                <>
                                                    <div>
                                                        <span>Order: </span><span>{row.reasonForConsultation}</span>
                                                    </div>
                                                    <div>
                                                        <span>Status: </span><span>{row.status}</span>
                                                    </div>
                                                    <div>
                                                        <span>Comments: </span><span>{row.comments}</span>
                                                    </div>
                                                    <div>
                                                        <span>Speciality: </span><span>{row.taxonomy}</span>
                                                    </div>
                                                </>
                                            }
                                            placement="bottom-start"
                                            arrow
                                        >
                                            <div className="progress-note-card-facility">{row.reasonForConsultation}</div>
                                        </OverflowToolTip>
                                    </CCol>
                                    <CCol
                                        className={`pt-1 pb-1 chart-table-body`}
                                        sm={5}
                                        md={5}
                                        xl={5}
                                    >
                                        {row.consultationOrganization}
                                    </CCol>
                                </CRow>
                            </React.Fragment>
                        ))
                    )
                }
                
            </CListGroup>
           
        </div>
    );
})