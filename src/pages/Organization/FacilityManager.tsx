import { useCallback, useEffect } from "react";
import { CCard, CCardBody, CCol, CRow, CButton } from "@coreui/react-pro";
import OrganizationService, { Organization } from "services/OrganizationService";
import { t } from "i18next";
import { useMultiState } from "hooks/useMultiState";
import { FlatOrganization } from "components/tree/FacilityHierarchyTreeView";
import Spinner from "components/loader/Spinner";
import ReferenceService, { Reference } from "services/ReferenceService";
import { useService } from "contexts/ServicesContext";
import { useCurrentUser } from "modules/current-user";
import { getReferencesByType, getReferrenceTypeValue } from "helpers/GlobalHelper";
import { parsePhoneNumber } from "helpers/phone/parsePhoneNumber";
import configData from '../../config.json';
import { saveAs } from 'file-saver';
import { ErrorAlert } from "components/errorAlert/ErrorAlert";
import Grid from "components/grid/Grid";
import ActionButton from "components/buttons/ActionButton";
import EditIcon from '@mui/icons-material/Edit';
import { OnCallConfigIcon } from "components/icons/OnCallConfigIcon";
import { useCheckUserPermission } from "hooks/useCheckUserPermission";
import { OrgTypeRefId } from "constants/enums";
import EditFacility from "views/facility/facilities/EditFacility";
import styles from './FacilityManager.module.scss';

