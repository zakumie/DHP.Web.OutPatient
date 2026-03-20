import { CCol, CRow } from "@coreui/react-pro";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import moment from "moment";
import configData from "../../config.json";
import { PatientTagModel } from "services/TagService";
import { useSelector } from "react-redux";
import { KeyValuePair, User } from "services/AdministrationService";
import { RootState } from "reducers";
import { Admission, PatientInfo } from "services/AdmissionService";
import { PatientValidAcoModel } from "services/PatientAcoService";
import { useEffect, useState } from "react";
import { ClickAwayListener } from "@mui/material";
import { Reference } from "services/ReferenceService";
import { buildPatientTags } from "helpers/PatientTagHelper";

const userSelector = (state: RootState) => state.auth.user;
interface PatientTagsProps {
    patient?: any,
    admission?: Admission | undefined,
    patientAcos: PatientValidAcoModel[],
    patientTags: PatientTagModel[],
    maxVisibleTags?: number,
    showPatientTagModal?: () => void;
    tagHyperLinkDataTestId?: string;
    orgId?: string;
    className?: string;
    consentStatusReferences: Reference[];
    isPatientListView?: boolean;
}
const PatientTag = ({ patient, admission, patientAcos, patientTags, maxVisibleTags, showPatientTagModal, tagHyperLinkDataTestId, orgId, className, consentStatusReferences, isPatientListView }: PatientTagsProps) => {
    const user: User = useSelector(userSelector);
    const claims = user?.claims;
    const now = moment(); //local time
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const [tooltipToggle, setTooltipToggle] = useState(false);

    const [consentReference, setConsentReference] = useState<Reference | null>(null);

    useEffect(() => {
        (async () => {
            const consents = (patient as PatientInfo)?.ccmconsentstatuses as Record<string, number>;
            const currentConsent = consents?.[orgId!] ?? patient?.ccmConsentStatusRefId;
            if (!currentConsent) return null;

            const ref = consentStatusReferences.filter(x => x.id === currentConsent)[0];
            setConsentReference(ref);
        })();
    }, [patient, orgId]);

    const allTags = buildPatientTags({
        patient,
        admission,
        patientAcos,
        patientTags,
        consentReference,
        dateFormat,
        className
    });
    const handleTooltipOpen = () => {
        setTooltipToggle(!tooltipToggle);
    };
    const handleTooltipClose = () => {
        setTooltipToggle(false);
    }

    // Split into visible + overflow
    const visibleTags = allTags.slice(0, maxVisibleTags ?? 4);
    const overflowTags = allTags.slice(maxVisibleTags ?? 4);


    return (
        <CRow className="mt-1">
            {
                showPatientTagModal &&
                <CCol md="auto" data-test-id={tagHyperLinkDataTestId ?? ""} style={{
                    fontSize: "0.75rem",
                    whiteSpace: "nowrap",
                    color: "#0000EE",
                    textDecoration: 'underline',
                    cursor: "pointer"
                }}
                    onClick={showPatientTagModal}>
                    Tags:
                </CCol>
            }
            <CCol style={{ fontSize: "0.75rem", paddingLeft: "0px" }}>
                {visibleTags.map(tag => (
                    tag.tooltip ? (
                        <OverflowToolTip key={tag.id} title={tag.tooltip} placement={tag.name.startsWith("ACO") && !!isPatientListView ? "left" : "bottom"} arrow>
                            <span>{tag.element}</span>
                        </OverflowToolTip>
                    ) : (
                        <span key={tag.id}>{tag.element}</span>
                    )
                ))}
                {overflowTags.length > 0 && (
                    <ClickAwayListener onClickAway={handleTooltipClose}>
                        <span>
                            <OverflowToolTip
                                open={tooltipToggle}
                                disableHoverListener
                                disableFocusListener
                                disableTouchListener
                                placement="top-start"
                                arrow
                                title={
                                    <div className="d-flex flex-wrap gap-1">
                                        {overflowTags.map(tag => (
                                            tag.tooltip ? (
                                                <OverflowToolTip key={tag.id} title={tag.tooltip} placement="bottom" arrow>
                                                    <span>{tag.element}</span>
                                                </OverflowToolTip>
                                            ) : (
                                                <span key={tag.id}>{tag.element}</span>
                                            )
                                        ))}
                                    </div>
                                }
                            >
                                <span onClick={handleTooltipOpen} style={{ color: '#1111ee', cursor: 'pointer' }} className="ms-2 fw-bold">+{overflowTags.length}</span>
                            </OverflowToolTip>
                        </span>
                    </ClickAwayListener>

                )}
            </CCol>
        </CRow>
    );
}



export default PatientTag;