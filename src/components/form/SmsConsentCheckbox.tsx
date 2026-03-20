import { CFormCheck, CTooltip } from "@coreui/react-pro";

interface SmsConsentCheckboxProps {
    checked: boolean;
    onChange: (value: boolean) => void;
}

const SMS_CONSENT_TOOLTIP =
    "Required for CTIA/A2P 10DLC compliance — carriers mandate explicit opt-in before sending non-authentication SMS. " +
    "Controls whether this user receives non-authentication SMS messages (on-call alerts, telehealth invites). " +
    "Authentication SMS (2FA codes, password resets) are always sent regardless of this setting. " +
    "The user can also manage this consent from their password change screen.";

export default function SmsConsentCheckbox({ checked, onChange }: SmsConsentCheckboxProps) {
    return (
        <div className="d-flex align-items-center">
            <CFormCheck
                label="SMS Consent"
                checked={checked}
                onClick={() => onChange(!checked)}
            />
            <CTooltip content={SMS_CONSENT_TOOLTIP} placement="bottom">
                <span style={{ color: "#3399ff", textDecoration: "underline", cursor: "pointer", fontSize: "12px", marginLeft: "8px" }}>
                    Details
                </span>
            </CTooltip>
        </div>
    );
}
