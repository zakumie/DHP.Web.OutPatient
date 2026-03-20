
import { Component } from 'react'
import { Navigate } from 'react-router-dom'
import authService from 'services/AuthorizeService'
import Spinner from 'components/loader/Spinner';
import UserService from 'services/UserService';
import store from 'store';
import { decodeToken } from "react-jwt";
import { getTokenInformationFromSession } from 'helpers/GlobalHelper';
import { logout } from 'helpers/LoginHelper';

export default class ProtectedRoute extends Component<any, any> {
  userService
  _timer: any
  _subscription: any   
  constructor(props: any) {
      super(props);
      this.userService = new UserService();
      this.state = {
          ready: false,
          authenticated: false,
          timer: null
      };
      this.automaticRefreshToken = this.automaticRefreshToken.bind(this);
  }

  componentDidMount() {
      this._subscription = authService.subscribe(() => this.authenticationChanged());
      this.populateAuthenticationState()      
  }
  componentWillUnmount() {
      authService.unsubscribe(this._subscription);
  }

  render() {
      const { ready, authenticated } = this.state;
      if (!ready) {
        return <Spinner />;
    } else {
        const { children, component: Component, ...rest } = this.props;
        return (authenticated) ? children: <Navigate to="login" {...rest} replace />
    }
  }

  async populateAuthenticationState(){
    let tokens = getTokenInformationFromSession();
    let authenticated = false;
    if(tokens){
      authenticated = await this.userService.checkSession();
      if(authenticated) {      
        this.forceRefreshToken(tokens.accessToken!);
      }
    }
    this.setState({ ready: true, authenticated: authenticated});
  }

  forceRefreshToken(accessToken: string | undefined){
    if(accessToken){
      var decodedToken: any = decodeToken(accessToken)
      let expirationDate: Date = new Date(decodedToken.exp * 1000);
      var msToExpire = expirationDate.getTime() - (new Date()).getTime();
      if(msToExpire > 30 * 1000){
        this._timer = setInterval(this.automaticRefreshToken, msToExpire - 30 * 1000);  // Refresh token 30 seconds before it expires
      }
    }   
  }

  async automaticRefreshToken() {    
    let accessToken = await this.userService.refreshToken(store);
    clearInterval(this._timer);
    if(!accessToken){
      logout();    
    }
    else{
      this.forceRefreshToken(accessToken)     
    }
  }

  async authenticationChanged() {
      this.setState({ ready: false, authenticated: false });
      await this.populateAuthenticationState();
  }
}
