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
export const PreviewAddress: VFC<{patient:any,references:any}> = ({ patient, references }) => {
    const personService = new PersonService()
    const initialPatientAddressState  = {
        addressList: [] as any[]
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialPatientAddressState)
    useEffect(() => {        
        personService.getAddressByPerson(patient.id).then((response) => {       
            handleIndividualChange(response.data, "addressList")
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[]);
    return (
        <View style={sharedStyles.section}>
            <Text style={sharedStyles.sectionTitle}>Patient Address:</Text>
            <View style={{ ...sharedStyles.row, ...sharedStyles.addressList }}>
            {
                componentState.addressList.map((address, index) => {
                    return (
                        <View key={`address-row-view-${index}`} style={{ ...sharedStyles.columns, ...sharedStyles.previewAddressContainer }}>
                            <Text style={{...sharedStyles.sectionItemTitle,...sharedStyles.addressType}}>{getReferrenceTypeValue(references, address.addrTypeRefId)} Address</Text>                            
                            <Text style={sharedStyles.sectionItemText}>{address.street1}</Text>  
                            <Text style={sharedStyles.sectionItemText}>{address.city}, {getReferrenceTypeValue(references, Number(address.state))} {address.zip}</Text>
                        </View>
                    )
                })
            }
            </View>
        </View>
    );
};