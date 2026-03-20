import { styled } from '@mui/material/styles';
import TreeItem, { treeItemClasses } from "@mui/lab/TreeItem";
import { SvgIconProps, SvgIcon } from "@mui/material";

export type TreeItemElement<T = any> = {
    id: string;
    name?: string;
    item?: T;
    level: number;
    children?: TreeItemElement<T>[];
}

export interface TreeInfo {
    tree: TreeItemElement[],
    expandedItems: string[]
}

export const createDataTreeTyped = <T,>(source: T[], idSelector: (x: T) => string, nameSelector: (x: T) => string, parentIdSelector: (x: T) => string|null): TreeItemElement<T>[] => {
    const hashTable = Object.create(null);
    const itemList = source.map((item: T) => ({
        id: idSelector(item),
        name: nameSelector(item),
        item,
        level: 0,
        children: [],
    } as TreeItemElement<T>));
    itemList.forEach(aData => hashTable[aData.id] = {...aData, level: 0, children: []});
    const dataTree: TreeItemElement<T>[] = [];
    itemList.forEach(aData => {
        if(parentIdSelector(aData.item!) && (parentIdSelector(aData.item!)! in hashTable)) {
            hashTable[aData.id].level = hashTable[parentIdSelector(aData.item!)!].level + 1;
            hashTable[parentIdSelector(aData.item!)!].children.push(hashTable[aData.id]);
        } else {
            dataTree.push(hashTable[aData.id]);
        }
    });

    return dataTree;
}

export const createDataTree = (list: any[]): TreeInfo => {
    const hashTable = Object.create(null);
    const expandedItems: string[] = [];
    list.forEach(aData => hashTable[aData.id] = {...aData,level: 0, children: []});
    const dataTree: TreeItemElement[] = [];
    list.forEach(aData => {
        if(aData.parentid && aData.parentid in hashTable) {
            expandedItems.push( hashTable[aData.parentid].id);
            hashTable[aData.id].level=hashTable[aData.parentid].level+1;
            hashTable[aData.parentid].children.push(hashTable[aData.id])
        } 
        else{
            dataTree.push(hashTable[aData.id])
        } 
    });
    const result: TreeInfo = {tree: dataTree, expandedItems: expandedItems}
    return  result;
};

export const createModifiedTree = (list: any[], blacklist: string[]): TreeInfo => {
    const hashTable = Object.create(null);
    const expandedItems: string[] = [];
    const filteredList = list.filter((element) => !blacklist.includes(element.id));
    filteredList.forEach(aData => hashTable[aData.id] = {...aData,level: 0, children: []});
    const dataTree: TreeItemElement[] = [];
    filteredList.forEach(aData => {
        if(aData.parentid) {
            expandedItems.push( hashTable[aData.parentid].id);
            hashTable[aData.id].level=hashTable[aData.parentid].level+1;
            hashTable[aData.parentid].children.push(hashTable[aData.id])
        } 
        else{
            dataTree.push(hashTable[aData.id])
        } 
    });
    const result: TreeInfo = {tree: dataTree, expandedItems: expandedItems}
    return  result;
};

/**
 * Helper function that gets all the immediate children of a node.
 * TODO: Abstract getImmediateChildren and getChild into one function.
 * @param {TreeItemElement[]} nodes The top-level nodes of the tree.
 * @param {string} id The id of the node whose children will be traversed through. 
 * @returns List of ids pertaining to the immediate children of the node.
 */
export const getImmediateChildrenById = (nodes: TreeItemElement[], id: string) => {

    const array: string[] = []

    const getChildren = (nodeItem: TreeItemElement | null) => {
        if (!nodeItem) {
            return []
        }
        array.push(nodeItem.id)
        nodeItem.children?.forEach((node) => {
            array.push(node.id)
        })
        return array
    }

    const getNodeById = (nodes: TreeItemElement[], id: string): TreeItemElement | null => {
        let result: TreeItemElement | null = null
        for (const node of nodes) {
            const array = [node]
            while (array.length > 0) {
                const el = array.pop()
                if (el && el.id.toString() === id.toString()) {
                    return el
                }
                if (el && el.children && el.children.length > 0) {
                    for (const child of el.children) {
                        array.push(child)
                    }
                }
            }
        }
        return result
    }

    return getChildren(getNodeById(nodes, id))

}

export function getChildById(nodes: TreeItemElement[], id: string) {
    let array: string[] = [];

    function getAllChild(nodeItem: TreeItemElement | null) {
        if (nodeItem === null) return [];
        array.push(nodeItem.id);
        if (Array.isArray(nodeItem.children) && nodeItem.children.length > 0) {
            nodeItem.children.forEach((node) => {
            array = [...array, ...getAllChild(node)];
            array = array.filter((v, i) => array.indexOf(v) === i);
            });
        }
        return array;
    }

    function getNodeById(nodes: TreeItemElement[], id: string) {
        let result: TreeItemElement | null = null;
        nodes.forEach((node) => {
            if (node.id === id) {
                result = node;
                return result;
            } else if (Array.isArray(node.children) && node.children.length > 0) {               
                if (!!getNodeById(node.children, id)) {
                    result = getNodeById(node.children, id);
                };
                return result;
            }
        });

        return result;
    }

    return getAllChild(getNodeById(nodes, id));
}

