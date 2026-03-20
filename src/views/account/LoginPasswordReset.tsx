import { FormEvent, useRef, useState } from 'react';
import UserService, { AuthenticationResult, ResetPasswordRequest } from '../../services/UserService';
import { CLoadingButton } from '@coreui/react-pro';
import { IdentityResult } from '../../services/AdministrationService';
import FormControl from '../../components/form/FormControl';
import { IdentityError } from '../../helpers/ErrorsHelper';
import { t } from 'i18next';
import { useMultiState } from '../../hooks/useMultiState';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

interface LoginPasswordResetProps {
    authenticationResult: AuthenticationResult, 
    changeView: (event: React.MouseEvent<HTMLSpanElement, MouseEvent>, view: number) => void, 
    token: string
}

function LoginPasswordReset({ authenticationResult, changeView, token }: LoginPasswordResetProps) {

    const initialLoginPasswordResetState = {
        newPassword: "",
        state: false,
        repeatPassword: "",
        errors: [] as IdentityError[],
        alertType: undefined as string | undefined
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialLoginPasswordResetState)

    const submitButton = useRef(null);
    const inputNewPassword = useRef<any>(null);
    const inputRepeatPassword = useRef<any>(null);
    const userService = new UserService();
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showRepeatPassword, setShowRepeatPassword] = useState(false);

    const PASSWORD_RULES = [
        { key: 'minLength', label: 'login.passwordminimumlengthrequirement' },
        { key: 'uppercase', label: 'login.passworduppercaserequirement' },
        { key: 'lowercase', label: 'login.passwordlowercaserequirement' },
        { key: 'number', label: 'login.passwordnumberrequirement' },
        { key: 'specialChar', label: 'login.passwordspecialcharrequirement' }
    ];

    const passwordRequirements = (password: string) => ({
        minLength: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    });

    const clearFields = () => {
        handleMultipleChange({
            newPassword: "",
            repeatPassword: ""
        })
        if (inputNewPassword && inputNewPassword.current) {
            inputNewPassword.current.value = "";
        }
        if (inputRepeatPassword && inputRepeatPassword.current) {
            inputRepeatPassword.current.value = "";
        }
    }

    const passwordsMatch = (password: string, repeatPassword: string) => password && repeatPassword && password === repeatPassword;

    const passwordRequirementList = () => {
        const criteria = passwordRequirements(componentState.newPassword);
        return (
            <div className="d-flex flex-column mb-2" style={{ gap: '4px', fontSize: '10px' }}>
                {PASSWORD_RULES.map(rule => {
                    const success = criteria[rule.key as keyof typeof criteria];
                    const Icon = success ? CheckCircleOutlineIcon : ErrorOutlineIcon;
                    return (
                        <div key={rule.key} className={`d-flex align-items-center ${success ? 'text-success' : 'text-danger'}`}>
                            <Icon style={{ fontSize: '14px' }} />
                            <span className="ms-1">{t(rule.label)}</span>
                        </div>
                    );
                })}
            </div>
        );
    };

    const submit = (async (event: FormEvent<HTMLFormElement> | any) => {
        const form = event.currentTarget
        handleIndividualChange(true, "state")
        event.preventDefault()
        event.stopPropagation()

        const criteria = passwordRequirements(componentState.newPassword);
        const isPasswordValid = Object.values(criteria).every(Boolean);
        const match = passwordsMatch(componentState.newPassword, componentState.repeatPassword);

        if (!isPasswordValid || !match) {
            handleIndividualChange(false, "state")
            return false;
        }

        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
            const resetPasswordRequest: ResetPasswordRequest = {
                newpassword: componentState.newPassword,
                confirmpassword: componentState.repeatPassword,
                uid: authenticationResult.uid!,
                token: token
            }
            const identityResult: IdentityResult = await userService.ResetPassword(resetPasswordRequest);
            if (identityResult.succeeded) {
                clearFields();
                handleMultipleChange({
                    errors: [],
                    alertType: "Success",
                    state: false
                })
                setTimeout(() => {                    
                    changeView(event, 1);
                 }, 3000);
                
            } else {
                if (identityResult.errors) {
                    handleMultipleChange({
                        errors: identityResult.errors,
                        alertType: 'Error'
                    })
                }
                handleIndividualChange(false, "state")
                return false;
            }
        }

    });

    return (
        <>
            <p className="login-card-description">{t('login.resetyourpassword')}</p>
            <form onSubmit={submit} className="d-flex flex-column h-100">
                { componentState.alertType !== 'Success' && 
                    <>
                        <div style={{ position: 'relative' }}>
                            <FormControl inputRef={inputNewPassword} inputType={showNewPassword ? "text" : "password"}
                            inputClassName={`form-control ${ componentState.state && !passwordRequirements(componentState.newPassword).minLength ? 'is-invalid' : '' }`}
                            minLength={8} inputId="new-password" inputRequired placeholder={t('profile.newpassword')} inputLabel='' floating={false} onChangeEvent={event => handleIndividualChange(event.target.value, "newPassword")} />
                            <span className="password-toggle-icon" style={{ top: '40%' }} onClick={() => setShowNewPassword(prev => !prev)}>
                                {showNewPassword ? <VisibilityIcon fontSize="inherit" /> : <VisibilityOffIcon fontSize="inherit" />}
                            </span>
                        </div>
                        {passwordRequirementList()}
                        <div style={{ position: 'relative' }}>
                            <FormControl inputRef={inputRepeatPassword} inputClassName={"form-control"} inputType={showRepeatPassword ? "text" : "password"} minLength={8} inputId="repeat-password" inputRequired placeholder={t('profile.confirmnewpassword')} inputLabel='' floating={false} onChangeEvent={event => handleIndividualChange(event.target.value, "repeatPassword")}/>
                            <span className="password-toggle-icon" style={{ top: '40%' }} onClick={() => setShowRepeatPassword(prev => !prev)}>
                                {showRepeatPassword ? <VisibilityIcon fontSize="inherit" /> : <VisibilityOffIcon fontSize="inherit" />}
                            </span>
                        </div>
                    </>
                }
                {componentState.alertType === 'Success' ? (
                    <div className="d-flex text-success align-items-center" style={{gap: '4px', fontSize: '10px', marginTop: '4px'}}>
                        <CheckCircleOutlineIcon style={{ fontSize: '14px' }} />
                        <span>{t('login.passwordchangedwithsuccess')}</span>
                    </div>
                ) : (
                    !passwordsMatch(componentState.newPassword, componentState.repeatPassword) && (
                        <div className="d-flex text-danger align-items-center" style={{gap: '4px', fontSize: '10px', marginTop: '4px'}}>
                            <ErrorOutlineIcon style={{ fontSize: '14px' }} />
                            <span>{t('login.passwordsdontmatch')}</span>
                        </div>
                    )
                )}
                <div className="mt-auto d-flex justify-content-end align-items-center w-100">
                    <span onClick={(e) => changeView(e, 1)} className="forgot-password-link">{t('login.back')}</span>
                    <CLoadingButton ref={submitButton} className="btn-primary" loading={componentState.state} type="submit">{t('global.buttons.text.update')}</CLoadingButton>
                </div>
            </form>
        </>
    );
}

export default LoginPasswordReset;