import ActionButton from "../components/buttons/ActionButton";
import { useState, useEffect, MouseEvent } from "react";
import OrganizationService, { ContractOrganization, Organization } from "../services/OrganizationService";
import { t } from "i18next";
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";
import { useService } from "contexts/ServicesContext";
import { ProviderResponse } from "../services/ProviderService";
import { Role } from "../services/AdministrationService";
import { Chip } from "@mui/material";
import Grid from "../components/grid/Grid";

function preventClick(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    return false;
}

interface GetOrganizationActionsProps {
    onCreateOrganization: () => void;
    onDisplayOrganization: () => void;
    onDeleteOrganization: () => void;
    floatRight?: boolean;
}

interface GetUsersTabProps {
    roles: Role[]; 
    items: ProviderResponse[];
    loading: boolean;
    onSelectedItemsChangeHandler?: (items: any[]) => void;
}

export const GetOrganizationActions = ({ onCreateOrganization, onDisplayOrganization, floatRight, onDeleteOrganization }: GetOrganizationActionsProps) => {
    const [canCreate, canEdit, canDelete] = useCheckUserPermissions(['CREATE_ORGANIZATION', 'EDIT_ORGANIZATION', 'DELETE_ORGANIZATION']);
    return (
        <>
            <table className={floatRight ? "float-right" : undefined} onClick={preventClick}>
                <tbody>
                    <tr>
                        {
                            canCreate &&
                            <td>
                                <ActionButton
                                    onClick={onCreateOrganization}
                                    inputClassName="btn-main-outline"
                                    icon={<AddIcon style={{ lineHeight: 'inherit', fontSize: 'inherit' }} />}
                                    text={t('global.buttons.text.add')}
                                    tooltipText={t('organizationmanager.buttons.tooltips.newchild')}
                                />
                            </td>
                        }
                        {
                            canEdit &&
                            <td>
                                <ActionButton onClick={onDisplayOrganization}
                                    inputClassName="app-edit-btn mx-2"
                                    text={t('global.buttons.text.edit')}
                                    icon={<EditIcon style={{ lineHeight: 'inherit', fontSize: 'inherit' }} />}
                                    isOutline
                                    tooltipText={t('organizationmanager.buttons.tooltips.display')} />
                            </td>
                        }
                        {
                            canDelete &&
                            <td>
                                <ActionButton
                                    inputClassName="app-delete-btn"
                                    text={t('global.buttons.text.delete')}
                                    icon={<DeleteOutlinedIcon style={{ lineHeight: 'inherit', fontSize: 'inherit' }} />}
                                    onClick={onDeleteOrganization}
                                    tooltipText={t('organizationmanager.buttons.tooltips.delete')}
                                />
                            </td>
                        }
                    </tr>
                </tbody>
            </table>
        </>
    );
};

export type TOrganizationMapper = {
    contractDictionary: { [key: string]: string[]; },
    organizationDictionary: { [key: string]: Organization; },
};

export const useOrganizationMapper = (organizations: Organization[], contractOrganizations: ContractOrganization[]) => {
    const [result, setResult] = useState<TOrganizationMapper | undefined>();
    const organizationService = useService(OrganizationService);

    useEffect(() => {
        (async () => {
            if (!organizations || organizations.length === 0) return;
            const contracts = contractOrganizations.length > 0 ? contractOrganizations : await organizationService.GetContracts();
            const contractHashMap = Object.create(null);
            if (contracts) {
                contracts.forEach((contract) => {
                    contractHashMap[contract.orgid] = [];
                });
                contracts.forEach((contract) => {
                    contractHashMap[contract.orgid].push(contract.contractedorgid);
                });
            }
            const organizationMap = Object.create(null);
            organizations.forEach((org) => {
                organizationMap[org.id] = org;
            });
            setResult({
                contractDictionary: contractHashMap,
                organizationDictionary: organizationMap
            });
        })();
    }, [organizations, organizationService]);

    return { ...result } as TOrganizationMapper;

};

export const getRecentYears = () => {
  var currentDate = new Date();
  var currentYear = currentDate.getFullYear() + 5;
  var recentYears = [];
  for (var i = 0; i <= 10; i++) {
    recentYears.push((currentYear - i).toString());
  }
  return recentYears;
}

export const GetUsersTab = ({roles, items, loading, onSelectedItemsChangeHandler} : GetUsersTabProps) => {

    const providerColumns = [
        { label: t('organizationmanager.tables.users.firstname'), key: 'firstname', _style: { width: '15%' }},
        { label: t('organizationmanager.tables.users.lastname'), key: 'lastname', _style: { width: '15%' }},
        { label: t('organizationmanager.tables.users.email'), key: 'email', _style: { width: '15%' }},
        { label: t('organizationmanager.tables.users.role'), key: 'roleids', _style: { width: '53%' }, sorter: false}
    ];

    const getRoleName = (id: string) => {
        const role = roles.find((role) => role.roleid.toLowerCase() === id.toLowerCase());
        return role ? role.rolename : "";
    }
    
    const getRoles = (item: ProviderResponse) => {
        return (
            <div style={{ minHeight: "32px", borderBottomColor: "inherit", borderBottomStyle: "solid", borderBottomWidth: "1px"}}>
                {
                    item.roleids.map((id: string) => (
                        <Chip key={id} label = {getRoleName(id)} style={{ marginRight: "5px", marginBottom: "5px" }} />
                    ))
                }
            </div>
        );
    }
    
    const scopedColumns = {
        roleids: (item: ProviderResponse) => getRoles(item)
    }

    const handleSelectionChange = (items: any[]) => {
        if (onSelectedItemsChangeHandler)
            onSelectedItemsChangeHandler(items);
    }

    return (
        <>
            <Grid 
                sortingColumn="lastname"
                sortingDirection="asc"
                columns={providerColumns} 
                scopedColumns={scopedColumns} 
                items={items}
                loading={loading}
                clickableRows={true}
                onFilteredItemsChange={(items) => {
                    // console.log('onFilteredItemsChange')
                    // console.table(items)
                }}
                onSelectedItemsChange={handleSelectionChange}
                selectable={true}
            />
        </>
    );
}