import { CButton, CCard, CCardBody, CCol, CRow } from "@coreui/react-pro";
import AddIcon from '@mui/icons-material/Add';
import { t } from "i18next";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import NewTagModal from "views/tag/NewTagModal";
import { TagModel, tagService } from "services/TagService";
import Grid from "../../components/grid/Grid";
import { useMultiState } from "hooks/useMultiState";
import ActionButton from "components/buttons/ActionButton";
import EditIcon from '@mui/icons-material/Edit';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import EditTagModal from "views/tag/EditTagModal";
import { useEffect } from "react";

export default function TagManager() {
    const user = useSelector((state: RootState) => state.auth.user);

    const initialState = {
        isLoaded: false,
        data: [] as TagModel[],
        selectedTag: {} as TagModel,
        selectedTagDelete: {} as TagModel,
        isShowCreateModel: false,
        isShowEditModel: false,
        isShowDeleteModel: false,
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);
    const columns = [
        { key: 'tagName', label: t('tagmanager.labels.tagname'), filter: true, sorter: true, _style: { width: '68%' } },
        { key: 'backgroundColor', label: t('tagmanager.labels.backgroundColor'), filter: false, sorter: false, _style: { width: '10%' } },
        { key: 'textColor', label: t('tagmanager.labels.textColor'), filter: false, sorter: false, _style: { width: '10%' } },
        { key: 'actions', label: t('global.grids.header.actions'), filter: false, sorter: false, _style: { width: '12%' }}
    ]
    const scopedColumns = {
        regionName: (item: TagModel) => { return <td>{(item.tagName ?? "")}</td> },
        backgroundColor: (item: TagModel) => { return <td><input type="color" disabled={true} value={item.backgroundColor} style={{height: 20}}></input></td> },
        textColor: (item: TagModel) => { return <td><input type="color" disabled={true} value={item.textColor} style={{height: 20}}></input></td> },
        actions: (item: TagModel) => { return getActions(item); }
    };
    useEffect(()=>{
        loadListTags();
    }, [])

    const handleModelClose = (isFectchData: boolean = false) =>{
        if(isFectchData){
            loadListTags();
        }
        handleMultipleChange({
            isShowCreateModel: false,
            isShowEditModel: false,
            isShowDeleteModel: false,
            selectedTag: {} as TagModel,
            selectedTagDelete: {} as TagModel,
        })
    }

    const loadListTags = async () =>{
        handleIndividualChange(false, "isLoaded");
        const items = await tagService.getListTag(user.orgid);
        handleIndividualChange(items, "data");
        handleIndividualChange(true, "isLoaded");
    }

    const handleDeactiveTag = async (item: TagModel) => {
        const data = {
            id: item.id,
            tagName: item.tagName,
            physicianGroupId: item.physicianGroupId,
            backgroundColor: item.backgroundColor,
            textColor: item.textColor,
            isDisable: !item.isDisable
        }
        const response = await tagService.editTag(data);
        if (response.succeeded){
            loadListTags();
        }
    }

    const getActions = (item: TagModel) => {
        return (
            <>
                <td className="py-2">
                    <table>
                        <tbody>
                            <tr>
                                <td>
                                    <ActionButton
                                        onClick={() => handleMultipleChange({selectedTag: {...item}, isShowEditModel: true})}
                                        color="primary" 
                                        isOutline
                                        inputClassName="app-edit-btn me-1"
                                        text={t('global.buttons.text.edit')}
                                        icon={<EditIcon />}
                                    />
                                    <ActionButton
                                        inputClassName={`${item.isDisable ? "btn-main-outline" : "app-delete-btn"} ms-1`} 
                                        onClick={() => handleDeactiveTag(item)}
                                        text={t(`usermanager.buttons.text.${item.isDisable ? 'activate' : 'deactivate'}`)}
                                        tooltipText={t(`usermanager.buttons.tooltips.${item.isDisable ? 'activate' : 'deactivate'}`)} 
                                        icon={user.locked ? <CheckOutlinedIcon /> : <CloseOutlinedIcon />}
                                    />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </>
        )
    }
    return(
        <CCard className="min-vh-100-calc tab-container-height">
            <CCardBody>
            <CRow className="mt-1">
                        <CCol md={12} className="d-flex justify-content-between">
                            <CButton className="btn-main-default" type="button" onClick={() => handleIndividualChange(true, "isShowCreateModel")}><AddIcon style={{color: '#1483b3'}} /> {t('tagmanager.buttons.text.newtag')}</CButton>
                        </CCol>
                    </CRow>
                    <Grid inputClassName="sticky-header" 
                          sortingColumn="name" 
                          sortingDirection="asc" 
                          loading={!componentState.isLoaded} 
                          columns={columns} 
                          scopedColumns={scopedColumns} 
                          items={componentState.data} 
                          pagination={false}
                          columnSorter={true}
                    />
                    <NewTagModal onClose={handleModelClose} visible={componentState.isShowCreateModel} physicianGroupId={user.orgid}></NewTagModal>
                    <EditTagModal onClose={handleModelClose} visible={componentState.isShowEditModel} tag={componentState.selectedTag}></EditTagModal>
            </CCardBody>
        </CCard>
    )
}