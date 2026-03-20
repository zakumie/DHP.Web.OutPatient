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
export const PreviewCommunication: VFC<{patient:any,references:any}> = ({ patient, references }) => {
    const personService = new PersonService()
    const initialPatientCommunicationState  = {
        communications: [] as any[]
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialPatientCommunicationState)
    useEffect(() => {        
        personService.getCommunicationByPerson(patient.id).then((response) => {       
            handleIndividualChange(response.data, "communications")
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[]);
    return (
        <View style={sharedStyles.section}>
            <Text style={sharedStyles.sectionTitle}>Patient Communications:</Text>
            <View style={{ ...sharedStyles.row, ...sharedStyles.addressList }}>
            {
                componentState.communications.map((communication, index) => {
                    return (
                        <View key={`communication-row-view-${index}`} style={{ ...sharedStyles.columns, ...sharedStyles.previewAddressContainer }}>
                            <Text style={{...sharedStyles.sectionItemTitle,...sharedStyles.addressType}}>{getReferrenceTypeValue(references, communication.commTypeRefId)}</Text>                            
                            <Text style={sharedStyles.sectionItemText}>{communication.commValue}</Text>  
                            <Text style={sharedStyles.sectionItemText}>Is Preferred Communication: {communication.isPreferredComm == true ? 'Yes':'No'}</Text>
                        </View>
                    )
                })
            }
            </View>
        </View>
    );
};