const FacilityManager = () => {
    const canEdit = useCheckUserPermission('EDIT_ORGANIZATION');
    const initialState = {
        organizations: [] as Organization[] | undefined,
        flatOrganizations: [] as FlatOrganization[] | undefined,
        selectedOrganization: undefined as string | undefined,
        expanded: undefined as string[] | undefined,
        isLoaded: false,
        error: null as Error | null,
        references: [] as Reference[],
    };

    const organizationService = useService(OrganizationService);
    const referencesService = useService(ReferenceService);
    const user = useCurrentUser();

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);

    function onDisplayOrganization(id: string) {
        handleIndividualChange(id, 'selectedOrganization');
    }

    const fetchOrganizations = useCallback(async () => {
        try {
            const references = await referencesService.GetReferences();
            const organizations = await organizationService.GetFacilities();
            const flatOrganizations: FlatOrganization[] = organizations.map(({
                id,
                name,
                typeid,
                code,
                address,
                regionName,
                onCallPhoneNumber,
                enableOnCall,
                enableCustomHours,
            }) => ({
                id,
                name,
                code,
                street1: address?.street1,
                city: address?.city,
                state: getReferrenceTypeValue(references, address?.state ? parseInt(address.state, 10) : 0),
                regionName,
                typeid,
                type: getReferrenceTypeValue(references, typeid),
                onCallPhoneNumber,
                enableOnCall,
                enableCustomHours,
            }))
            .filter(x => x.typeid === OrgTypeRefId.MedicalFacility);

            handleMultipleChange({
                isLoaded: true,
                organizations,
                flatOrganizations,
                references,
            });
        } catch (error: any) {
            const newError = new Error('Can not fetch Organizations', { cause: error });
            console.error(newError);
            handleMultipleChange({ error: newError });
        } finally {
            handleMultipleChange({ isLoaded: true, });
        }

    }, [organizationService, referencesService, handleMultipleChange]);

    useEffect(() => {
        fetchOrganizations();
    }, [fetchOrganizations]);

    const exportToCsv = useCallback(() => {
        const items = componentState.flatOrganizations;
        if (!items || items.length === 0) return;

        const orgTypes = getReferencesByType(componentState.references, configData.REFERENCE_TYPES.ORGTYPE);

        const formatPhoneForCsv = (phone: string | undefined) => {
            if (!phone) return '';
            const parsed = parsePhoneNumber(phone);
            return parsed?.formatNational() || phone;
        };

        // Escape CSV value: wrap in quotes if contains comma, quote, or newline
        const escapeCsvValue = (value: string | undefined | null) => {
            if (value == null) return '';
            const str = String(value);
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };
        
        const csvData = items.map(row => 
            [
                row.name,
                orgTypes.find(c => c.id === row.typeid)?.value,
                row.code,
                row.street1,
                row.city,
                row.state,
                row.regionName,
                formatPhoneForCsv(row.onCallPhoneNumber)
            ].map(escapeCsvValue).join(',')
        );
      
        const csvHeader = "Facility Name,Facility Type,Facility Code,Address Line 1,City,State,Region,On-Call Phone Number\n";
        const csvContent = csvHeader + csvData.join("\n");
      
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      
        saveAs(blob, "data.csv");
    }, [componentState.flatOrganizations]);

    // On-Call Phone Number cell renderer
    const OnCallPhoneCell = (item: FlatOrganization) => {
        const phoneNumber = item.onCallPhoneNumber;
        
        if (!phoneNumber) {
            return <td></td>;
        }

        const parsedPhone = parsePhoneNumber(phoneNumber);
        const formattedPhone = parsedPhone?.formatNational() || phoneNumber;
        const isEnabled = item.enableOnCall;
        const hasCustomHours = item.enableCustomHours;
        const colorClass = isEnabled ? styles.onCallActive : styles.onCallInactive;

        return (
            <td>
                <div className={styles.onCallPhoneCell}>
                    <span className={`${styles.onCallPhoneNumber} ${colorClass}`}>
                        {formattedPhone}
                    </span>
                    {hasCustomHours && (
                        <OnCallConfigIcon isActive={isEnabled} size="small" />
                    )}
                </div>
            </td>
        );
    };

    const ActionsCell = (item: FlatOrganization) => (
        <td>
        {canEdit &&
        <ActionButton 
            onClick={(e) => { 
                e.stopPropagation(); 
                onDisplayOrganization(item.id); 
            }} 
            inputClassName="app-edit-btn fs-6"
            text={t('global.buttons.text.edit')}
            icon={<EditIcon style={{lineHeight: 'inherit', fontSize: 'inherit'}} />}
            isOutline
            tooltipText={t('organizationmanager.buttons.tooltips.display')}
        />
        }
        </td>
    );

    const columns = [
        { key: 'name', label: t('facilitymanager.labels.facilityname'), },
        { key: 'type', label: t('facilitymanager.labels.facilitytype'), },
        { key: 'code', label: t('facilitymanager.labels.facilitycode'), },
        { key: 'street1', label: t('facilitymanager.labels.street1'), },
        { key: 'city', label: t('facilitymanager.labels.city'), },
        { key: 'state', label: t('facilitymanager.labels.state'), },
        { key: 'regionName', label: t('facilitymanager.labels.region'), },
        { key: 'onCallPhoneNumber', label: t('facilitymanager.labels.oncallphonenumber'), },
        { key: 'actions', label: t('global.grids.header.actions'), filter: false, sorter: false, },
    ];
    const scopedColumns = {
        onCallPhoneNumber: OnCallPhoneCell,
        actions: ActionsCell,
    };

    if (!componentState.isLoaded) {
        return <Spinner />;
    }

    if (!componentState.isLoaded) {
        return <Spinner />;
    }

    if (componentState.error) {
        return <ErrorAlert error={componentState.error} />
    }

    return (
        <CCard className="min-vh-100-calc tab-container-height">
            <CCardBody>
                <CButton className={"btn-main"}  shape="square" size="sm" color="primary"
                                        style={{
                                            position: 'absolute',
                                            top: 5,
                                            right: 20,
                                        }} 
                                        onClick={exportToCsv}
                                        >
                                        {t('facilitymanager.labels.exportcsv')}
                </CButton>

                <CRow className="mt-1">
                    <CCol md={12} className="d-flex justify-content-between">
                        <div style={{ textAlign: "center", fontWeight: "bold", width: "80%", fontSize: "15px" }}>{t('facilitymanager.labels.gridheader')}</div>
                        <EditFacility
                            visible={!!componentState.selectedOrganization}
                            onClose={() => handleIndividualChange(undefined, 'selectedOrganization')}
                            onSuccess={fetchOrganizations}
                            orgid={componentState.selectedOrganization}
                            employedOrgId={user.orgid}
                        />
                    </CCol>
                </CRow>

                <Grid
                    sortingColumn="name"
                    sortingDirection="asc"
                    loading={componentState.organizations?.length === 0}
                    columns={columns}
                    scopedColumns={scopedColumns}
                    items={componentState.flatOrganizations}
                    inputClassName="table-organizations sticky-header"
                />

            </CCardBody>
        </CCard>
    );
};

export default FacilityManager;
