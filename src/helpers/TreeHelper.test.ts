import { equal } from "assert";
import { enumerate, filterNodes, TreeItemElement } from "./TreeHelper";

describe('TreeHelper', () => {
    function buildTree(s: string): TreeItemElement {
        const def: Pick<TreeItemElement, 'level'> = {
            level: 0,
        }
        let root : TreeItemElement = s.split('/').reduceRight((acc: TreeItemElement|null, x) => {
            let r = {
                ...def,
                id: (acc?.level ?? 0).toString(),
                item: x,
                children: acc == null ? [] : [acc],
            }
            return r;
        }, null)!;

        return root;
    }

    function printTree(nodes: TreeItemElement[]|undefined, s: string = ''): string {
        enumerate(nodes, x => s = (x.item ?? '') + s);

        return s;
    }

    // it('healthcheck', () => {

    //     const predicate = (x: TreeItemElement) => x.item === 'a' || x.item === 'd';

    //     let root = buildTree('a/b/b/c');
    //     let ppp = printTree([root]);
    //     equal(ppp, 'abbc');

    //     equal(root.item, 'a');
    //     equal(root.children?.length, 1);
    //     let processed = filterNodes([root], predicate);
    //     equal(processed?.length, 1);
    //     equal(processed?.[0].item, 'a');
    //     equal(root.children?.length, 1);

    //     let s = printTree(processed);
    //     equal(s, 'a');

    //     root = buildTree('d/a/c/b');
    //     s = printTree(filterNodes([root], predicate));
    //     equal(s, 'da');

    //     root = buildTree('b/c/c/c');
    //     s = printTree(filterNodes([root], predicate));
    //     equal(s, '');

    //     root = buildTree('b/b/b/b');
    //     s = printTree(filterNodes([root], predicate));
    //     equal(s, '');

    //     root = buildTree('a/b/a/b');
    //     s = printTree(filterNodes([root], predicate));
    //     equal(s, 'aba');

    //     root = buildTree('a/d/a/c/b/a/d');
    //     s = printTree(filterNodes([root], predicate));
    //     equal(s, 'adacbad');
    // });

    it('filter nodes 2', () => {

        const predicate = (x: TreeItemElement) => x.item === 'a' || x.item === 'd';

        let root = buildTree('a/b/b/c');
        let ppp = printTree([root]);
        equal(ppp, 'abbc');

        equal(root.item, 'a');
        equal(root.children?.length, 1);
        let processed = filterNodes([root], predicate);
        equal(processed?.length, 1);
        equal(processed?.[0].item, 'a');
        equal(root.children?.length, 1);

        let s = printTree(processed);
        equal(s, 'a');

        root = buildTree('d/a/c/b');
        s = printTree(filterNodes([root], predicate));
        equal(s, 'da');

        root = buildTree('b/c/c/c');
        s = printTree(filterNodes([root], predicate));
        equal(s, '');

        root = buildTree('b/b/b/b');
        s = printTree(filterNodes([root], predicate));
        equal(s, '');

        root = buildTree('a/b/a/b');
        s = printTree(filterNodes([root], predicate));
        equal(s, 'aa');

        root = buildTree('a/d/a/c/b/a/d');
        s = printTree(filterNodes([root], predicate));
        equal(s, 'adaad');

        root = buildTree('b/c/b/a/d/a/c/b/a/d');
        s = printTree(filterNodes([root], predicate));
        equal(s, 'adaad');
    });
});