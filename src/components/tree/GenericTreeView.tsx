import { CFormInput } from "@coreui/react-pro"
import TreeView from "@mui/lab/TreeView"
import { Checkbox, FormControlLabel, Radio } from "@mui/material"
import { t } from "i18next"
import { ChangeEvent } from "react"
import { IdentityError } from "../../helpers/ErrorsHelper"
import { GenericTree, GenericTreeItemElement, getParents, getRelatives } from "../../helpers/GenericTreeHelper"
import { getChildById, getImmediateChildrenById, MinusSquare, PlusSquare, StyledTreeItem } from "../../helpers/TreeHelper"

interface GenericTreeViewProps {
    data: GenericTree
    selected: any
    setSelected: any
    handleError?: (errors: IdentityError[]) => void
    levelLimitError?: string
    treeLimitError?: string
}

export const GenericTreeView = ({data, selected, setSelected, handleError, levelLimitError, treeLimitError}: GenericTreeViewProps) => {

    /**
     * Helper function to handle change in free text input.
     * @param {ChangeEvent<HTMLInputElement>} e ChangeEvent containing value of free text input.
     * @param {GenericTreeItemElement} node The node that will be holding the free text input.
     */
    const handleChange = (e: ChangeEvent<HTMLInputElement>, node: GenericTreeItemElement) => {
        const modifiedNode = {} as any
        modifiedNode[node.id] = {...selected[node.id], otherValue: e.target.value}
        const modifiedSelect = {...selected, ...modifiedNode}
        setSelected(modifiedSelect)
    }

    /**
     * Handles unselecting of node.
     * @param node Node who is being unselected from the tree.
     * @returns Modified array of selected nodes from the tree.
     */
    const handleRemoveSelection = (node: GenericTreeItemElement) => {
        clearError()
        const filtered = new Set(Object.keys(selected).filter((value) => value !== node.id.toString()))
        const modifiedSelect: any = {}
        for (const node in selected) {
            if ((filtered.has(node))) {
                modifiedSelect[node] = selected[node]
            }
        }
        return modifiedSelect
    }

    // Clears any errors present in the selection of nodes for the tree.
    const clearError = () => {
        if (handleError) {
            handleError([])
        }
    }

    /**
     * Helper function for when there is an error that arises as a result of selecting a node.
     * @param errorMessage The error message to be displayed.
     * @returns Unchanged array of selected nodes.
     */
    const handleErrorWithSelection = (errorMessage: string) => {
        if (handleError) {
            handleError([{description: t(errorMessage)}])
        }
        return {...selected}
    }

    /**
     * Helper function to calculate the total number of nodes selected within a level.
     * @param nodesToFilter All the relatives of the node at the same tree level.
     * @returns Number of nodes selected at current level of tree.
     */
    const maxSelectionHelper = (nodesToFilter: string[]) => {
        let counter = 0
        for (const node in selected) {
            if (nodesToFilter.filter(n => n.toString() === node.toString()).length > 0) {
                counter += 1
            }
        }
        return counter
    }

    // Creates a new node for selection.
    const createNode = (id: string) => {
        const newNode: any = {}
        newNode[id] = {}
        return newNode
    }

    // Appends node to currently selected nodes.
    const appendNode = (node: GenericTreeItemElement) => {
        clearError()
        return {...selected, ...createNode(node.id)}
    }

    // Before appending node, this helper function handles any deselecting of radio nodes.
    const handleRemoveAndAppendNodes = (node: GenericTreeItemElement, nodesToFilter: string[]) => {
        clearError()
        const modifiedSelect: any = {}
        for (const node in selected) {
            if (nodesToFilter.filter(n => n.toString() === node.toString()).length === 0) {
                modifiedSelect[node] = selected[node]
            }
        }
        return {...modifiedSelect, ...createNode(node.id)}
    }

    // Fetches all the relatives of the parents of a node that is of radio type, as well as any children of the relatives.
    const getParentNodeRelativesAndChildren = (node: GenericTreeItemElement, arrayToAppendTo: string[]) => {
        if (node.radioParents) {
            const relativeOfParents: string[] = []
            node.radioParents.forEach((parent) => {
                if (parent.parent) {
                    relativeOfParents.push(...getRelatives(parent))
                } else {
                    relativeOfParents.push(...getParents(data.tree, parent.id))
                }
            })
            relativeOfParents.forEach((relative) => {
                relativeOfParents.push(...getChildById(data.tree, relative).filter((child) => child.toString() !== relative.toString()))
            })
            arrayToAppendTo.push(...relativeOfParents)
        }
        return arrayToAppendTo
    }

    // Handles an interaction with the selecting of nodes in the tree.
    const getOnChange = (checked: boolean, node: GenericTreeItemElement) => {
        if (!node.children || node.children.length === 0) {
            let array
            if (checked) {
                if (data.maximumSelected && Object.keys(selected).length === data.maximumSelected) {
                    array = handleErrorWithSelection(treeLimitError ?? "admission.texts.admissiontreelimit")
                } else if (!node.parent && data.childrenType === "Radio") {
                    const getRelatedNodes = getParents(data.tree, node.id)
                    const parentsWithChildren = getRelatedNodes.filter((parent) => getChildById(data.tree, parent).length > 1)
                    const children: string[] = [...getRelatedNodes.filter((node) => !parentsWithChildren.includes(node))]
                    parentsWithChildren.forEach((parent) => children.push(...getChildById(data.tree, parent).filter((node) => !parentsWithChildren.includes(node))))
                    array = handleRemoveAndAppendNodes(node, children)
                } else if (!node.parent && data.topLevelMaxSelected) {
                    const getRelatedNodes = getParents(data.tree, node.id)
                    let targetSelect = maxSelectionHelper(getRelatedNodes)
                    if (targetSelect < data.topLevelMaxSelected) {
                        array = appendNode(node)
                    } else {
                        array = handleErrorWithSelection(levelLimitError ?? 'admission.texts.admissionlevellimit')
                    }
                } else if (!node.parent) {
                    array = appendNode(node)
                } else if (node.parent.childrenselectiontype === "Radio") {
                    const getRelatedNodes = getChildById(data.tree, node.parent.id).filter((possibleNode) => possibleNode.toString() !== node.parent!.id.toString() && possibleNode.toString() !== node.id.toString())
                    array = handleRemoveAndAppendNodes(node, getParentNodeRelativesAndChildren(node, getRelatedNodes))
                } else {
                    if (node.parent.childrenmaxselection) {
                        const getRelated = getImmediateChildrenById(data.tree, node.parent.id).filter((possibleNode) => possibleNode.toString() !== node.parent!.id.toString() && possibleNode.toString() !== node.id.toString())
                        let targetSelect = maxSelectionHelper(getRelated)
                        if (targetSelect < node.parent.childrenmaxselection!) {
                            const getRelatedNodes: string[] = []
                            array = handleRemoveAndAppendNodes(node, getParentNodeRelativesAndChildren(node, getRelatedNodes))
                        } else {
                            array = handleErrorWithSelection(levelLimitError ?? 'admission.texts.admissionlevellimit')
                        }
                    } else {
                        const getRelatedNodes: string[] = []
                        array = handleRemoveAndAppendNodes(node, getParentNodeRelativesAndChildren(node, getRelatedNodes))
                    }
                }
            } else {
                array = handleRemoveSelection(node)
            }
            setSelected(array);
        }
    }

    const RenderTree = (nodes: GenericTreeItemElement[], type?: string) => {
        
        return (
            <>
                {
                    nodes.map((node) => {
                        return (
                            <StyledTreeItem
                                key={node.id}
                                nodeId={node.id}
                                data-id={node.id}
                                label={GetNodeContent(node, type)}
                            >
                                {
                                    (node.children && node.children.length > 0)
                                        ? RenderTree(node.children, node.childrenselectiontype)
                                        : null
                                }
                            </StyledTreeItem>
                        )
                    })
                }
            </>
        )

    }

    const GetNodeContent = (node: any, type?: string) => {

        return (
            <>
                <FormControlLabel 
                    control={
                        type === "Radio" ?
                        <Radio
                            style={node.children && node.children.length > 0 ? {visibility: "hidden"} : {}}
                            checked={Object.keys(selected).some((item) => item === node.id.toString())}
                            onClick={e => e.stopPropagation()}
                            onChange={e => getOnChange(e.currentTarget.checked, node)}
                        /> :
                        <Checkbox
                            style={node.children && node.children.length > 0 ? {visibility: "hidden"} : {}}
                            checked={Object.keys(selected).some((item) => item === node.id.toString())}
                            onClick={e => e.stopPropagation()}
                            onChange={e => getOnChange(e.currentTarget.checked, node)}
                        />
                    }
                    label={
                        <>
                            {node.name ?? (node.value.includes("Other") ? "Other" : node.value)} 
                            {
                                (node.value.includes("Other") || node.value.includes("Blood Products")) && Object.keys(selected).filter((key) => (key === node.id.toString())).length > 0 
                                    ? <CFormInput type="text" placeholder={t('global.labels.type')} onChange={(e) => handleChange(e, node)} /> 
                                    : null
                            }
                        </>
                    }
                    key={node.id}
                />
            </>
        )
    }

    return (
        <>
            {
                data ? 
                <>
                    <span className='selected-items-label'>{ `${Object.keys(selected).length} ${t('global.multiselect.itemsselected')}`}</span>
                    <TreeView
                        className='hiearchy-tree'
                        defaultCollapseIcon={<MinusSquare />}
                        defaultExpandIcon={<PlusSquare />}
                    >
                        {RenderTree(data.tree, data.childrenType)}
                    </TreeView>
                </> :
                null
            }
        </>
    )

}
