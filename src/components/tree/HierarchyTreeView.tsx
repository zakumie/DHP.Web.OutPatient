import TreeView, { SingleSelectTreeViewProps } from '@mui/lab/TreeView';
import { CloseSquare, MinusSquare, PlusSquare, StyledTreeItem, TreeItemElement } from 'helpers/TreeHelper';
import { CRow, CCol } from '@coreui/react-pro';
import { GetOrganizationActions } from 'helpers/OrganizationHelper';
import { Organization } from 'services/OrganizationService';

interface HierarchyTreeViewProps  extends Omit<SingleSelectTreeViewProps, 'defaultCollapseIcon' | 'defaultExpandIcon' | 'defaultEndIcon' | 'disableSelection'> {
    data?: TreeItemElement[];
    onCreateOrganization: (id: string) => void
    onDisplayOrganization: (id: string) => void
    onDeleteOrganization: (id: string) => void
}

export default function HierarchyTreeView({
    data,
    onCreateOrganization,
    onDisplayOrganization,
    onDeleteOrganization,
    ...rest
}: HierarchyTreeViewProps) {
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
                                label={getNodesContent(el.item, level)}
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

    const getNodesContent = (node: Organization, level: number): React.ReactNode => {

        const calculateWidth = (nodeLevel: number, isAdd: boolean) => {
            const width = nodeLevel * 22.5
            return `calc(33.33333333% ${isAdd ? '+' : '-'} ${width}px)`
        }
        
        return (
            <>
                <CRow className='organization-row'>
                    <CCol style={{width: calculateWidth(level, false)}} md={4}>
                        {node.name}
                    </CCol>
                    <CCol style={{width: calculateWidth(level, true)}} md={4}>
                        {node.type}
                    </CCol>
                    <CCol md={4} >
                        <GetOrganizationActions
                            onCreateOrganization={() => onCreateOrganization(node.id)}
                            onDisplayOrganization={() => onDisplayOrganization(node.id)}
                            onDeleteOrganization={() => onDeleteOrganization(node.id)}
                            floatRight
                        />
                    </CCol>
                </CRow>
            </>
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
