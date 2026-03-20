import { CSpinner, CLoadingButton } from '@coreui/react-pro';
import { SyntheticEvent, useEffect, useRef } from 'react';
import { KeyValuePair } from '../../services/AdministrationService';
import UserService, { AuthenticationResult } from '../../services/UserService';
import store from '../../store';
import { t } from 'i18next';
import { useMultiState } from '../../hooks/useMultiState';
import SecurityUpdateGoodOutlinedIcon from '@mui/icons-material/SecurityUpdateGoodOutlined';
import DraftsOutlinedIcon from '@mui/icons-material/DraftsOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface LoginCodeVerifierProps {
    authenticationResult: AuthenticationResult, 
    type: '2f' | 'ResetPassword', 
    successfulCodeOperation: (code?: string) => void,
    changeView: (event: React.MouseEvent<HTMLSpanElement, MouseEvent>, view: number) => void, 
}

type TwoFAInputProps = {
  value: string;
  length: number;
  onChange: (newCode: string) => void;
  inputRef?: React.RefObject<HTMLInputElement[]>;
  error: boolean | undefined;
};

const TwoFAInput: React.FC<TwoFAInputProps> = ({ value, length, onChange, inputRef, error }) => {
    const localRefs = useRef<HTMLInputElement[]>([]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const val = e.target.value.replace(/[^0-9]/g, "");
        const codeArray = value.split("");
        codeArray[index] = val;
        const newCode = codeArray.join("");
        onChange(newCode);
        if (val && index < length - 1) {
            localRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === "Backspace" && !value[index] && index > 0) {
            localRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, index: number) => {
        e.preventDefault();
        const data = e.clipboardData.getData("Text").replace(/[^0-9]/g, "");
        if (!data) return;

        const codeArray = value.split("");
        let currentIndex = index;
        for (let char of data) {
            if (currentIndex < length) {
                codeArray[currentIndex] = char;
                currentIndex++;
            }
        }
        onChange(codeArray.join(""));
        if (currentIndex <= length - 1) {
            localRefs.current[currentIndex]?.focus();
        }
    };

    return (
        <div style={{ display: "inline-flex", gap: "12px" }}>
        {Array.from({length}).map((_, i) => (
            <input
                key={i}
                ref={(el) => {
                    localRefs.current[i] = el!;
                    if (inputRef?.current) inputRef.current[i] = el!;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={value[i] || ""}
                onChange={(e) => handleChange(e, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                onPaste={(e) => handlePaste(e, i)}
                autoFocus={i === 0}
                style={{
                    width: "45px",
                    height: "45px",
                    textAlign: "center",
                    fontSize: "16px",
                    border: `1px solid ${error ? "#DC3545" : "#D5D8DE"}`,
                    borderRadius: "8px",
                }}
            />
        ))}
        </div>
    );
};

function LoginCodeVerifier({ authenticationResult, type, successfulCodeOperation, changeView }: LoginCodeVerifierProps) {

    const initialLoginCodeVerifierState = {
        loginError: undefined as boolean | undefined,
        state: false,
        activeSpinner: undefined as string | undefined,
        enterCodeFormVisible: false,
        code: "",
        sendText: ""
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialLoginCodeVerifierState)
    const userService = new UserService();
    const inpt2fCode = useRef<any>(null);
    const TwoFARefs = useRef<HTMLInputElement[]>([]);

    useEffect(() => {
        if (inpt2fCode && inpt2fCode.current) {
            inpt2fCode.current.getInputDOMNode().focus()
        }
    }, [componentState.enterCodeFormVisible, authenticationResult.VerificationStatus])

    const submit = (async (e: SyntheticEvent) => {
        handleIndividualChange(true, "state")
        e.preventDefault();
        if (type === '2f') {
            const isAuthenticated: string = await userService.loginWith2fCode(componentState.code, authenticationResult.uid!, store);
            switch (isAuthenticated) {
                case "success": {
                    handleIndividualChange(undefined, "loginError")
                    successfulCodeOperation(); 
                    break;
                }
                default: {
                    handleIndividualChange(true, "loginError")
                    if (inpt2fCode && inpt2fCode.current) {
                        inpt2fCode.current.value = "";
                        if (typeof (inpt2fCode.current.focus) === "function") {
                            inpt2fCode.current.focus();
                        }
                        handleIndividualChange("", "code")
                    }
                    break;
                }
            }
        } else {
            const token: string | null = await userService.verifyResetPasswordCode(componentState.code, authenticationResult.uid!);
            if (token !== null) {
                handleIndividualChange(undefined, "loginError")
                successfulCodeOperation(token);
            } else {
                handleIndividualChange(true, "loginError")
                if (inpt2fCode && inpt2fCode.current) {
                    inpt2fCode.current.value = "";
                    if (typeof (inpt2fCode.current.focus) === "function") {
                        inpt2fCode.current.focus();
                    }
                    handleIndividualChange("", "code")
                }
            }
        }
        handleIndividualChange(false, "state")
    });

    const methodClick = (async (value: string, receiver: string, e: SyntheticEvent) => {
        e.preventDefault();
        handleIndividualChange(value, "activeSpinner")
        switch (value.toLowerCase()) {
            case "sms": {
                handleIndividualChange(`${t('login.textsenttophone')}`, "sendText");
                break;
            }
            case "email":
            case "notificationemail": {
                handleIndividualChange(`${t('login.textsenttoemail')}`, "sendText");
                break;
            }
        }
        const result = (type === '2f') ? await userService.send2fCode(value, authenticationResult.uid) : await userService.sendResetPasswordCode(value, authenticationResult.uid ?? "");
        handleIndividualChange(undefined, "activeSpinner")
        if (result) {
            handleIndividualChange(true, "enterCodeFormVisible")
            if (inpt2fCode && inpt2fCode.current && typeof (inpt2fCode.current.focus) === "function") {
                inpt2fCode.current.focus();
            }
        }
    })

    const simulate2FAClick = (async (value: string, e: SyntheticEvent) => {
        e.preventDefault();
        handleIndividualChange(value, "activeSpinner")
        switch (value.toLowerCase()) {
            case "sms": {
                handleIndividualChange(`${t('login.textsenttophone')}`, "sendText");
                break;
            }
            case "email":
            case "notificationemail": {
                handleIndividualChange(`${t('login.textsenttoemail')}`, "sendText");
                break;
            }
        }
        handleIndividualChange(undefined, "activeSpinner")
        handleIndividualChange(true, "enterCodeFormVisible")
    })

    return (
        <>
            {
                (["RequireMethodSelectionToResetPassword", "RequireTwoFactorAuthentication"].filter(p => p === authenticationResult.VerificationStatus).length === 1 && !componentState.enterCodeFormVisible)
                    ? <>
                    <div className="d-flex flex-column" style={{ flex: 1, minHeight: 0 }}>
                        <div className="info-text">
                            {(type === '2f') ? t('login.2fauthenticationoptionselection') : t('login.resetpasswordoptionselection')}
                        </div>
                        <div className="d-flex flex-column gap-3 mb-4">
                            {authenticationResult.VerificationOptions?.map((value: KeyValuePair, index: number) => (
                                <button
                                    key={index}
                                    onClick={(e) => methodClick(value.key, value.value, e)}
                                    className="btn-2fa d-flex align-items-center justify-content-center"
                                    style={{ padding: "12px", width: "100%" }}
                                >
                                    <span className="d-flex align-items-center" style={{ gap: '12px' }}>
                                        {value.key === "SMS" ? <SecurityUpdateGoodOutlinedIcon className="icon-2fa" style={{ fontSize: '14px'}}/> : 
                                            <DraftsOutlinedIcon className="icon-2fa" style={{ fontSize: '14px'}}/>
                                        }
                                        <span className="ms-2">
                                            {(value.key === "SMS")
                                            ? <>{t('login.textcode')}</>
                                            : <>{t('login.emailcode')}</>
                                            }
                                        </span>
                                        <CSpinner className={componentState.activeSpinner === value.key ? "" : "hidden"} color="secondary" size={"sm"} />
                                    </span>
                                </button>
                            ))}
                        </div>
                        <div className="mt-auto d-flex align-items-center" style={{minHeight: '35px'}}>
                            <span onClick={(e) => changeView(e, 1)} className="forgot-password-link">{t('login.back')}</span>
                        </div> 
                    </div>
                    </>
                    :
                    (authenticationResult.VerificationStatus === "UserNotFound" && !componentState.enterCodeFormVisible)
                    ? <>
                        <div className="d-flex flex-column" style={{ flex: 1, minHeight: 0 }}>
                            <div className="info-text">
                                {(type === '2f') ? t('login.2fauthenticationoptionselection') : t('login.resetpasswordoptionselection')}
                            </div>
                            <div className="d-flex flex-column gap-3 mb-4">
                                <button
                                    onClick={(e) => simulate2FAClick("sms", e)}
                                    className="btn-2fa d-flex align-items-center justify-content-center"
                                    style={{ padding: "12px", width: "100%" }}
                                >
                                    <span className="d-flex align-items-center" style={{ gap: '12px' }}>
                                        <SecurityUpdateGoodOutlinedIcon className="icon-2fa" style={{ fontSize: '14px'}} />
                                        <span className="ms-2">{t('login.textcode')}</span>
                                    </span>
                                </button>
                                <button
                                    onClick={(e) => simulate2FAClick("email", e)}
                                    className="btn-2fa d-flex align-items-center justify-content-center"
                                    style={{ padding: "12px", width: "100%" }}
                                >
                                    <span className="d-flex align-items-center" style={{ gap: '12px' }}>
                                        <DraftsOutlinedIcon className="icon-2fa" style={{ fontSize: '14px'}} />
                                        <span className="ms-2">{t('login.emailcode')}</span>
                                    </span>
                                </button>
                            </div>
                            <div className="mt-auto d-flex align-items-center" style={{minHeight: '35px'}}>
                                <span onClick={(e) => changeView(e, 1)} className="forgot-password-link">{t('login.back')}</span>
                            </div> 
                        </div>
                    </>
                    : 
                    <form onSubmit={submit} id="login-2fa-form" className="flex-grow-1 d-flex flex-column">
                        <span className='info-text'>{t('login.2fauthenticationtext')}</span> 
                        <span className='info-text'>{t('login.entercodetext')} {componentState.sendText}</span> 
                        <div className="form-group">
                            <TwoFAInput
                                value={componentState.code}
                                length={6}
                                onChange={(newCode) => handleMultipleChange({ code: newCode, loginError: undefined }) }
                                inputRef={TwoFARefs}
                                error={componentState.loginError}
                            />
                        </div>
                        {componentState.loginError && (
                            <div className="d-flex text-danger align-items-center" style={{ gap: '4px', fontSize: '10px', marginTop: '4px' }}>
                                <ErrorOutlineIcon style={{ fontSize: '14px' }} />
                                <span>{t('login.2fcodeinvalid')}</span>
                            </div>
                        )}
                        <div className="mt-auto d-flex justify-content-end align-items-center w-100">
                             <span onClick={(e) => changeView(e, 1)} className="forgot-password-link">{t('login.back')}</span>
                            <CLoadingButton className="btn-primary" type="submit" loading={componentState.state} disabled={componentState.state}>{t('login.2fverifycode').toString()}</CLoadingButton>
                        </div> 
                    </form>
                }
        </>
    );
}

export default LoginCodeVerifier;