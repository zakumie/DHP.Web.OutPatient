import { CLoadingButton } from '@coreui/react-pro';
import { t } from 'i18next';
import { SyntheticEvent, useRef } from 'react';
import { useMultiState } from '../../hooks/useMultiState';
import UserService, { AccountFindRequest, AuthenticationResult } from '../../services/UserService';
import LoginCodeVerifier from './LoginCodeVerifier';
import LoginPasswordReset from './LoginPasswordReset';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface LoginAccountFinderProps {
    changeView: (event: React.MouseEvent<HTMLSpanElement, MouseEvent>, view: number) => void
}

function LoginAccountFinder({ changeView }: LoginAccountFinderProps) {

    const initialLoginAccountFinderState = {
        state: false,
        authResult: undefined as AuthenticationResult | undefined,
        errorMessage: undefined as string | undefined,
        username: "",
        successfulVerificationCode: undefined as string | undefined
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialLoginAccountFinderState)
    const userService = new UserService();
    const usernameRef = useRef<any>(null);

    const submit = (async (e: SyntheticEvent) => {
        handleIndividualChange(true, "state")
        e.preventDefault();
        let data: AccountFindRequest | undefined = undefined;
        data = {
            input: componentState.username,
            type: 2, // 2: Username
        }
        if (data) {
            const result: any = await userService.FindAccount(data);
            if (result.succeeded === false) {
                usernameRef.current.value = "";
                handleIndividualChange('', "username")
                const authenticationResult: AuthenticationResult = { Succeeded: false, RequiresVerificationCode: true, VerificationStatus: 'UserNotFound' };
                handleIndividualChange(authenticationResult, "authResult")
            } else {
                switch (result.message) {
                    case "InformationDoesNotMatch": 
                        handleIndividualChange(t('login.accountnotfound') as string, "errorMessage");
                        break;
                    case "RequireMethodSelectionToResetPassword":
                    case "ResetPasswordCodeSentBySms":
                    case "ResetPasswordCodeSentByEmail":
                    case "ResetPasswordCodeSentByEmailFailed":
                    case "ResetPasswordCodeSentBySmsFailed":
                        const authenticationResult: AuthenticationResult = { Succeeded: true, uid: result.uid, RequiresVerificationCode: true, VerificationOptions: result.methods, VerificationStatus: result.message };
                        handleIndividualChange(authenticationResult, "authResult")
                        break;
                    default: 
                        handleIndividualChange(result.message, "errorMessage");
                        break;
                }
            }
        } else {
            handleIndividualChange(t('login.accountwrongdata') as string, "errorMessage")
        }
        handleIndividualChange(false, "state")
    });

    const authorizePasswordReset = (code: string | undefined) => handleIndividualChange(code, "successfulVerificationCode")

    const handleChange = (property: keyof typeof initialLoginAccountFinderState, value: string) => {
        handleMultipleChange({
            [property]: value,
            errorMessage: undefined
        })
    }

    return (
        <div className="d-flex flex-column h-100">
            <div className="flex-grow-1 d-flex flex-column h-100">
                { (componentState.authResult) ? 
                <>
                    {
                        (!componentState.successfulVerificationCode) ?
                        <>
                            <p className="login-card-description">{t('login.resetpasswordtitle')}</p>
                            <LoginCodeVerifier authenticationResult={componentState.authResult} type='ResetPassword' successfulCodeOperation={authorizePasswordReset} changeView={changeView} />
                        </> :
                        <LoginPasswordReset changeView={changeView} authenticationResult={componentState.authResult} token={componentState.successfulVerificationCode} />
                    }          
                </> : (
                <>
                    <span className="login-card-description">{t('login.findaccounttext')}</span>
                    <form onSubmit={submit} id="account-finder-form" className="flex-grow-1 d-flex flex-column">
                        <div className="form-group">
                            <span className='info-text'>{t('login.findaccountbodytext')}</span> 
                        </div>
                        <div className="form-group">
                            <label>{t('login.usernameLabel')}</label>
                            <input ref={usernameRef} type="text" name="username" id="username" required className="form-control" onChange={e => handleChange("username", e.target.value)}/>
                        </div>
                        {componentState.errorMessage && (
                            <div className="form-group mb-4 text-align-left">
                                <div className="d-flex text-danger align-items-center" style={{ gap: '4px', fontSize: '10px' }}>
                                    <ErrorOutlineIcon style={{ fontSize: '14px' }} />
                                    <span>{componentState.errorMessage}</span>
                                </div>
                            </div>
                        )}
                        <div className="mt-auto d-flex justify-content-end align-items-center w-100">
                            <span onClick={(e) => changeView(e, 1)} className="forgot-password-link">
                                {t('login.back')}
                            </span>
                            <CLoadingButton className="btn-primary ms-2" type="submit" form="account-finder-form" loading={componentState.state}>
                                {t('login.searchbtn').toString()}
                            </CLoadingButton>
                        </div>
                    </form>
                </>
                )}
            </div>
        </div>
    );
}
export default LoginAccountFinder