import { CButton, CCard, CCardBody, CFormInput, CFormSelect, CLoadingButton, CTooltip } from '@coreui/react-pro';
import { useMultiState } from 'hooks/useMultiState';
import OrganizationService, { WaystarNPIModel } from 'services/OrganizationService';
import Grid from "../../../components/grid/Grid";
import AddIcon from '@mui/icons-material/Add';
import { SelectOption } from 'components/form/SelectControl';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useService } from 'contexts/ServicesContext';
import ReferenceService from 'services/ReferenceService';
import { getReferencesSelectOptionByType } from 'helpers/GlobalHelper';
import configData from '../../../config.json'
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { DeleteModal } from 'components/modals/DeleteModal';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { Severity } from 'components/notifications/GeneralSnackBar';

interface WaystarNPITabProps {
    orgId: string;
}

function WaystarNPITab({ orgId }: WaystarNPITabProps) { 
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const initialState = {
        waystarNPIConfig: [] as WaystarNPIModel[],
        creatingProviderGroup: null as WaystarNPIModel | null,
        isNew: false,
        waystarProviderGroup: '',
        taxId: '',
        waystarNPINumber: '',
        npi:'',
        selectedState: '',
        userName: '',
        states: [] as SelectOption[],
        isLoading: false,
        deleteVisible: false,
        selectedWaystarProviderGroupId: '',
        editingProviderGroupId: null as string | null,
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const orgService = useService(OrganizationService);
    const refService = useService(ReferenceService);

    const columns = [
        { key: 'state', label: 'State *' , filter: false, sorter: false },
        { key: 'waystarProviderGroup', label: 'Waystar Provider Group *', filter: false, sorter: false },
        { key: 'tax', label: 'Tax ID', filter: false, sorter: false },
        { key: 'npi', label: 'NPI', filter: false, sorter: false },
        { key: 'waystarNPINumber', label: 'Waystar NPI *', filter: false, sorter: false },
        { key: 'userName', label: 'Waystar User Name *', filter: false, sorter: false },
        { key: 'show_details', label: '', filter: false, sorter: false }
    ]

    const fetchData = async () => {
        handleIndividualChange(true, "isLoading");
        const providerGroups = await orgService.GetWaystarProviderGroup(orgId);
        handleMultipleChange({
             waystarNPIConfig: providerGroups.map(item => ({ ...item, isNew: false })),
             isLoading: false
        })
    }

    useEffect(() => {
        fetchData();
    }, [orgId]);

    useEffect(() => {
        (async () => {
            const references = await refService.GetReferences();
            const stateOptions = getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.STATES);
            handleIndividualChange([{ label: '', value: '' }, ...stateOptions], 'states');
        })()
    }, [orgId])

    const refreshState = () => {
        handleMultipleChange({
            isNew: false,
            creatingProviderGroup: null,
            waystarProviderGroup: '',
            taxId: '',
            waystarNPINumber: '',
            npi: '',
            selectedState: '',
            userName: '',
            editingProviderGroupId: null,
        })
    }

    const handleClickSubmit = async () => {
        if (componentState.waystarProviderGroup.trim() === '' || componentState.waystarNPINumber.trim() === '' || componentState.selectedState.trim() === '' || componentState.userName.trim() === '') {
            globalInfo?.setSeverityType(Severity.Error);
            globalInfo?.setNotificationMessage(componentState.isNew ? t('organizationmanager.waystar.notifications.createValidation') : t('organizationmanager.waystar.notifications.updateValidation'));
            return;
        }

        handleIndividualChange(true, "isLoading");
        const request: WaystarNPIModel = {
            id: componentState.editingProviderGroupId ?? null,
            waystarProviderGroup: componentState.waystarProviderGroup,
            orgId: orgId,
            stateRefId: Number(componentState.selectedState),
            tax: componentState.taxId,
            waystarNPINumber: componentState.waystarNPINumber,
            npi: componentState.npi,
            userName: componentState.userName,
        };
        const result = await orgService.SaveWaystarProviderGroup(request);
        if (result.succeeded) {
            globalInfo?.setSeverityType(Severity.Success);
            globalInfo?.setNotificationMessage(componentState.isNew ? t('organizationmanager.waystar.notifications.createSuccess') : t('organizationmanager.waystar.notifications.updateSuccess'));
            await fetchData();
        } else {
            globalInfo?.setSeverityType(Severity.Error);
            globalInfo?.setNotificationMessage(result.errors.map(e => e.description).join(', '));
        }
        handleIndividualChange(false, 'isLoading')
        refreshState();
    };

    const handleEditingItem = (item: WaystarNPIModel) => {
        handleMultipleChange({
            editingProviderGroupId: item.id,
            waystarProviderGroup: item.waystarProviderGroup,
            taxId: item.tax ?? "",
            waystarNPINumber: item.waystarNPINumber,
            userName: item.userName ?? "",
            npi: item.npi ?? "",
            selectedState: item.stateRefId.toString()
        });
    }

    const handleDeleteItem = (item: WaystarNPIModel) => {
        handleMultipleChange({
            selectedWaystarProviderGroupId: item.id ?? "",
            deleteVisible: true,
        })
    }

    const isRowInEditMode = (item: WaystarNPIModel) => {
        return (componentState.isNew && item.isNew) ||
            (componentState.editingProviderGroupId === item.id);
    }

    const scopedColumns = {
        state: (item: WaystarNPIModel) => {
             if (isRowInEditMode(item)) {
                 return <td>
                     <CFormSelect
                         key={componentState.selectedState}
                         options={componentState.states}
                         onChange={e => handleIndividualChange(e.target.value, 'selectedState')}
                         value={componentState.selectedState}
                     />
                 </td>
            }
            return <td>{componentState.states.find(x => x.value === item.stateRefId.toString())?.label}</td>
        },
        waystarProviderGroup: (item: WaystarNPIModel) => {
            if (isRowInEditMode(item)) {
                return <td>
                    <CFormInput
                        type='text'
                        value={componentState.waystarProviderGroup}
                        onChange={e => handleIndividualChange(e.target.value, 'waystarProviderGroup')}
                    />
                </td>
            }
            return <td>{item.waystarProviderGroup}</td>
        },
        tax: (item: WaystarNPIModel) => {
            if (isRowInEditMode(item)) {
                return <td>
                    <CFormInput
                        type='text'
                        value={componentState.taxId}
                        onChange={e => handleIndividualChange(e.target.value, 'taxId')}
                    />
                </td>
            } 
            return <td>{item.tax ?? ""}</td>
        },
        npi: (item: WaystarNPIModel) => {
             if (isRowInEditMode(item)) {
                return <td>
                    <CFormInput
                        type='text'
                        value={componentState.npi}
                        onChange={e => handleIndividualChange(e.target.value, 'npi')}
                    />
                </td>
            }
            return <td>{item.npi ?? ""}</td>
        },
        waystarNPINumber: (item: WaystarNPIModel) => {
             if (isRowInEditMode(item)) {
                return <td>
                    <CFormInput
                        type='text'
                        value={componentState.waystarNPINumber}
                        required 
                        onChange={e => handleIndividualChange(e.target.value, 'waystarNPINumber')}
                    />
                </td>
            }
            return <td>{item.waystarNPINumber}</td>
        },
        userName: (item: WaystarNPIModel) => {
             if (isRowInEditMode(item)) {
                return <td>
                    <CFormInput
                        type='text'
                        value={componentState.userName}
                        required 
                        onChange={e => handleIndividualChange(e.target.value, 'userName')}
                    />
                </td>
            }
            return <td>{item.userName}</td>
        },
        show_details: (item: WaystarNPIModel) => {
            if (isRowInEditMode(item)) {
                return <td>
                    <div className="d-flex align-items-center" style={{ height: '32px' }}>
                        <CLoadingButton
                            className="d-flex btn-main ms-auto align-items-center"
                            type="button"
                            onClick={handleClickSubmit}
                            loading={componentState.isLoading}
                        >
                            Save
                        </CLoadingButton>
                        <div className="d-flex ms-auto cursor-pointer" onClick={refreshState}>
                            <CloseIcon color="error" />
                        </div>
                    </div>
                </td>
            }
            return <td>
                <div className="d-flex align-items-center" style={{ height: '25px' }}>
                    <CTooltip content={t('organizationmanager.waystar.tooltips.edit')}>
                        <div
                            className={`d-flex ms-auto cursor-pointer ${componentState.isNew ? 'disabled-icon' : ''}`}
                            onClick={() => !componentState.isNew && handleEditingItem(item)}
                            style={{
                                opacity: componentState.isNew ? 0.5 : 1,
                                pointerEvents: componentState.isNew ? 'none' : 'auto'
                            }}
                        >
                            <EditIcon />
                        </div>
                    </CTooltip>
                    <CTooltip content={t('organizationmanager.waystar.tooltips.delete')}>
                        <div
                            className={`d-flex ms-auto cursor-pointer ${componentState.isNew ? 'disabled-icon' : ''}`}
                            onClick={() => !componentState.isNew && handleDeleteItem(item)}
                            style={{
                                opacity: componentState.isNew ? 0.5 : 1,
                                pointerEvents: componentState.isNew ? 'none' : 'auto'
                            }}
                        >
                            <DeleteIcon color="error" />
                        </div>
                    </CTooltip>
                </div>
            </td>
        }
    }

    const handleAddNew = () => {
        const newProviderGroup: WaystarNPIModel = {
            waystarProviderGroup: '',
            tax: '',
            orgId: orgId,
            waystarNPINumber: '',
            npi: '',
            stateRefId: 0,
            userName: '',
            isNew: true
        };
        handleMultipleChange({
            creatingProviderGroup: newProviderGroup,
            isNew: true
        })
    }


    return (
        <>
            <CCard className='waystar-provider-group-container'>
                <CCardBody>
                    <CButton disabled={componentState.isNew || componentState.editingProviderGroupId !== null} className="btn-main-default mb-2" type="button" onClick={handleAddNew}><AddIcon style={{ color: '#1483b3' }} /> Add</CButton>
                    <Grid
                        inputClassName="sticky-header"
                        striped={false}
                        sortingColumn="rolename"
                        sortingDirection="asc"
                        loading={componentState.isLoading}
                        columns={columns}
                        scopedColumns={scopedColumns}
                        items={componentState.creatingProviderGroup ? [componentState.creatingProviderGroup, ...componentState.waystarNPIConfig] : componentState.waystarNPIConfig}
                        pagination={false}
                    />
                </CCardBody>
            </CCard>

            <DeleteModal
                deleteFunction={() => orgService.DeleteWaystarProviderGroup(componentState.selectedWaystarProviderGroupId)}
                callback={async() => fetchData()}
                deleteText={t('organizationmanager.waystar.modal.deleteText')}
                deleteTitle={t('organizationmanager.waystar.modal.deleteTitle')}
                notificationMessage={t('organizationmanager.waystar.modal.deleteSuccess')}
                handleVisible={(bool: boolean) => handleIndividualChange(bool, "deleteVisible")}
                visible={componentState.deleteVisible}
                itemToDelete={componentState.selectedWaystarProviderGroupId}
            />
        </>
    )
}

export default WaystarNPITab