import TreeView, { SingleSelectTreeViewProps } from '@mui/lab/TreeView';
import { CloseSquare, MinusSquare, PlusSquare, StyledTreeItem, TreeItemElement } from 'helpers/TreeHelper';
import { Organization } from 'services/OrganizationService';
import { Address } from "services/Models";
import ActionButton from 'components/buttons/ActionButton';
import { useCheckUserPermission } from 'hooks/useCheckUserPermission';
import { useTranslation } from 'react-i18next';
import EditIcon from '@mui/icons-material/Edit';
import { Reference } from 'services/ReferenceService';

type Optional<T> = { [K in keyof T]: T[K] | undefined };
export type FlatOrganization = Pick<Organization, 'id' | 'name' | 'typeid' | 'code' | 'regionName' | 'onCallPhoneNumber' | 'enableOnCall' | 'enableCustomHours'> 
& Optional<Pick<Address, 'city' | 'state' | 'street1'>>
& { type: string, };

interface FacilityHierarchyTreeViewProps extends Omit<SingleSelectTreeViewProps, 'defaultCollapseIcon' | 'defaultExpandIcon' | 'defaultEndIcon' | 'disableSelection'> {
    data?: TreeItemElement[];
    orgTypes: Reference[];
    onDisplayOrganization: (id: string) => void;
}

export default function FacilityHierarchyTreeView({
    data,
    orgTypes,
    onDisplayOrganization,
    ...rest
}: FacilityHierarchyTreeViewProps) {
    const [t] = useTranslation();
    const canEdit = useCheckUserPermission('EDIT_ORGANIZATION');
    const renderTree = (nodes: TreeItemElement[], level = 0) => {
        return (
            <>
                {
                    nodes.map((el) => {
                        return (
                            <StyledTreeItem
                                key={el.id}
                                nodeId={el.id}
                                data-id={el.id}
                                label={getNodesContent(el.item)}
                            >
                                {
                                    (el.children && el.children.length > 0) ?
                                    renderTree(el.children, level + 1) :
                                    null
                                }
                            </StyledTreeItem>
                        )
                    })
                }
            </>
        );
    };

    const getNodesContent = (node: FlatOrganization): React.ReactNode => {        
        return (
            <div className="py-1 fs-6">
                <div className="hstack gap-2">
                    <div style={{ flexBasis: '100%', flexShrink: 1 - 0.24 }}>
                        {node.name}
                    </div>
                    <div style={{ flexBasis: '100%', flexShrink: 1 - 0.15 }}>
                        {orgTypes.find(x => x.id === node.typeid)?.value}
                    </div>
                    <div style={{ flexBasis: '100%', flexShrink: 1 - 0.12 }}>
                        {node.code}
                    </div>
                    <div style={{ flexBasis: '100%', flexShrink: 1 - 0.12 }}>
                        {node.street1}
                    </div>
                    <div style={{ flexBasis: '100%', flexShrink: 1 - 0.12 }}>
                        {node.city}
                    </div>
                    <div style={{ flexBasis: '100%', flexShrink: 1 - 0.12 }}>
                        {node.state}
                    </div>
                    <div style={{ flexBasis: '100%', flexShrink: 1 - 0.12 }}>
                        {node.regionName}
                    </div>
                    <div style={{ flexBasis: '100%', flexShrink: 1 - 0.13 }} className="text-end">
                        {canEdit ? (
                            <ActionButton onClick={(e) => { e.stopPropagation(); onDisplayOrganization(node.id); }} 
                                inputClassName="app-edit-btn fs-6"
                                text={t('global.buttons.text.edit')}
                                icon={<EditIcon style={{lineHeight: 'inherit', fontSize: 'inherit'}} />}
                                isOutline
                                tooltipText={t('organizationmanager.buttons.tooltips.display')}
                            />
                        ) : (
                            <>&nbsp;</>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    if (!data) {
        return null;
    }

    return (
        <TreeView
            {...rest}
            defaultCollapseIcon={<MinusSquare />}
            defaultExpandIcon={<PlusSquare />}
            defaultEndIcon={<CloseSquare />}
            disableSelection
        >
            {renderTree(data)}
        </TreeView>
    );
}
