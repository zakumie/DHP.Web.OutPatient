import { useState, useEffect, memo, isValidElement } from 'react';
import TreeView from '@mui/lab/TreeView';
import { getChildById, StyledTreeItem, TreeInfo, TreeItemElement } from '../../helpers/TreeHelper';
import { FormControlLabel, Radio } from '@mui/material';
import { t } from 'i18next';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { CFormCheck } from '@coreui/react-pro';
import SearchIcon from '@mui/icons-material/Search';
import OverflowToolTip from 'components/tooltip/OverflowTooltip';

interface HierachySelectTreeViewProps {
    data: TreeInfo,
    selected: string[],
    disabled?: string[],
    setSelected: any,
    type: "Checkbox" | "Radio",
    hideLabel?: boolean,
    showSelectAll?: boolean,
    tooltipContent?: any,
    treeClassName?: string,
    keepParentOrder?: boolean,
    strictParentChild?: boolean,
    useSearch?: boolean,
}

const HierarchySelectTreeView = ({ 
    data, 
    selected, 
    disabled, 
    setSelected, 
    type, 
    hideLabel, 
    showSelectAll, 
    tooltipContent,
    treeClassName = 'hiearchy-tree',
    keepParentOrder = false,
    strictParentChild = false,
    useSearch = true,
}: HierachySelectTreeViewProps) => {
    const [expenditems,setExpendedItems] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>('');

    useEffect(() => {
        if(data && data.expandedItems) setExpendedItems(data.expandedItems)
    }, [data])

    const searchTree = (tree: any[], query: string): any[] => {
        return tree.map((node) => {
            const searchedChildren = node.children ? searchTree(node.children, query) : []

            const match = (node.name && node.name.toLowerCase().includes(query.toLowerCase())) ||
                (node.text && node.text.toLowerCase().includes(query.toLowerCase())) ||
                (node.item?.name && node.item.name.toLowerCase().includes(query.toLowerCase())) ||
                (node.item?.text && node.item.text.toLowerCase().includes(query.toLowerCase()))

            if (match) return { ...node, children: node.children ? node.children : [] }
            if (searchedChildren.length > 0) return { ...node, children: searchedChildren }
            
            return null;
        }).filter(Boolean);
    };

    const findParentNode = (tree: TreeItemElement[], id: string): any => {
        for (let node of tree) {
            if (node.children && node.children.some((child: any) => child.id === id)) {
                return node;
            }
            const parent = findParentNode(node.children || [], id);
            if (parent) return parent;
        }
        return null
    }

    function getOnChange(checked: boolean, node: TreeItemElement, type: string) {

        if (type === "Checkbox") {
            //gets all freshly selected or unselected nodes
            let allNode: string[] = getChildById(data.tree, node.id);
            allNode = allNode.filter(id => !disabled?.includes(id));
            //combines newly selected nodes with existing selection
            //or filters out newly deselected nodes from existing selection
            let array = checked
                ? [...selected, ...allNode]
                : selected.filter((value) => !allNode.includes(value));

            const handleParentChild = (nodeId: string) => {
                const parent = findParentNode(data.tree, nodeId);
                if (parent) {
                    if (strictParentChild) {
                        if (!checked) {
                            array = array.filter(id => id !== parent.id);
                        } else {
                            const allChildrenChecked = parent.children.every((child: any) =>
                                array.includes(child.id) && !disabled?.includes(child.id)
                            );
                            if (allChildrenChecked && !array.includes(parent.id)) {
                                array = [...array, parent.id];
                            }
                        }
                    } else {
                        if (!checked) {
                            const childrenSelected = parent.children.some((child: any) => {
                                return array.includes(child.id);
                            });
                            if (!childrenSelected) {
                                array = array.filter(id => id !== parent.id);
                            }
                        }
                    }
                    handleParentChild(parent.id);
                }
            };

            handleParentChild(node.id);
            setSelected(Array.from(new Set(array)));
        } else {
            setSelected([node.id])
        }
    }

    const selectAll = () => {
        let allNode: string[] = [];
        data.tree.forEach((el) => {
            allNode = [...allNode, ...getChildById(data.tree, el.id)]
        });
        const enabledNodeIds = allNode.filter(id => !disabled?.includes(id));
        setSelected(enabledNodeIds);
    }

    const clearAll = () => {
        setSelected([]);
    }

    const RenderTree = (nodes: any, type: string, depth: number = 0) => {
        const orderedNodes = [...nodes];
        if (!keepParentOrder || depth > 0) {
            orderedNodes.sort((a: any, b: any) => {
                const aName = (a.name ?? a.text ?? a.item?.name ?? a.item?.text ?? '').toString();
                const bName = (b.name ?? b.text ?? b.item?.name ?? b.item?.text ?? '').toString();
                return aName.localeCompare(bName);
            });
        }
        return (
            <>
                {
                    orderedNodes.map((el: any) => {
                        return (
                            <StyledTreeItem
                                key={el.id}
                                nodeId={el.id}
                                data-id={el.id}
                                label={GetNodesContent(el, type)}
                            >
                                {
                                    (el.children && el.children.length > 0)
                                        ? RenderTree(el.children, type, depth + 1)
                                        : null
                                }
                            </StyledTreeItem>
                        )
                    })
                }
            </>
        );
    };


    const GetNodesContent = (node: any, type: string): React.ReactNode => {
        let isChecked = selected.some((item) => item === node.id);
        let isDisabled = disabled?.some((item) => item === node.id);

        return (
            <FormControlLabel
                style={{gap: 5, alignItems: 'center', padding: '5px'}}
                control={
                    type === "Checkbox" ?
                    <CFormCheck
                        disabled={isDisabled}
                        checked={isChecked}
                        onClick={e => (e.stopPropagation())}
                        onChange={(event) => getOnChange(event.currentTarget.checked, node, type)}
                        style={{ flexShrink: 0, width: 15, minWidth: 15 }}
                    /> :
                    <Radio
                        checked={isChecked}
                        onClick={e => e.stopPropagation()}
                        onChange={e => getOnChange(e.currentTarget.checked, node, type)}
                        style={{ flexShrink: 0, width: 15, minWidth: 15 }}
                    />
                }
                label={
                    <span style={{ color: 'black', flex: 1, whiteSpace: 'normal', wordBreak: 'break-word' }}>
                        {node.name ?? node.text ?? node.item.name ?? node.item.text}
                    </span>
                }
                key={node.id}
            />
        )
    }

    const onNodeToggle = (event: React.SyntheticEvent, nodeIds: string[]) => {
        setExpendedItems(nodeIds);
    }

    return (
        <>
            {
                (data) ?
                <>
                    {
                        showSelectAll &&
                        <>
                            <span className='select-all' style={{ paddingLeft: "20px", cursor: "pointer" }} onClick={selectAll}>{t("global.labels.selectall")}</span>
                            /
                            <span className='select-all' style={{ cursor: "pointer" }} onClick={clearAll}>{t("global.labels.clearall")}</span>
                        </>
                    }
                    {
                        !hideLabel && isValidElement(tooltipContent) &&
                        <OverflowToolTip title={tooltipContent} placement="top" arrow>
                            <span className='selected-items-label'>{`${selected.length} ${t('global.multiselect.itemsselected')}`}</span>
                        </OverflowToolTip>
                    }
                    {
                        !hideLabel && !isValidElement(tooltipContent) &&
                        <span className='selected-items-label'>{`${selected.length} ${t('global.multiselect.itemsselected')}`}</span>
                    }
                    <div className="border-container">
                        {useSearch && (
                            <div className={"d-flex search-button-icon"} style={{alignItems: 'center', gap: 4, paddingBottom: '12px'}}>
                                <SearchIcon />
                                <input className='macro-text-area p-1' type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder='Search'/>
                            </div>
                        )}
                        <TreeView
                            className={treeClassName}
                            expanded={expenditems}
                            defaultCollapseIcon={<ArrowDropUpIcon fontSize="medium" style={{ color: '#6B7A99', margin: '0px' }} />}
                            defaultExpandIcon={<ArrowDropDownIcon fontSize="medium" style={{ color: '#6B7A99', margin: '0px' }} />}
                            onNodeToggle={onNodeToggle}
                        >
                            {RenderTree(useSearch ? searchTree(data.tree, searchQuery) : data.tree, type, 0)}
                        </TreeView>
                    </div>
                </> :
                null
            }
        </>
    );
}

export default memo(HierarchySelectTreeView)