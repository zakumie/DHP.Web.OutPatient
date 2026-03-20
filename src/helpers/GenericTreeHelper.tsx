import { TreeItemElement } from "./TreeHelper";

export interface GenericTreeItemElement extends TreeItemElement {
    childrenselectiontype?: "Radio" | "Checkbox"
    childrenmaxselection?: number;
    children: GenericTreeItemElement[]
    parent?: GenericTreeItemElement
    radioParents?: GenericTreeItemElement[]
}

export interface GenericTree {
    tree: GenericTreeItemElement[]
    expandedItems: string[]
    childrenType: "Radio" | "Checkbox"
    maximumSelected?: number
    topLevelMaxSelected?: number
}

export const createGenericTree = (list: any[]): GenericTree => {

    const hashTable = Object.create(null)
    const expandedItems: string[] = []
    const headNode = list.splice(0, 1)[0]
    list = list.map((element) => ({...element, parentid: element.parentid.toString() === headNode.id.toString() ? null : element.parentid}))
    list.forEach(element => {
        hashTable[element.id] = {...element, level: 0, children: []}
    })
    const treeElements: GenericTreeItemElement[] = []
    list.forEach((element) => {
        if (element.parentid) {
            expandedItems.push(hashTable[element.parentid].id)
            hashTable[element.id].level = hashTable[element.id].level + 1
            hashTable[element.id].parent = hashTable[element.parentid]
            hashTable[element.parentid].children.push(hashTable[element.id])
        } else {
            treeElements.push(hashTable[element.id])
        }
    })
    const radioParents: GenericTreeItemElement[] = []
    if (headNode.childrenselectiontype && headNode.childrenselectiontype === "Radio") {
        radioParents.push(...treeElements.filter((el) => el.children && el.children.length > 0))
    }
    Object.entries(hashTable).map((entry) => entry[1]).filter((entry: any) => entry.childrenselectiontype && entry.childrenselectiontype === "Radio").forEach((entry: any) => {
        radioParents.push(...entry.children.filter((child: any) => child.children && child.children.length > 0))
    })
    const stack: GenericTreeItemElement[] = []
    radioParents.forEach((parent) => {
        stack.push(parent)
        while (stack.length > 0) {
            const el = stack.pop()
            if (el && (el.id.toString() !== parent.id.toString())) {
                if (el.radioParents) {
                    el.radioParents.push(parent)
                } else {
                    el!.radioParents = [parent]
                }
            }
            if (el?.children) {
                for (const child of el.children) {
                    stack.push(child)
                }
            }
        } 
    })
    const genericTree: GenericTree = {
        tree: treeElements,
        expandedItems: expandedItems,
        childrenType: headNode.childrenselectiontype,
        maximumSelected: headNode.treetotalselection,
        topLevelMaxSelected: headNode.childrenmaxselection
    }
    return genericTree

}

export const getParents = (tree: GenericTreeItemElement[], id: string) => {
    const parents: string[] = []
    for (const node of tree) {
        if (node.id.toString() !== id.toString()) {
            parents.push(node.id)
        }
    }
    return parents
}

export const getRelatives = (node: GenericTreeItemElement) => {

    const parent = node.parent
    const relatives: string[] = []
    if (parent && parent.children) {
        for (const child of parent.children) {
            if (child.id.toString() !== node.id.toString()) {
                relatives.push(child.id)
            }
        }
    }

    return relatives

}
