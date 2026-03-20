import { useState } from "react";
import { t } from "i18next";
import { CCol, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CRow } from "@coreui/react-pro";

import { PatientTableProps } from "./Tables.type";
import { EncounterTable } from "./EncounterTable";
import { NursingNoteTable } from "./NursingNoteTable";
import { TableTitle } from "./TableTitle";

enum ProviderNursingNoteOptions {
    ProviderNotes,
    NursingNotes
}

const options = [
    ProviderNursingNoteOptions.ProviderNotes,
    ProviderNursingNoteOptions.NursingNotes
]

const optionHashMap: Record<ProviderNursingNoteOptions, string> = {
    [ProviderNursingNoteOptions.ProviderNotes] : t('patient.chart.providernote'),
    [ProviderNursingNoteOptions.NursingNotes]: t('patient.chart.nursingnote')
}

const EncounterNurseTable = ({ patientId, orgId, patient, setEncounterData, admission }: PatientTableProps) => {

    const [selectedTable, setSelectedTable] = useState(ProviderNursingNoteOptions.ProviderNotes)
  
    return (
        <div className="chartTable">
            <CRow className="table-header-row align-items-center">
                <CCol xs={6} md={6} xl={6}>
                    <TableTitle title={t('patient.chart.notes')}/>
                </CCol>
                <CCol xs={6} md={6} xl={6} className="button-group justify-content-end">
                    <CDropdown variant="dropdown" className="mw-100 mt-0 me-0 mx-0 float-right">
                        <CDropdownToggle data-test-id="provider-nurse-note-dropdown" color="secondary" className="chart-table-dropdown-toggle mw-100 p-2 border app-form-input text-truncate">{optionHashMap[selectedTable]}</CDropdownToggle>
                        <CDropdownMenu>
                            {
                                options.map((element, i) => (
                                    <CDropdownItem data-test-id={`${optionHashMap[element]}-option`} key={`dropdown-${i}`} onClick={() => setSelectedTable(element)}>{optionHashMap[element]}</CDropdownItem>                        
                                ))
                            }
                        </CDropdownMenu>
                    </CDropdown>
                </CCol>
            </CRow>
            {
                selectedTable === ProviderNursingNoteOptions.ProviderNotes ?
                <EncounterTable patientId={patientId} orgId={orgId} patient={patient} setEncounterData={setEncounterData}/> :
                <NursingNoteTable patientId={patientId} orgId={orgId} patient={patient}/>
            }
        </div>
    )
}

export default EncounterNurseTable;