import { ChangeEvent, SyntheticEvent, useCallback, useEffect, useMemo, useState } from "react";
import CIcon from "@coreui/icons-react";
import { FormControlLabel, Switch } from "@mui/material";
import { t } from "i18next";

import { cilViewColumn, cilList } from "@coreui/icons";
import { CButton, CButtonGroup, CButtonToolbar, CCard, CCardBody, CCol, CFormInput, CRow, CTooltip } from "@coreui/react-pro";
import Grid from "../../components/grid/Grid";
import { OptionsFromList } from "../../helpers/GlobalHelper";
import OrganizationService, { Organization } from "../../services/OrganizationService";
import NewOrganization from "../../views/administration/organization/NewOrganization";
import HierarchyTreeView from "../../components/tree/HierarchyTreeView";
import { TreeItemElement } from "../../helpers/TreeHelper";
import { GetOrganizationActions } from "../../helpers/OrganizationHelper";
import EditOrganization from "../../views/administration/organization/EditOrganization";
import { useMultiState } from "../../hooks/useMultiState";
import { DeleteModal } from "../../components/modals/DeleteModal";
import { useService } from "contexts/ServicesContext";
import Spinner from "components/loader/Spinner";
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";

type OrgFilterKeys = keyof Pick<Organization, 'name' | 'type'>;
type Filters = Partial<Record<OrgFilterKeys, string>>;

function isVisible(org: Organization, filters: Filters) {
    for (const k in filters) {
        const key = k as OrgFilterKeys;
        const val = org[key];
        const filterValue = filters[key];
        if (!val || !filterValue) {
            continue;
        }
        if (Array.isArray(val)) {
            return val.some(item => item.toLowerCase().includes(filterValue.toLowerCase()));
        }
        return val.toLowerCase().includes(filterValue.toLowerCase());
    }
    return true;
}

