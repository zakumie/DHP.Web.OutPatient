import { t } from 'i18next';
import { redirectToHomePage } from 'helpers/LoginHelper';
import { AuthenticationResult } from 'services/UserService';
import LoginCodeVerifier from './LoginCodeVerifier';

function Login2f(props: { authenticationResult: AuthenticationResult, 
    changeView: (event: React.MouseEvent<HTMLSpanElement, MouseEvent>, view: number) => void
}) {
    return (
        <div className="d-flex flex-column h-100" style={{ minHeight: 0 }}>
            <span className="login-card-description">{t('login.2flogin')}</span>
            <div className="flex-grow-1 d-flex flex-column" style={{ minHeight: 0 }}>
                <LoginCodeVerifier authenticationResult={props.authenticationResult} type='2f' successfulCodeOperation={redirectToHomePage} changeView={props.changeView}/>
            </div>
        </div>
    );
}

export default Login2f;
