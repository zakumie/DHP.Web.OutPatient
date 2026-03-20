import { formatName } from "helpers/GlobalHelper";
import { PatientPathType, RedirectToPatient } from "helpers/MenuHelper";
import { useGlobalContext } from "hooks/useCustomContexts";
import { useSelector } from "react-redux";
import { RootState } from "reducers";

export type PatientLinkProps = {
    personId: string;
    personFirstName: string;
    personLastName: string;
    organizationId: string;
    organizationName: string;
    absolutePath: string;
    patientNotContracted: boolean;
    linkText?: string;
    person?: any;
    patientPart?: string;
    pathType?: PatientPathType;
}

const PatientLink: React.FC<PatientLinkProps> = (props: PatientLinkProps) => {
    const connectedUser = useSelector((state: RootState) => state.auth.user);
    const claims = connectedUser?.claims;
    const globalInfo = useGlobalContext();

    return (
        <div
            className={props.patientNotContracted ? "red-link" : "default-link"}
            onClick={() => {
                !props.patientNotContracted && RedirectToPatient(
                    props.personId,
                    { key: props.organizationId, value: props.organizationName, },
                    props.personFirstName,
                    props.personLastName,
                    claims,
                    globalInfo,
                    props.patientPart ?? "chart",
                    props.absolutePath,
                    props.pathType ?? "PatientChart",
                    props.person
                );
            }
            }
        >
            {props.linkText ?? formatName(props.personFirstName, props.personLastName)}
        </div>
    );
}

export default PatientLink;