const OrganizationManager = () => {
    const initialState = {
        organizations: [] as Organization[],
        editVisible: false,
        selectedParentId: undefined as string[] | undefined,
        selectedOrganization: undefined as string | undefined,
        expanded: [] as string[],
        createVisible: false,
        activeView: "tree" as "grid" | "tree",
        expandTreeItemsByDefault: false,
        isLoaded: false,
        deleteVisible: false,
        patientOrg: null as string | null,
    };

    const [canCreate, canEdit] = useCheckUserPermissions(['CREATE_ORGANIZATION', 'EDIT_ORGANIZATION']);
    const organizationService = useService(OrganizationService);

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);
    const [filters, setFilters] = useState<Filters>({});

    const columns = [
        { key: 'name', label: t('organizationmanager.labels.organizationname') },
        { key: 'type', label: t('organizationmanager.labels.organizationtype') },
        { key: 'parentname', label: t('organizationmanager.labels.parentorganizationname') },
        { key: 'code', label: t('organizationmanager.labels.organizationcode') },
        { key: 'oid', label: t('organizationmanager.labels.oid') },
        { key: 'ein', label: t('organizationmanager.labels.ein') },
        { key: 'npi', label: t('organizationmanager.labels.npi') },
        { key: 'dea', label: t('organizationmanager.labels.dea') },
        { key: 'show_details', label: t('global.grids.header.actions'), filter: false, sorter: false }
    ];

    function displayOrganization(id: string) {
        handleMultipleChange({
            selectedOrganization: id,
            editVisible: true,
        });
    }

    const displayDeleteModal = (id: string) => {
        handleMultipleChange({
            selectedOrganization: id,
            deleteVisible: true
        });
    };

    function createOrganizationWithParent(id: string) {
        handleMultipleChange({
            selectedParentId: [id],
            createVisible: true,
            patientOrg: id,
        });
    }

    const fetchOrganizations = useCallback(async () => {
        const organizations = await organizationService.GetOrganizations();
        organizations.sort((a, b) => a.name.localeCompare(b.name));
        handleMultipleChange({
            isLoaded: true,
            organizations,
        });
    }, [organizationService, handleMultipleChange]);

    useEffect(() => {
        fetchOrganizations();
    }, [fetchOrganizations]);

    const createOptions = useMemo(() => {
        return OptionsFromList(
            componentState.organizations,
            'id',
            'name',
            t('global.multiselect.placeholder'),
            undefined,
            componentState.selectedParentId
        );
    }, [
        componentState.organizations,
        componentState.selectedParentId,
    ]);

    const filtered = useMemo(() => {
        const visible = new Set<string>();
        const treeMap: Record<string, TreeItemElement> = {};
        for (const org of componentState.organizations) {
            treeMap[org.id] = { id: org.id, item: org, level: 0, children: [] };
            
            if (isVisible(org, filters)) {
                visible.add(org.id);
                if (org.parentid) {
                    visible.add(org.parentid);
                }
            }
        }
        const result: TreeItemElement[] = [];
        visible.forEach((id) => {
            const el = treeMap[id];

            if (!el.item.parentid) {
                result.push(el);
            } else {
                const parent = treeMap[el.item.parentid];
                el.item.level = parent.level + 1;
                parent.children?.push(el);
            }
        });

        return result;
    }, [componentState.organizations, filters]);

    const handleToggle = () => {
        handleMultipleChange({
            expandTreeItemsByDefault: !componentState.expandTreeItemsByDefault,
            expanded: componentState.expandTreeItemsByDefault ? [] : componentState.organizations.map(org => org.id),
        });
    };

    const handleFilterChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFilters((s) => ({ ...s, [name]: value || undefined }));
    };

    const handleNodeToggle = (e: SyntheticEvent, nodeIds: string[]) => {
        handleIndividualChange(nodeIds, 'expanded');
    };

    const editOptions = useMemo(() => {
        return OptionsFromList(
            componentState.organizations,
            'id',
            'name',
            t('global.multiselect.placeholder'),
            componentState.selectedOrganization ? [componentState.selectedOrganization] : undefined,
            componentState.selectedParentId,
            !canEdit
        );
    }, [
        componentState.organizations,
        componentState.selectedOrganization,
        componentState.selectedParentId,
        canEdit,
    ]);

    const getActions = (id: string) => {
        return (
            <td className="py-2">
                <GetOrganizationActions
                    onCreateOrganization={() => createOrganizationWithParent(id)}
                    onDisplayOrganization={() => displayOrganization(id)}
                    onDeleteOrganization={() => displayDeleteModal(id)}
                />
            </td>
        );
    };

    const scopedColumns = {
        show_details: (item: Organization) => { return getActions(item.id); },
        ein: (item: Organization) => { return <td>{(item.ein ?? "")}</td>; },
        npi: (item: Organization) => { return <td>{(item.npi ?? "")}</td>; },
        dea: (item: Organization) => { return <td>{(item.dea ?? "")}</td>; },
        oid: (item: Organization) => { return <td>{(item.oid ?? "")}</td>; },
        parentname: (item: Organization) => { return (<td>{(item.parentname ?? "")}</td>); }
    };

    if (!componentState.isLoaded) {
        return <Spinner />;
    }

    return (
        <CCard className="min-vh-100-calc tab-container-height">
            <CCardBody>
                <CButtonToolbar className="justify-content-between flex-column" role="group">
                    <CRow className="mt-1">
                        <CCol md={12} className="d-flex justify-content-between">
                            {
                                canCreate &&
                                <NewOrganization
                                    visible={componentState.createVisible}
                                    onOpen={() => handleIndividualChange(true, 'createVisible')}
                                    onClose={() => handleMultipleChange({ createVisible: false, patientOrg: null })}
                                    onSuccess={fetchOrganizations}
                                    orgOptions={createOptions}
                                    patientOrg={componentState.patientOrg}
                                    organizations={componentState.organizations}
                                />
                            }
                            <span className={(componentState.activeView === "grid") ? "hidden" : undefined} >
                                <FormControlLabel
                                    control={
                                        <Switch checked={componentState.expandTreeItemsByDefault} onChange={handleToggle} />
                                    }
                                    label={t('organizationmanager.texts.expenditems')}
                                />
                            </span>
                            <CButtonGroup role="group" className="float-right">
                                <CTooltip content={t('organizationmanager.buttons.tooltips.hiearchydisplay')} placement="left">
                                    <CButton
                                        className="btn-main"
                                        shape="square"
                                        variant={componentState.activeView === "grid" ? "outline" : undefined}
                                        onClick={() => handleIndividualChange("tree", "activeView")}
                                    >
                                        <CIcon icon={cilList} size={"xl"} />
                                    </CButton>
                                </CTooltip>
                                <CTooltip content={t('organizationmanager.buttons.tooltips.listdisplay')} placement="left">
                                    <CButton
                                        className="btn-main"
                                        shape="square"
                                        variant={componentState.activeView === "tree" ? "outline" : undefined}
                                        onClick={() => handleIndividualChange("grid", "activeView")}
                                    >
                                        <CIcon icon={cilViewColumn} size={"xl"} />
                                    </CButton>
                                </CTooltip>
                            </CButtonGroup>
                            {
                                componentState.editVisible &&
                                <EditOrganization
                                    visible={componentState.editVisible}
                                    onClose={() => handleMultipleChange({
                                        editVisible: false,
                                        selectedOrganization: undefined,
                                        selectedParentId: undefined
                                    })}
                                    onSuccess={fetchOrganizations}
                                    orgOptions={editOptions}
                                    orgId={componentState.selectedOrganization}
                                    organizations={componentState.organizations}
                                />
                            }
                            <DeleteModal
                                visible={componentState.deleteVisible}
                                handleVisible={(bool: boolean) => handleIndividualChange(bool, "deleteVisible")}
                                deleteFunction={organizationService.DeleteOrganization}
                                notificationMessage={t('organizationmanager.notifications.deleted')}
                                itemToDelete={componentState.selectedOrganization!}
                                callback={fetchOrganizations}
                                deleteText={t('organizationmanager.modals.deleteorgtext')}
                                deleteTitle={t('organizationmanager.modals.deleteorgtitle')}
                            />
                        </CCol>
                    </CRow>
                </CButtonToolbar>
                {
                    (componentState.activeView === "grid") ?
                        <Grid
                            sortingColumn="parentorgname"
                            sortingDirection="desc"
                            loading={componentState.organizations?.length === 0}
                            columns={columns}
                            scopedColumns={scopedColumns}
                            items={componentState.organizations}
                            inputClassName="table-organizations sticky-header"
                        /> :
                        <div className="hierarchyreeView-container mt-3">
                            <div className="default-grid hierarchyreeView-sticky-header">
                                <div className="table-responsive">
                                    <table className="table table-striped">
                                        <thead className="default-grid-header">
                                            <tr>
                                                <th style={{ width: "33.3333%" }}>{t('organizationmanager.labels.organizationname')}</th>
                                                <th style={{ width: "33.3333%", paddingInlineStart: "25px" }}>{t('organizationmanager.labels.organizationtype')}</th>
                                                <th></th>
                                            </tr>
                                            <tr>
                                                <td style={{ width: "33.3333%" }}>
                                                    <CFormInput size="sm" delay name="name" onChange={handleFilterChange} />
                                                </td>
                                                <td style={{ width: "33.3333%", paddingInlineStart: "25px" }}>
                                                    <CFormInput size="sm" delay name="type" onChange={handleFilterChange} />
                                                </td>
                                                <td></td>
                                            </tr>
                                        </thead>
                                    </table>
                                </div>
                            </div>
                            <HierarchyTreeView
                                data={filtered}
                                expanded={componentState.expanded}
                                onNodeToggle={handleNodeToggle}
                                onCreateOrganization={createOrganizationWithParent}
                                onDisplayOrganization={displayOrganization}
                                onDeleteOrganization={displayDeleteModal}
                            />
                        </div>
                }
            </CCardBody>
        </CCard>
    );
};

export default OrganizationManager;
