import { useEffect } from "react";
import { CCard, CCardBody } from "@coreui/react-pro";

import { PatientChartBodyProps } from "./PatiendChartBody.type";
import { VitalSignChart, Tables } from "./components";

export const PatientChartBody = ({
    patientId,
    orgId,
    patient,
    admission,
    setEncounterData,
    dataLookupEnabledByOrg,
    aiLabsEnabledByOrg
}: PatientChartBodyProps) => {
   
    useEffect(() => {
        if (!document.getElementById("overlay")) {
            var div = document.createElement("div");
            div.className += "overlay";
            div.id = "overlay"
            document.body.appendChild(div);
        } else {
            var overlayDiv = document.getElementById("overlay");
            if (overlayDiv)
                document.body.removeChild(overlayDiv);
        }
    }, [])

    return (
        <CCard className="mh30rem">    
           
            <CCardBody className="app-card-body" style={{padding: '12px'}}>
                <VitalSignChart patientId={patientId} />
                <Tables
                    patientId={patientId}
                    orgId={orgId}
                    patient={patient}
                    admission={admission}
                    setEncounterData={setEncounterData}
                    dataLookupEnabledByOrg={dataLookupEnabledByOrg}
                    aiLabsEnabledByOrg={aiLabsEnabledByOrg}
                />
            </CCardBody>
        </CCard>
    )
}