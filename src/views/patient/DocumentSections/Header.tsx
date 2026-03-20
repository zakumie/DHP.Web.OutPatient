import { VFC } from "react";
import { View, Text, StyleSheet, Image } from "@react-pdf/renderer";
import moment from "moment";
import { t } from "i18next";

import { getReferrenceTypeValue } from "../../../helpers/GlobalHelper";
import { Reference } from "../../../services/ReferenceService";
import { sharedStyles } from "../sharedStyles";
import configData from "../../../config.json";

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row'
    },
    container: {
        border:"1px solid #C9D6E5",
        borderRadius:"5",
        backgroundColor:"#F6FBFF",
        paddingBottom:10,
    },
    cell: {
        flex: 1,
        minHeight: 30,
        display: 'flex',
        flexDirection: 'row',
        paddingLeft: 10,
        paddingRight: 10,
    },
    cellFull: {
        flex: 1,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignContent: 'flex-end',
        paddingLeft: 10,
        paddingRight: 10,
    },
    topBorder: {
        borderTop: '1px',
        borderTopStyle: 'solid',
    },
    leftBorder: {
        borderLeft: '1px',
        borderLeftStyle: 'solid',
    },
    rightBorder: {
        borderRight: '1px',
        borderRightStyle: 'solid',
    },
    bottomBorder: {
        borderBottom: '1px',
        borderBottomStyle: 'solid',
    },
    logo: {
        width: 200,
    },
    topText: {
        fontSize: 16,
        fontWeight: 'extrabold',
    },
    text: {
        fontSize: 12,
    },
    paddingMedium: {
        padding: 7,
    },
    ptMedium: {
        paddingTop: 7,
    },
    prMedium: {
        paddingRight: 7,
    },
    textRight: {
        textAlign: 'right'
    },
    mbAuto: {
        marginBottom: 'auto',
    },
    progressNoteTitle: {
        fontSize:15,
        fontWeight:"extrabold",
        textAlign:"center",
    },
    textUppercase: {
        textTransform:"uppercase",
    }
});

export const Header: VFC<{references: Reference[], patient?: any, brandLogo?: string}> = ({references, patient, brandLogo}) => {
    const addressModel = (patient?.addressModels && patient?.addressModels.length >= 1) ? patient?.addressModels[0] : undefined;
    const communicationModels:any[] = patient?.communicationModels ? patient?.communicationModels : [];
    const streetDisplay = addressModel ? `${addressModel.street1}${addressModel.street2 ? addressModel.street2 : ''}` : '';
    const cityStateDisplay = addressModel ? `${addressModel.city}, ${getReferrenceTypeValue(references, addressModel.state)} ${addressModel.zip}` : '';    
    function getAgeDisplay (birthdate?: string) {
        let dobDisplay = t('progressnote.labels.dob');
        if (!birthdate)
            return `${dobDisplay}: ${t('global.lables.na')}`;

        const dob = new Date(birthdate);
        const today = new Date();
        const ageDif = today.getTime() - dob.getTime();
        const ageDate = new Date(ageDif);
        const ageDisplay = `${ageDate.getUTCFullYear() - 1970} ${t('progressnote.labels.yearold')}`;
        return `${dobDisplay}: ${moment.utc(dob).local().format(configData.DEFAULT_DATE_FORMAT)}, ${ageDisplay}`;
    }

    function getPreferredPhoneDisplay() {
        if (communicationModels.length === 0)
            return t('progressnote.texts.contactphonenotfound');

        const allPhoneNumbers = communicationModels.filter(item => configData.COMMUNICATIONS.PHONENUMBERREFIDS.includes(item.commTypeRefId));
        if (!allPhoneNumbers || allPhoneNumbers?.length === 0)
            return t('progressnote.texts.contactphonenotfound');

        const firstPreferredNumber = allPhoneNumbers?.find(phone => phone.isPreferredComm === true);        
        return firstPreferredNumber ? firstPreferredNumber.commValue : allPhoneNumbers[0].commValue;
    }

    return (
      <View style={{...sharedStyles.section,...sharedStyles.noBorderBottom}}>
        <View style={{...styles.row,...styles.container}}>
            <View style={{
                ...styles.cellFull
            }}>
                <Image source={brandLogo} style={{...styles.logo, ...styles.paddingMedium}}/>
                <Text style={styles.text}>
                </Text>
            </View>
            <View style={{
                ...styles.cellFull
            }}>
                <Text style={{...styles.topText, ...styles.ptMedium, ...styles.textRight}}>
                    {`${patient?.firstname}${patient?.middlename ? ` ${patient?.middlename}`: ''} ${patient?.lastname}`}
                </Text>
                <Text style={{...styles.text, ...styles.textRight}}>
                    { `${getAgeDisplay(patient?.dob)} ${patient?.admingenderrefid 
                        ? getReferrenceTypeValue(references, patient?.admingenderrefid) 
                        : `(${t('progressnote.labels.gender')} ${t('global.labels.na')})`}` 
                    }
                </Text>
                <Text style={{...styles.text, ...styles.textRight}}>
                    {streetDisplay.trim()}
                    {`\n${cityStateDisplay.trim()}`}
                </Text>
                <Text style={{...styles.text, ...styles.textRight,...styles.mbAuto}}>
                    {getPreferredPhoneDisplay()}
                </Text>
            </View>
        </View>
        <View style={{...sharedStyles.section,...sharedStyles.noBorderBottom}}>
        <Text style={{...styles.progressNoteTitle}}><Text style={{...styles.textUppercase}}>Patient Detail</Text></Text>
        </View>
      </View>
    );
  };
  