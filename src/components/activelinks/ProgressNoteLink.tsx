import { cilCheckCircle, cisCheckCircle } from "@coreui/icons-pro";
import CIcon from "@coreui/icons-react";
import { CTooltip } from "@coreui/react-pro";
import { RedirectToNote } from "helpers/MenuHelper";
import { calcDaysToDos, getLastSeenDays } from "helpers/PatientListHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import { t } from "i18next";
import moment from "moment";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import { KeyValuePair } from "services/AdministrationService";
import configData from '../../config.json';

export type PropressNoteLinkProps = {
        label?: string;

        encounterid?: string;
        encountertyperefid?: string;
        encountertype?: string;
        encounterstatusrefid?: string;
        encountersigned?: boolean;
        encounterdos?: Date;

        patientid: string;
        patientfirstname: string;
        patientlastname: string;

        notcontractedpatient: boolean;
}

const PropressNoteLink: React.FC<PropressNoteLinkProps> = (props: PropressNoteLinkProps) => {
    const connectedUser = useSelector((state: RootState) => state.auth.user);
    const claims = connectedUser?.claims;
    const globalInfo = useGlobalContext();
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;

    const handleClick = async () => {
        if(props.encounterid == null) {
            return;
        }

        // TODO: Review later why this is condition is empty
        if (props.encountersigned && false) {
        } else {
            RedirectToNote(
                claims,
                props.encounterid,
                props.encountertyperefid!.toString(),
                props.patientfirstname,
                props.patientlastname,
                props.patientid,
                globalInfo
            );
        }
    };

    return (
        <>
        <CTooltip content={<span>
            {t('progressnote.labels.dos')}: <b>{moment(props.encounterdos).format(dateFormat)}</b>
            <br />
            {t('progressnote.labels.encountertype')}: <b>{props.encountertype}</b>
        </span>} placement="bottom">
            {props.encounterid == null ?
            <div>N/A</div> :
            <span onClick={!props.notcontractedpatient ? handleClick : undefined}>
                <CIcon
                    size="sm"
                    icon={(props.encountersigned) ? cisCheckCircle : cilCheckCircle}
                    style={{ color: props.encounterstatusrefid?.toString() == configData.ENCOUNTERS.ENCOUNTERSTATUSID_COPIED ? "#00a2e8" : "#33d9b3", cursor: "pointer" }}
                />
                <span className="default-link">
                    {getLastSeenDays(calcDaysToDos(props.encounterdos!))}{props.label ? ` / ${props.label}` : ""}
                </span>
            </span>
            }
        </CTooltip>
        </>
    );
}

export default PropressNoteLink;