// src\pages\Organization\UserRoleManager.tsx
import { CFormLabel, CRow, CCol, CMultiSelect } from "@coreui/react-pro"
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import MultiSelect from "components/multiSelect/MultiSelect"
import { t } from "i18next"
import { memo, useEffect, useState } from "react";
import { Role } from "services/AdministrationService";
import { Organization } from "services/OrganizationService";
import UserRoleFeature from "views/administration/facilityUser/UserRoleFeature";

interface UserRoleManagerProps {
    organization?: Organization,
    roles: Role[],
    onRoleChange?: (s: string[]) => void,
    onFeatureChange?: (s: string[]) => void,
    onEncounterTemplateChange?: (s: string[]) => void,
}

const UserRoleManager = (props: UserRoleManagerProps) => {
    const [roleOptions, setRoleOptions] = useState([] as Option[]);
    const [featureOptions, setFeatureOptions] = useState([] as Option[]);
    const [encounterTemplateOptions, setEncounterTemplateOptions] = useState([] as Option[]);

    const [roleEditVisible, setRoleEditVisible] = useState(false);
    const [roleEditorRoles, setRoleEditorRoles] = useState<Role[]>([]);
    const [roleCategory, setRoleCategory] = useState('0');

    const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
    const [selectedFeatureSubscriptions, setSelectedFeatureSubscriptions] = useState<string[]>([]);
    const [selectedEncounterTemplates, setSelectedEncounterTemplates] = useState<string[]>([]);

    useEffect(() => {
        setRoleEditorRoles(props.roles.filter(x => x.rolecategory === roleCategory));
    }, [roleEditVisible, roleCategory]);

    const onSelectRoleChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString());
        setSelectedRoles(selectedItems);

        props.onRoleChange?.(selectedItems);
    };

    const onSelectFeatureSubscriptionChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString());
        setSelectedFeatureSubscriptions(selectedItems);
        props.onRoleChange?.(selectedItems);
    };

    const onSelectEncounterTemplateChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString());
        setSelectedEncounterTemplates(selectedItems);
        props.onRoleChange?.(selectedItems);
    };

    const handleShowRoleEditor = (roleCategory: string) => {
        const editorRoles = props.roles.filter(x => x.rolecategory === roleCategory);
    }

    useEffect(() => {
        // const roleOptions = roles.map(x => ({ value: x.roleid, text: x.rolename, } as Option));

        const roleOptions = props.roles
            .filter(x => x.rolecategory === '0')
            .map(x => ({ value: x.roleid, text: x.rolename, } as Option));
        const featuresOptions = props.roles
            .filter(x => x.rolecategory === '1')
            .map(x => ({ value: x.roleid, text: x.rolename, } as Option));
        const templatesOptions = props.roles
            .filter(x => x.rolecategory === '2')
            .map(x => ({ value: x.roleid, text: x.rolename, } as Option));

        setRoleOptions(roleOptions);
        setFeatureOptions(featuresOptions);
        setEncounterTemplateOptions(templatesOptions);
    }, [props.roles]);
    return (
    <>
        {roleEditVisible &&
        <UserRoleFeature
            onReload={() => {}}
            handelEditRoleClose={() => setRoleEditVisible(false)}
            organizationName={props.organization?.name ?? ''}
            categoryRoleId={roleCategory}
            roles={roleEditorRoles} 
        />
        }
        <CFormLabel 
            onClick={() => {
                setRoleEditVisible(true);
                setRoleCategory('0');
            }}
            // }}
            style={{ 
                color: "#1483b3", 
                cursor: "pointer" }}>
            {t('usermanager.labels.roles')} *</CFormLabel>

        <CRow className="mb-3">
            <CCol md={12}>
                <CMultiSelect 
                    key={`roles${roleOptions.length}`} 
                    className="app-form-input" 
                    onChange={onSelectRoleChange} 
                    id="rolesMultiSelect" 
                    placeholder={t('global.multiselect.placeholder')} 
                    options={roleOptions} 
                    />
            </CCol>
        </CRow>

        {/* TODO: Consider adding feature selector */}
        <CFormLabel 
            onClick={() => {
                setRoleEditVisible(true);
                setRoleCategory('1');
            }}
            // onClick={() => onRoleCategoryIdChange('1')} 
            style={{ color: "#1483b3", cursor: "pointer" }}
            >{t('usermanager.labels.featuresubscriptions')}</CFormLabel>
        <CRow className="mb-3">
            <CCol md={12}>
                <CMultiSelect 
                    key={`features${featureOptions.length}`} 
                    className="app-form-input" 
                    onChange={onSelectFeatureSubscriptionChange} 
                    id="featureSubscriptionsMultiSelect" 
                    placeholder={t('global.multiselect.placeholder')} 
                    // options={componentState.featureSubscriptionOptions} 
                    options={featureOptions}
                    />
            </CCol>
        </CRow>

        {/* Encounter Selector */}
        <CRow className="mb-3">
            <CCol md={12} className="pt-3 pb-3">
                <div className="multiselect-form-container">
                    <CFormLabel 
                        onClick={() => {
                            setRoleEditVisible(true);
                            setRoleCategory('2');
                        }}
                        className="col-sm-4 col-form-label"
                        >{t('organizationmanager.labels.encountertemplates')}</CFormLabel>
                    <MultiSelect 
                        autoFocusSearch 
                        key={`templates${encounterTemplateOptions.length}`} 
                        className="app-form-input encounterTemplates-multi-select" 
                        onChange={onSelectEncounterTemplateChange} 
                        // onChange={() => {}} 
                        id="encounterTemplatesMultiSelect" 
                        placeholder={t('global.multiselect.placeholder')} 
                        // options={componentState.encounterTemplateOptions} 
                        options={encounterTemplateOptions} 
                        />
                </div>
            </CCol>
        </CRow>
        {/* // Encounter Selector */}
    </>
    );
}

export default UserRoleManager;
// export default memo(UserRoleManager);