/**
 * Helper function that performs an action on each tree node.
 * @param {TreeItemElement[]|undefined} nodes The top-level nodes of the tree.
 * @param {(x: TreeItemElement, p?: TreeItemElement[]) => void} action Action to execute. 
 * @param {TreeItemElement[]} path optional list of the nodes from the tree root to the current
 * @returns Void.
 */
export function enumerate(nodes: TreeItemElement[]|undefined, action: (x: TreeItemElement, p?: TreeItemElement[]) => void, path?: TreeItemElement[]) {
    nodes?.forEach(x => {
        let currentPath = path?.concat(x) ?? [x];
        enumerate(x.children, action, currentPath);
        action(x, currentPath);
    });
}

/**
 * Extracts and returns a list of unique string IDs from an array of tree item elements.
 *
 * @param {TreeItemElement[] | undefined} nodes - An array of tree item elements or undefined.
 * Each tree item element may contain an `id` property.
 * @returns {string[]} An array of unique string IDs extracted from the provided nodes.
 */
export const getAllIds = (nodes: TreeItemElement[]|undefined): string[] => {
    const ids: string[] = [];
    enumerate(nodes, (node) => {
        if (node && node.id !== undefined && node.id !== null) ids.push(node.id.toString());
    });
    return Array.from(new Set(ids));
};


/**
 * Helper function that rebuilds the tree by removing all the nodes which doesn't satisfy the predicate function.
 * @param {TreeItemElement[]|undefined} nodes The top-level nodes of the tree.
 * @param {(x: TreeItemElement) => boolean} predicate The filter function
 * @returns List of new root nodes.
 */
export function filterNodes(nodes: TreeItemElement[]|undefined, predicate: (x: TreeItemElement) => boolean) {
    const result = nodes?.reduce((acc, x) => {
        let children = filterNodes(x.children, predicate);
        if(predicate(x)) {
            acc.push({
                ...x,
                children,
            });
        } else if(children) {
            acc = [...acc, ...children];
        }

        return acc;
    }, [] as TreeItemElement[]);

    return result;
}

export function MinusSquare(props: SvgIconProps) {
    return (
        <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
            {/* tslint:disable-next-line: max-line-length */}
            <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 11.023h-11.826q-.375 0-.669.281t-.294.682v0q0 .401.294 .682t.669.281h11.826q.375 0 .669-.281t.294-.682v0q0-.401-.294-.682t-.669-.281z" />
        </SvgIcon>
    );
}

export function PlusSquare(props: SvgIconProps) {
    return (
        <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
            {/* tslint:disable-next-line: max-line-length */}
            <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 12.977h-4.923v4.896q0 .401-.281.682t-.682.281v0q-.375 0-.669-.281t-.294-.682v-4.896h-4.923q-.401 0-.682-.294t-.281-.669v0q0-.401.281-.682t.682-.281h4.923v-4.896q0-.401.294-.682t.669-.281v0q.401 0 .682.281t.281.682v4.896h4.923q.401 0 .682.281t.281.682v0q0 .375-.281.669t-.682.294z" />
        </SvgIcon>
    );
}

export function CloseSquare(props: SvgIconProps) {
    return (
        <SvgIcon
            className="close"
            fontSize="inherit"
            style={{ width: 14, height: 14 }}
            {...props}
        >
            {/* tslint:disable-next-line: max-line-length */}
            <path d="M17.485 17.512q-.281.281-.682.281t-.696-.268l-4.12-4.147-4.12 4.147q-.294.268-.696.268t-.682-.281-.281-.682.294-.669l4.12-4.147-4.12-4.147q-.294-.268-.294-.669t.281-.682.682-.281.696 .268l4.12 4.147 4.12-4.147q.294-.268.696-.268t.682.281 .281.669-.294.682l-4.12 4.147 4.12 4.147q.294.268 .294.669t-.281.682zM22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0z" />
        </SvgIcon>
    );
}

export const StyledTreeItem = styled(TreeItem)(({ theme }) => ({
    [`& .${treeItemClasses.iconContainer}`]: {
        '& .close': {
            opacity: 0.3,
        },
    },
    [`& .${treeItemClasses.group}`]: {
        marginLeft: 15,
        paddingLeft: 18,
        borderLeft: `1px solid #D5D8DE`,
    },
    checkbox: {
        "&.MuiCheckbox-root": {
            color: "rgba(81, 185, 201, 0.8)"
        },
        "&.MuiCheckbox-colorSecondary": {
            "&.Mui-checked": {
                color: "rgba(160, 81, 201, 1)"
            }
        }
    }
}));
