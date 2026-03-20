import { t } from "i18next";
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import { CTooltip } from '@coreui/react-pro';
import { Severity } from "../notifications/GeneralSnackBar";
import { useAlert } from 'hooks/useAlert';

interface CopyToClipboardInputProps extends React.DetailedHTMLProps<React.InputHTMLAttributes<HTMLInputElement>, HTMLInputElement> {} 

export const CopyToClipboardInput = (props: CopyToClipboardInputProps) => {

    const alert = useAlert();
    const onCopyText = async () => {
        if (!props.value) {
            alert(Severity.Error, t('global.notification.copiedfailed'))
            return;
        }
        try {
            await navigator.clipboard.writeText(props.value.toString());
            alert(Severity.Success, t('global.notification.copiedsuccess'))
        } catch (error) {
            console.error(error);
            alert(Severity.Error, t('global.notification.copiedfailed'))
        }
    }

    return (
        <div style={{ width: "100%", position: "relative", display: "inline-block" }}>
            <input {...props}/>
            <div style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)" }}>
                <CTooltip content={t('global.labels.copytoclipboard')} placement="top">
                    <ContentCopyOutlinedIcon
                        style={{ cursor: "pointer", color: "#6B7A99" }}
                        onClick={onCopyText}
                        fontSize='small'
                    />
                </CTooltip>
            </div>
        </div>
    )
}