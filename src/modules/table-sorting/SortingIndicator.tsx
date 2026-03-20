import ImportExportIcon from '@mui/icons-material/ImportExport';
import NorthIcon from '@mui/icons-material/North';
import SouthIcon from '@mui/icons-material/South';
import { TSortQuery } from './useSortingByColumn';

type TSortingIndicator = {
    displayKey: string;
    sort: TSortQuery;
}

const SortingIndicator = ({displayKey, sort}:TSortingIndicator) => {
    if(sort.key !== displayKey || sort.order === 'none') {
        return <span><ImportExportIcon sx={{ fontSize: 16 }}/></span>
    }
    return (
        <span>
            {sort.order === 'asc' ? <NorthIcon sx={{ fontSize: 16 }} /> : <SouthIcon sx={{ fontSize: 16 }} />}
        </span>
    )
}

export default SortingIndicator;
