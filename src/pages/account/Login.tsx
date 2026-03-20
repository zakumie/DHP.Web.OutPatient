import './login.bootstrap.min.css'
import './Login.css'
import LoginForm from '../../views/account/LoginForm';
import LoginAccountFinder from '../../views/account/LoginAccountFinder';
import Login2f from '../../views/account/Login2f';
import { AuthenticationResult } from '../../services/UserService';
import loginBg from '../../assets/images/brand/SigninGif.gif';
import bgImage from '../../assets/images/brand/SignIn-Background.png';
import brandLogo from '../../assets/images/brand/AaristaLogo-noTM.svg';
import { useMultiState } from '../../hooks/useMultiState';

function Login() {
    
    const initialLoginState = {
        selectedView: 1,
        twoFactorInfo: undefined as AuthenticationResult | undefined
    }
    const { componentState, handleIndividualChange } = useMultiState(initialLoginState)

    function changeView(event: React.MouseEvent<HTMLSpanElement, MouseEvent>, view: number){
        event.preventDefault();
        handleIndividualChange(view, "selectedView")
    }

    return (
        <main className="d-flex align-items-center min-vh-100 py-3 py-md-0"
            style={{
                backgroundImage: `url(${bgImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
            }}
        >
            <div className='container' >
                <div className="card login-card">
                    <div className="row no-gutters h-100">
                        <div className="col-md-6 col-lg-6 d-none d-md-block">
                            <img src={loginBg} alt="login-card" className="login-card-img" />
                        </div>
                        <div className="col-md-6 col-lg-6">
                            <div className="card-body d-flex flex-column h-100">

                                <div className="brand-wrapper mb-4">
                                    <img src={brandLogo} alt="login-brand" className="login-brand-img" />
                                </div>
                                <div className="flex-grow-1 d-flex flex-column">
                                    {componentState.selectedView === 1 && (
                                        <LoginForm
                                            setTwoFactorInfo={(val) => handleIndividualChange(val, "twoFactorInfo")}
                                            setSelectedView={(val) => handleIndividualChange(val, "selectedView")}
                                        />
                                    )}
                                    {componentState.selectedView === 2 && (
                                        <LoginAccountFinder changeView={changeView} />
                                    )}
                                    {componentState.selectedView === 3 && componentState.twoFactorInfo && (
                                        <Login2f authenticationResult={componentState.twoFactorInfo} changeView={changeView} />
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default Login
