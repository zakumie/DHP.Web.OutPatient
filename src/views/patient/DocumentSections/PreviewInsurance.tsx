import { useEffect } from 'react'
import { VFC } from "react";
import { View, Text } from "@react-pdf/renderer";
import { sharedStyles } from "../sharedStyles";
import configData from '../../../config.json';
import { getReferrenceTypeValue, getReferencesSelectOptionByType, getReferenceTypeId } from "../../../helpers/GlobalHelper";
import { t } from "i18next";
import moment from "moment";
import PersonService from '../../../services/PersonService'
import { useMultiState } from '../../../hooks/useMultiState';
import {getAddressStateText, getAddressTypeText, getCity, getEmail, getEmailTypeText, getPhoneNumber, getPhoneTypeText, getStreet1, getStreet2, getZip } from '../../../helpers/PatientHelper';
import { SelectOption } from "../../../components/form/SelectControl";
export const PreviewInsurance: VFC<{patient:any,references:any}> = ({ patient, references }) => {
    const personService = new PersonService()
    const initialPatientInsuranceState  = {
        insurances: [] as any[],
        contacts: [] as any[],
        relationshipToInsured: [] as SelectOption[],
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialPatientInsuranceState)
    useEffect(() => {
        handleMultipleChange({
            relationshipToInsured: getReferencesSelectOptionByType(references,configData.REFERENCE_TYPES.RELATIONSHIPTOPATIENT),
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[]);
    useEffect(() => {        
        personService.getInsuranceByPerson(patient.id).then((response) => {     
            const data = response.filter((insurance: any) => insurance.isDeleted !== true);  
            handleIndividualChange(data, "insurances")
        })
        personService.getContactByPerson(patient.id).then((response) => {     
            const data = response.data.filter((contact: any) => contact.isDeleted !== true);  
            handleIndividualChange(data, "contacts")
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[]); 
    const getInsuranceType = (item: any) => getReferrenceTypeValue(references,item.insuranceTypeRefId);

    const getPayerType = (item: any) => getReferrenceTypeValue(references,item.payerTypeRefId);

    const getPolicyHolderName= (item:any)=>{
        var id = item.id !== undefined ? `${item.relToInsuredRefId}&${item.relToInsuredPersonId}` : "";
        var p  = getPolicyHolders().filter(c=>c.value === id);
        return p.length > 0 ? p[0].label : "";
    }
    const getPolicyHolders = () => {    
        var selfId = getReferenceTypeId(references,configData.REFERENCE_TYPES.RELATIONSHIPTOPATIENT_SELF,configData.REFERENCE_TYPES.RELATIONSHIPTOPATIENT)
        let options: SelectOption[] = [];
        let personContacts:any[] = componentState.contacts.filter(c=>c.relToPatientRefId !== selfId);
        componentState.relationshipToInsured.forEach(re => {
            let refId:number = Number(re.value);
            if(refId === getReferenceTypeId(references,configData.SELF_RELATIONSHIP_VALUE,configData.REFERENCE_TYPES.RELATIONSHIPTOPATIENT))
            {
                options.push({value:`${refId}&${patient.id}`,label:`${re.label} - ${patient.firstname} ${patient.lastname}`})                    
            }
            else
            {
                personContacts.forEach(element => {
                    if(element.relToPatientRefId === refId){
                        options.push({value:`${refId}&${element.contactPersonModel.id}`,label:`${re.label} - ${element.contactPersonModel.firstname} ${element.contactPersonModel.lastname}`})
                    }                
                });
                
            }
        });
        return options;
    }
    return (
        <View style={sharedStyles.lastSection}>
            <Text style={sharedStyles.sectionTitle}>Patient Insurances:</Text>
            {
                componentState.insurances.map((item, index) => {
                    return (
                        <View key={`contact-row-view-${index}`} style={{ ...sharedStyles.row, ...sharedStyles.previewContactContainer }}>
                            <View style={{...sharedStyles.sectionItemLeft}}>
                                <View style={{...sharedStyles.row}}>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.insurance.source')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{item.dataSource}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.insurance.type')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{getInsuranceType(item)}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.insurance.payerType')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{getPayerType(item)}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={sharedStyles.sectionItemLabel}>{t('patient.insurance.insurance')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{item.insuranceName}</Text>
                                    </Text>
                                </View>
                                <View style={{...sharedStyles.row,...sharedStyles.borderBottom,...sharedStyles.paddingBottom}}>                                
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.insurance.group')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{item.groupNumber}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                        <Text style={{...sharedStyles.sectionItemLabel,...sharedStyles.left40}}>{t('patient.insurance.effectiveDate')}: </Text>
                                        <Text style={{...sharedStyles.sectionItemTitle}}>{moment(item.effectiveDate).format("MM/DD/yyyy")}</Text>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>
                                    </Text>
                                    <Text style={{...sharedStyles.demographicItemContainer,...sharedStyles.row}}>                                    
                                    </Text>
                                </View>
                                <View style={{...sharedStyles.row,...sharedStyles.marginTop10,...sharedStyles.borderBottom,...sharedStyles.paddingBottom}}>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.communication.phoneType')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getPhoneTypeText(item.communicationModels, references)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.communication.phoneNumber')}</Text>
                                        <Text style={sharedStyles.sectionItemText}>{getPhoneNumber(item.communicationModels)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.communication.emailType')}</Text>
                                        <Text style={sharedStyles.sectionItemText}>{getEmailTypeText(item.communicationModels,references)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.communication.emailAddress')}</Text>
                                        <Text style={sharedStyles.sectionItemText}>{getEmail(item.communicationModels)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer,...sharedStyles.contactPreferredCommunication}}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.insurance.policyHolder')}</Text>
                                        <Text style={sharedStyles.sectionItemText}>{getPolicyHolderName(item)}</Text>
                                    </View>
                                </View>
                                <View style={{...sharedStyles.row,...sharedStyles.marginTop10,...sharedStyles.paddingBottom}}>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.addressType')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getAddressTypeText(item.addressModels, references)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.addressLine1')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getStreet1(item.addressModels)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.addressLine2')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getStreet2(item.addressModels)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.city')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getCity(item.addressModels)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer50 }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.state')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getAddressStateText(item.addressModels,references)}</Text>
                                    </View>
                                    <View style={{ ...sharedStyles.columns, ...sharedStyles.previewContactCommunicationContainer50 }}>
                                        <Text style={{...sharedStyles.sectionItemLabel}}>{t('patient.address.zip')}</Text>                            
                                        <Text style={sharedStyles.sectionItemText}>{getZip(item.addressModels)}</Text>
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