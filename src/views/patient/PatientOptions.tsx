import { cilHamburgerMenu } from "@coreui/icons"
import CIcon from "@coreui/icons-react"
import { CDropdown, CDropdownToggle, CDropdownMenu, CDropdownItem } from "@coreui/react-pro"
import { t } from "i18next"
import { useSelector } from "react-redux"
import { RedirectToPatient } from "../../helpers/MenuHelper"
import { useGlobalContext } from "../../hooks/useCustomContexts"
import { RootState } from "../../reducers"
import { KeyValuePair } from "../../services/AdministrationService"

interface PatientOptionProps {
    patient?: any,
    currentTab: "Admission" | "Encounter" | "Profile" | "Chart" | "ProgressNote",
    selectedOrganization: KeyValuePair
}

const PatientOptions = ({patient,currentTab,selectedOrganization}: PatientOptionProps) => {
    const user = useSelector((state: RootState) => state.auth.user)
    const globalInfo = useGlobalContext();
    const claims = user?.claims;
    return (
        <CDropdown>
            <CDropdownToggle className={`hamburger-toggle ${currentTab !== "ProgressNote" ? 'patient' : ''}`}>
                <CIcon icon={cilHamburgerMenu} />
            </CDropdownToggle>
            <CDropdownMenu>
                <CDropdownItem href="#" disabled={currentTab === "Profile"} onClick={() => RedirectToPatient(patient.id, selectedOrganization, patient.firstname, patient.lastname, claims, globalInfo, "patient", "Physician/PatientProfile", "PatientDetail")}>
                    {t("patient.patientoptions.viewdetails")}
                </CDropdownItem>
                <CDropdownItem href="#" disabled={currentTab === "Chart"} onClick={() => RedirectToPatient(patient.id, selectedOrganization, patient.firstname, patient.lastname, claims, globalInfo, "chart", "patient/Chart", "PatientChart")}>
                    {t("patient.patientoptions.viewchart")}
                </CDropdownItem>
            </CDropdownMenu>
        </CDropdown> 
    )
}

export default PatientOptions;