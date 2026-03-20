import { VFC } from "react";
import { View, Text } from "@react-pdf/renderer";
import { sharedStyles } from "../sharedStyles";
import configData from '../../../config.json';
import { getReferrenceTypeValue,getReferrenceTypeText } from "../../../helpers/GlobalHelper";
import { t } from "i18next";
import moment from "moment";
export const Demographics: VFC<{patient:any,references:any}> = ({ patient, references }) => {    
    function getAgeDisplay (birthdate?: string) {
        if (!birthdate)
            return '';
        const dob = new Date(birthdate);
        return `${moment.utc(dob).local().format(configData.DEFAULT_DATE_FORMAT)}`;
    }

    return (
        <View style={sharedStyles.section}>
            <Text style={sharedStyles.sectionTitle}>Demographics:</Text>
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.row}}>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={sharedStyles.sectionItemLabel}>{t('patient.dataSource')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient.datasource}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.firstName')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient.firstname}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.lastName')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient.lastname}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.middleName')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient.middlename}</Text>
                </Text>
            </View>
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.row}}>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={sharedStyles.sectionItemLabel}>{t('patient.detail.prefix')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references,patient?.prefixrefid)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.suffix')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references, patient?.suffixrefid)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.dateOfBirth')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getAgeDisplay(patient?.dob)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.ssn')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient.ssn}</Text>
                </Text>
            </View>
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.row}}>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={sharedStyles.sectionItemLabel}>{t('patient.detail.billingFirstName')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.billingFirstName}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.billingLastName')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.billingLastName}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.billingMiddleName')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.billingMiddleName}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.adminsitrativeGender')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references, patient?.admingenderrefid)}</Text>
                </Text>
            </View>
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.row,...sharedStyles.marginTop5,...sharedStyles.borderBottom}}>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={sharedStyles.sectionItemLabel}>{t('patient.detail.mbi')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.mbi}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.medicaid')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle,...sharedStyles.medicaidNumber}}>{patient?.medicaidNumber}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.billingdob')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getAgeDisplay(patient?.billingDob)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}></Text>
            </View>
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.row}}>
                <Text style={{...sharedStyles.demographicItemContainer3Col,...sharedStyles.row}}>
                    <Text style={sharedStyles.sectionItemLabel}>{t('patient.detail.preferredName')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.preferredname}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.previousName')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.previousname}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.motherMaidenName')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.mothermaidenname}</Text>
                </Text>
            </View>
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.row}}>
                <Text style={{...sharedStyles.demographicItemContainer3Col,...sharedStyles.row}}>
                    <Text style={sharedStyles.sectionItemLabel}>{t('patient.detail.genderAtBirth')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references,patient?.genderatbirthrefid)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.genderIdentity')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references,patient?.genderidentityrefid)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.sexualOrientation')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references,patient?.sexualorientationrefid)}</Text>
                </Text>
            </View>
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.row}}>
                <Text style={{...sharedStyles.demographicItemContainer3Col,...sharedStyles.row}}>
                    <Text style={sharedStyles.sectionItemLabel}>{t('patient.detail.race')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.race}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.ethnicity')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references,patient?.ethnicityrefid)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col,...sharedStyles.row}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.dateOfDeath')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getAgeDisplay(patient?.dod)}</Text>
                </Text>
            </View>
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.row}}>
                <Text style={{...sharedStyles.demographicItemContainer3Col,...sharedStyles.row}}>
                    <Text style={sharedStyles.sectionItemLabel}>{t('patient.detail.maritalStatus')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references,patient?.maritalstatusrefid)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.employmentStatus')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references,patient?.employmentstatusrefid)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.militaryStatus')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references,patient?.millitarystatusrefid)}</Text>
                </Text>
            </View>
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.row}}>
                <Text style={{...sharedStyles.demographicItemContainer3Col,...sharedStyles.row}}>
                    <Text style={sharedStyles.sectionItemLabel}>{t('patient.detail.languagePreferred')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeText(references,patient?.languagepreferredrefid)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.languageProficiency')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references,patient?.languageproficiencyrefid)}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.languageTranslator')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.languagetranslator == true ? 'Yes' : 'No'}</Text>
                </Text>
            </View>            
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.marginTop5,...sharedStyles.row}}>                
                <Text style={{...sharedStyles.sectionItemTitle}}>{t('patient.npi.primaryCareProvider')}</Text>                
            </View>
            <View style={{...sharedStyles.sectionItemLeft,...sharedStyles.row}}>
                <Text style={{...sharedStyles.demographicItemContainer3Col,...sharedStyles.row}}>
                    <Text style={sharedStyles.sectionItemLabel}>{t('patient.npi.grid.npi')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.pcpnpi}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.npi.grid.name')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.pcpname}</Text>
                </Text>
                <Text style={{...sharedStyles.demographicItemContainer3Col}}>
                    <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.npi.grid.phone')}: </Text>
                    <Text style={{...sharedStyles.sectionItemTitle}}>{patient?.pcpphonenumber}</Text>
                </Text>
            </View>
        </View>
    );
};