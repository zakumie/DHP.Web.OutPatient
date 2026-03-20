import { useEffect } from 'react'
import { VFC } from "react";
import { View, Text } from "@react-pdf/renderer";
import { sharedStyles } from "../sharedStyles";
import configData from '../../../config.json';
import { getReferrenceTypeValue,getReferrenceTypeText } from "../../../helpers/GlobalHelper";
import { t } from "i18next";
import moment from "moment";
import PersonService from '../../../services/PersonService'
import { useMultiState } from '../../../hooks/useMultiState';
import { getAddressStateText, getAddressTypeText, getCity, getEmail, getEmailTypeText, getPhoneNumber, getPhoneTypeText, getStreet1, getStreet2, getZip } from '../../../helpers/PatientHelper';
export const PreviewContact: VFC<{patient:any,references:any}> = ({ patient, references }) => {
    const personService = new PersonService()
    const initialPatientContactState  = {
        contacts: [] as any[]
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialPatientContactState)
    useEffect(() => {        
        personService.getContactByPerson(patient.id).then((response) => {     
            const data = response.data.filter((contact: any) => contact.isDeleted !== true);  
            handleIndividualChange(data, "contacts")
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[]);
    function getAgeDisplay (birthdate?: string) {
        if (!birthdate)
            return '';
        const dob = new Date(birthdate);
        return `${moment.utc(dob).local().format(configData.DEFAULT_DATE_FORMAT)}`;
    }
    const getPreferredCommunicationText = (item: any) => getReferrenceTypeValue(references,item.contactPersonModel.preferredcommrefid);
    return (
        <View style={sharedStyles.lastSection}>
            <Text style={sharedStyles.sectionTitle}>Patient Contact:</Text>
            {
                componentState.contacts.map((contact, index) => {
                    return (
                        <View key={`contact-row-view-${index}`} style={{ ...sharedStyles.row, ...sharedStyles.previewContactContainer }}>
                            <View style={{...sharedStyles.sectionItemLeft}}>
                                <View style={{...sharedStyles.row}}>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.firstName')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{contact.contactPersonModel.firstname}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.lastName')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{contact.contactPersonModel.lastname}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.middleName')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{contact.contactPersonModel.middlename}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={sharedStyles.sectionItemLabel}>{t('patient.contact.relationshipToPatient')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{getReferrenceTypeValue(references,contact.relToPatientRefId)}</Text>
                                    </Text>
                                </View>
                                <View style={{...sharedStyles.row,...sharedStyles.borderBottom,...sharedStyles.paddingBottom}}>                                
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.contact.isEmergencyContact')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{contact.isEmergencyContact == true ? 'Yes' : 'No'}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.contact.isGuarantor')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{contact.isGuarantor == true ? 'Yes' : 'No'}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.detail.dateOfBirth')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{getAgeDisplay(contact.contactPersonModel.dob)}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>                                    
                                    </Text>
                                </View>
                                <View style={{...sharedStyles.row,...sharedStyles.marginTop10,...sharedStyles.borderBottom,...sharedStyles.paddingBottom}}>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.communication.phoneType')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getPhoneTypeText(contact.contactPersonModel.communicationModels, references)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.communication.phoneNumber')}</Text>
                                        <Text style={sharedStyles.sectionItemText}>{getPhoneNumber(contact.contactPersonModel.communicationModels)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.communication.emailType')}</Text>
                                        <Text style={sharedStyles.sectionItemText}>{getEmailTypeText(contact.contactPersonModel.communicationModels,references)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.communication.emailAddress')}</Text>
                                        <Text style={sharedStyles.sectionItemText}>{getEmail(contact.contactPersonModel.communicationModels)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer,...sharedStyles.contactPreferredCommunication}}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.communication.preferredCommunication')}</Text>
                                        <Text style={sharedStyles.sectionItemText}>{getPreferredCommunicationText(contact)}</Text>
                                    </View>
                                </View>
                                <View style={{...sharedStyles.row,...sharedStyles.marginTop10,...sharedStyles.paddingBottom}}>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.addressType')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getAddressTypeText(contact.contactPersonModel.addressModels, references)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.addressLine1')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getStreet1(contact.contactPersonModel.addressModels)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.addressLine2')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getStreet2(contact.contactPersonModel.addressModels)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.city')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getCity(contact.contactPersonModel.addressModels)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer50 }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.state')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getAddressStateText(contact.contactPersonModel.addressModels,references)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer50 }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.zip')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getZip(contact.contactPersonModel.addressModels)}</Text>
                                    </View>
                                </View>
                            </View>                            
                        </View>
                    )
                })
            }
            {/* <View style={{ ...sharedStyles.row, ...sharedStyles.addressList }}>
            {
                componentState.contacts.map((contact, index) => {
                    return (
                        <View key={`communication-row-view-${index}`} style={{ ...sharedStyles.columns, ...sharedStyles.previewAddressContainer }}>
                            <Text style={{...sharedStyles.sectionItemTitle,...sharedStyles.addressType}}>{getReferrenceTypeValue(references, communication.commTypeRefId)}</Text>                            
                            <Text style={sharedStyles.sectionItemText}>{contact.commValue}</Text>  
                            <Text style={sharedStyles.sectionItemText}>Is Preferred Communication: {communication.isPreferredComm ? 'Yes':'No'}</Text>
                        </View>
                    )
                })
            }
            </View> */}
        </View>
    );
};