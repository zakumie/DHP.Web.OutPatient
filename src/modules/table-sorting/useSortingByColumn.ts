import { useState } from 'react';

export type TSortOrder = 'asc' | 'desc' | 'none';
export type TSortQuery = {
    key: string;
    order: TSortOrder;
}

const sortOrderSequence:TSortOrder[] = ['asc', 'desc', 'none'];

export const useSortingByColumn = ({key, order}:TSortQuery):{
    sort: TSortQuery,
    onSort: (key:string, order?:TSortOrder) => void
} => {
    const [sort, setSort] = useState<TSortQuery>({key, order}); 

    const onSort = (key:string, order:TSortOrder = 'asc') => {
        setSort((prevSort:TSortQuery) => {
            if(key === prevSort.key) {
                // toggle the order if the same search key (column)
                const orderIndex = sortOrderSequence.indexOf(prevSort.order as TSortOrder);
                const nextOrderIndex = orderIndex + 1 > sortOrderSequence.length - 1 ? 0 : orderIndex + 1;
                const nextOrder = sortOrderSequence[nextOrderIndex];
                return {...prevSort, order: nextOrder}
            } else {
                return { key, order }
            }
        });
    }

    return { sort, onSort }
}