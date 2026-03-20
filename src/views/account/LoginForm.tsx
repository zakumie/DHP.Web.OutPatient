import { CLoadingButton } from '@coreui/react-pro';
import { t } from 'i18next';
import { ChangeEvent, SyntheticEvent, useState } from 'react';
import { redirectToHomePage } from 'helpers/LoginHelper';
import { useMultiState } from 'hooks/useMultiState';
import UserService, { AuthenticationResult } from 'services/UserService';
import store from 'store';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

interface LoginFormProps { 
    setSelectedView: (val: number) => void,
    setTwoFactorInfo: (val: AuthenticationResult | undefined) => void
}

function LoginForm({ setSelectedView, setTwoFactorInfo }: LoginFormProps) {

    const initialLoginFormState = {
        loginError: false,
        state: false,
        username: "",
        password: ""
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialLoginFormState)

    const userService = new UserService();
    const [showPassword, setShowPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState('loginerror');
  
    const submit = (async (e : SyntheticEvent) => {
        handleIndividualChange(true, "state")
        e.preventDefault();       
        const authenticationResult: AuthenticationResult = await userService.Authenticate(componentState.username, componentState.password, store);
        if (authenticationResult.Succeeded) {
            handleIndividualChange(false, "loginError")
            redirectToHomePage();
        } else {
            if (authenticationResult.RequiresVerificationCode) {
                handleIndividualChange(false, "loginError")
                setSelectedView(3);
                setTwoFactorInfo(authenticationResult);
            } else {
                const error = authenticationResult.VerificationStatus === "Inactive" ? 'inactiveerror' 
                    : authenticationResult.VerificationStatus === "LockedOut"? 'lockedouterror' : 'loginerror';
                setErrorMessage(error);
                handleIndividualChange(true, "loginError")
            }
        }  
        handleIndividualChange(false, "state")   
    });

    const handleChange = (event: ChangeEvent<HTMLInputElement>, property: string) => {
        handleMultipleChange({
            [property]: event.target.value,
            loginError: false
        })
    }

    return (
        <div className="d-flex flex-column h-100">
            <div className="flex-grow-1">
                <form onSubmit={submit} id="login-form" className="h-100 d-flex flex-column">
                    <div className="flex-grow-1 d-flex flex-column justify-content-evenly">
                        <div>
                            <div className="form-group">
                                <label htmlFor="email">{t('login.usernameLabel')}</label>
                                <input name="username" id="username" required className="form-control"  onChange={e => handleChange(e, "username")}/>
                            </div>
                            <div className="form-group" style={{ marginBottom: '8px', position: 'relative' }}>
                                <label htmlFor="password">{t('login.passwordlabel')}</label>
                                <input autoComplete="off" type={showPassword ? "text" : "password"} name="password" id="passwordlabel" required className="form-control"
                                    onChange={e => handleChange(e, "password")} />
                                <span className="password-toggle-icon" style={{ top: '70%' }} onClick={() => setShowPassword(prev => !prev)}>
                                    {showPassword ? <VisibilityIcon fontSize="inherit" /> : <VisibilityOffIcon fontSize="inherit" />}
                                </span>
                            </div>
                            <div>
                                <span onClick={() => setSelectedView(2)} className="forget-password">
                                    {t("login.forgetpasswordlink")}
                                </span>
                            </div>
                        </div>
                        <div className="form-group mb-4">
                            {componentState.loginError && (
                                <div className="d-flex text-danger" style={{ gap: '4px', fontSize: '10px', alignItems: 'flex-start' }}>
                                    <ErrorOutlineIcon style={{ fontSize: '14px', marginTop: '2px' }} />
                                    <span style={{ display: 'inline-block', textAlign: 'left' }}>
                                        {t(`login.${errorMessage}`)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="mt-auto pt-3 d-flex justify-content-end">
                        <CLoadingButton className="btn-primary" type="submit" loading={componentState.state} disabled={componentState.state}>
                            {t('login.signonbtn').toString()}
                        </CLoadingButton>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default LoginForm;
