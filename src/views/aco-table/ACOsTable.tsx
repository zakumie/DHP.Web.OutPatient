import { CButton, CCardBody, CCardHeader, CFormSelect } from '@coreui/react-pro';
import { SelectOption } from 'components/form/SelectControl';
import Grid from 'components/grid/Grid';
import Headline from 'components/headline/Headline';
import { getRecentYears } from 'helpers/OrganizationHelper';
import { useTranslation } from 'react-i18next';
import { Organization } from 'services/OrganizationService';


interface AvailableACOsTableProps {
    items: Organization[];
    headerTitle: string;
    loading: boolean;
    selectedYear?: string;
    vbcs?: SelectOption[];
    selectedVBC?: number;
    onSelectedVBC?: (value: number) => void;
    onSelectedYear?: (year: string) => void;
    onAssignedChange: (assignedACOs: Organization[]) => void;
    onSave?: () => void;
}

function ACOsTable({
    items,
    headerTitle,
    loading,
    selectedYear,
    vbcs,
    selectedVBC,
    onSelectedVBC,
    onSelectedYear,
    onAssignedChange,
    onSave
}: AvailableACOsTableProps) {
    const { t } = useTranslation();
    const columns = [
        { key: 'name', label: t('organizationmanager.aco.table.acoName'), _style: { width: '95%' } },
    ];
    const scopedColumns = {
        name: (item: any) => {
            return <td>{item.name ?? ""}</td>
        },
    }

    return (
        <>
            <CCardHeader className="position-relative p-0 border-0">
                <Headline title={headerTitle}>
                    <div className="position-absolute end-0 me-3 d-flex" >
                        {
                            onSelectedVBC && <CFormSelect value={selectedVBC}
                                onChange={(e) => onSelectedVBC(Number(e.target.value))}
                                className="me-2"
                                style={{ width: '80px' }}
                                options={vbcs}
                            />
                        }
                        {onSelectedYear && <CFormSelect
                            onChange={e => onSelectedYear(e.target.value)}
                            value={selectedYear}
                            options={getRecentYears()}
                        />}
                        {
                            onSave && <CButton className="app-primary-btn float-end ms-2" onClick={onSave}>
                                {t('global.buttons.text.update')}
                            </CButton>
                        }
                    </div>
                </Headline>
            </CCardHeader>
            <CCardBody className={`card overflow-aco-table`}>
                <Grid
                    inputClassName={`table-cqm-facility sticky-header `}
                    loading={loading}
                    sortingColumn=''
                    sortingDirection={0}
                    columns={columns}
                    items={items}
                    itemsPerPage={items.length}
                    onSelectedItemsChange={(items) => onAssignedChange(items as Organization[])}
                    scopedColumns={scopedColumns}
                    pagination={false}
                />

            </CCardBody>
        </>
    )
}

export default ACOsTable