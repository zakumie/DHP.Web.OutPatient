
import { AxiosResponse, AxiosError } from 'axios';
import { storeUserError, storeUser, userSignedOut, storeTokens } from 'actions/authActions'
import { setAuthHeader } from 'utils/axiosHeaders'
import CommonApi from './CommonApi';
import endpoints from './endpoints.json'
import { IMenuItem } from 'helpers/MenuHelper';
import { IdentityResult, InputUserRequest, KeyValuePair, User } from './AdministrationService';
import { GetErrorsInfoFromException } from 'helpers/ErrorsHelper';
import { STATUS_FORBIDDEN } from 'constants/httpStatusCodes';
import { getTokenInformationFromSession, storeTokenInformationIntoSession, TokenInfo } from 'helpers/GlobalHelper';
import { logout } from 'helpers/LoginHelper';
import { SVN_DEEPGRAM_CONFIG, SVN_SPEECH_TO_TEXT_CONFIG } from 'constants/globalConstants';
import { ClientSource } from 'constants/enums';

export type AccountFindRequest = {
  input: string,
  type: 0 | 1 | 2, // Phone: 0, Email or Username: 1, Username: 2
  firstname?: string | null,
  lastname?: string | null,
  extrainput?: string | null 
}

export type AuthenticationResult = {
  Succeeded: boolean,
  uid?: string,
  RequiresVerificationCode: boolean,
  VerificationStatus?: string,
  VerificationOptions?: KeyValuePair[]
}

export interface ChangePasswordRequest extends BasePasswordRequest {
  currentpassword: string
  smsconsent: boolean
}

export type UserSession = {
  id: string,
  sid: string,
  ip?: string,
  clientname?: string,
  clientversion?: string,
  clienttype?: string,
  engine?: string,
  engineversion?: string,
  devicetype?: string,
  devicemodel?: string,
  devicebrand?: string,
  osname?: string,
  osshortname?: string,
  osversion?: string,
  osplatform?: string,
  sessionstartdate: Date,
  isbot?: boolean,
  authenticationtypedesc?: string,
  authenticationtype: number
}

interface BasePasswordRequest {
  newpassword: string,
  confirmpassword: string
}

export interface SpeechToTextConfig {
  subscriptionKey: string,
  region: string
}

export interface DeepgramConfig {
  apiKey: string
}

interface ResetPasswordor2fInput {
  type: number,
  uid?: string
}

export interface ResetPasswordRequest extends BasePasswordRequest {
  uid: string,
  token: string
}

export type UpdateCurrentUserRequest = {
  defaultTwoFactorAuthenticationMethod?: number | null;
}

export type TMacroLevel = 'PRODUCT' | 'ORGANIZATION' | 'PROVIDER'

export interface IMacro {
  id?: string;
  macroLevel: TMacroLevel,
  macroLevelId: string,
  macroKey: string,
  macroValue: string,
  firstName?: string,
  lastName?: string,
  shared?: boolean
}

export interface IMacroShared extends IMacro {
  authorName?: string,
};

export interface IMacroFilter {
  Id?: string,
  MacroLevel?: TMacroLevel;
  OrgId?: string | null, 
  ProductId?: string,
  UserId?: string,
  MaxReturnedRecords?: number,
  Shared?: boolean
}

export default class UserService extends CommonApi {
  loadUserFromStorage = async (store: any) => {
    try {
      let tokens : TokenInfo | undefined = getTokenInformationFromSession();
      (tokens !== undefined) ? store.dispatch(storeTokens(tokens)) : this.refreshToken(store);      
    } catch (e) {
      store.dispatch(storeUserError());
    }
  }

  Authenticate = async (username: string, password: string,store: any): Promise<AuthenticationResult> => {
    return await this.post(endpoints.AUTHENTICATE_USER, {
      "username": username,
      "password": password,
      "sourceRefId": ClientSource.Web
    })
      .then((response: AxiosResponse) => {
        setAuthHeader(response.data.accessToken);        
        store.dispatch(storeTokens(response.data));
        storeTokenInformationIntoSession(response.data);
        let result: AuthenticationResult = { Succeeded : true, RequiresVerificationCode : false };
        return result;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        if (error.response && error.response!.status === STATUS_FORBIDDEN) {  
          let responseData: any = error.response.data;          
          let result: AuthenticationResult = { Succeeded : false, 
                                             uid: responseData.uid,
                                             RequiresVerificationCode : true, 
                                             VerificationOptions: responseData.methods,
                                             VerificationStatus: responseData.message };
          return result;
        }
        let result: AuthenticationResult = { Succeeded : false , RequiresVerificationCode : false, 
          VerificationStatus: error?.response?.data ? typeof error?.response?.data === 'string' ? error.response.data : JSON.stringify(error.response.data) : '' };
        return result;
      });
  }

  getUser = async (store: any): Promise<User> => {
    return await this.get(endpoints.GET_USER)
      .then(response => {     
        store.dispatch(storeUser(response.data));   
        return response.data;
      })
      .catch(() => {
        return null;
      });
  }

  getUserById = async (userId: string): Promise<User> => {
    return await this.get(`${endpoints.GET_USER}/${userId}`)
      .then(response => {     
        return response.data;
      })
      .catch(() => {
        return null;
      });
  }

  getSpeechToTextConfig = async (): Promise<SpeechToTextConfig> => {
    const sessionSpeechToTextConfig = sessionStorage.getItem(SVN_SPEECH_TO_TEXT_CONFIG)
    if (sessionSpeechToTextConfig) {
        return JSON.parse(sessionSpeechToTextConfig)
    }
    return await this.get(endpoints.GET_ACCOUNT_SPEECH_TO_TEXT_CONFIG)
      .then(response => {     
        if (response.data)
          sessionStorage.setItem(SVN_SPEECH_TO_TEXT_CONFIG, JSON.stringify(response.data))    
        return response.data;
      })
      .catch(() => {
        return null;
      });
  }

  GetDeepgramConfig = async (): Promise<DeepgramConfig | null> => {
    const deepgramConfig = sessionStorage.getItem(SVN_DEEPGRAM_CONFIG)
    if (deepgramConfig) {
      return JSON.parse(deepgramConfig)
    }
    return await this.get(endpoints.GET_ACCOUNT_DEEPGRAM_CONFIG)
      .then(response => {
        if (response.data) {
          sessionStorage.setItem(SVN_DEEPGRAM_CONFIG, JSON.stringify(response.data))
        }
        return response.data;
      })
      .catch(() => {
        return null;
      })
  }

  UpdateSignature = async (signature: string): Promise<string|null|undefined> => {
    return await this.post(endpoints.USER_UPDATE_SIGNATURE, { signature }).then(response => {
      return response.data;
    })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  logOut = async (store: any) => {
    return await this.post(endpoints.LOGOUT)
      .then(() => {        
        store.dispatch(userSignedOut());    
      })
      .catch(() => {
        store.dispatch(storeUserError());
      });
  }

  checkSession = async (): Promise<boolean> => {
    return await this.post(endpoints.CHECK_SESSION)
      .then(() => {
        return true;
      })
      .catch(() => {
        logout();
        return false;
      });
  }

  refreshToken = async (store: any): Promise<string | undefined> => {
    let tokens : TokenInfo | undefined = getTokenInformationFromSession();
    if(tokens === undefined){
      tokens = { accessToken: null , refreshToken: null, signalRToken: null};
    }
    return await this.post(endpoints.REFRESH_TOKEN,tokens)
      .then((response: AxiosResponse) => {
        setAuthHeader(response.data.accessToken);        
        store.dispatch(storeTokens(response.data));
        storeTokenInformationIntoSession(response.data);
        return response.data.accessToken;
      })
      .catch(() => {
        logout();
        return undefined;
      });
  }

  checkVersion = async (): Promise<string|null|undefined> => {
    return await this.post(endpoints.CHECK_VERSION)
      .then((response) => {
        return response.data;
      })
      .catch(() => {
        return undefined;
      });
  }

  GetMenu = async (): Promise<IMenuItem[]> => {
    return await this.get(endpoints.GET_MENU)
      .then(response => {
        return response.data;
      })
      .catch(() => {
        return null;
      });
  }

  GetUserPermissions = async (): Promise<string[]> => {
    return await this.get(endpoints.GET_USER_PERMISSIONS).then(response => {
      return response.data;
    })
      .catch(() => {
        return null;
      });
  }

  UpdateCurrentUser = async (updateCurrentUserRequest: UpdateCurrentUserRequest): Promise<IdentityResult> => {
    return await this.put(endpoints.PUT_USER, updateCurrentUserRequest)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  GetUserClaims = async (): Promise<KeyValuePair[]> => {
    return await this.get(endpoints.GET_USER_CLAIMS).then(response => {
      return response.data;
    })
      .catch(() => {
        return null;
      });
  }

  GetUserSessions = async (): Promise<UserSession[]> => {
    return await this.get(endpoints.GET_USER_SESSIONS).then(response => {
      return response.data;
    })
      .catch(() => {
        return null;
      });
  }

  SetUserClaim = async (claim: KeyValuePair): Promise<boolean> => {
    return await this.post(endpoints.UPDATE_CLAIM,claim)
    .then((response: AxiosResponse) => {
      return true;
    })
    .catch((error: AxiosError<{ additionalInfo: string }>) => {
      return false;
    });
  } 
  UpdateDetails = async (userRequest: InputUserRequest): Promise<IdentityResult> => {
    return await this.post(endpoints.UPDATE_USER, userRequest)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  loginWith2fCode = async (code: string,uid: string,store: any): Promise<string> => {
    return await this.post(endpoints.LOGIN_WITH_2F, {
      "code": code,
      "uid": uid
    })
      .then((response: AxiosResponse) => {
        setAuthHeader(response.data.accessToken);        
        store.dispatch(storeTokens(response.data));
        storeTokenInformationIntoSession(response.data);
        return "success";
      })
      .catch(() => {
        return "failed";
      });
  }

  verifyResetPasswordCode = async (code: string,uid: string): Promise<string | null> => {
    return await this.post(endpoints.VERIFY_RESET_PASSWORD_CODE, {
      "code": code,
      "uid": uid
    })
      .then((response: AxiosResponse) => {
        return response.data.token;
      })
      .catch(() => {
        return null;
      });
  }

  send2fCode = async (methodType: string,uid?: string): Promise<boolean> => {
    let type = 1;
    switch(methodType.toLowerCase()){
      case "sms":type=1;break;
      case "email":type=2;break;
      case "notificationemail":type=3;break;
    }
    let input: ResetPasswordor2fInput = { type: type , uid: uid}
    return await this.post(`${endpoints.USER_SEND_2F_CODE}` , input)
                     .then((response: AxiosResponse) => { return !!response })
                     .catch(() => { return false;});
  }

  sendResetPasswordCode = async (methodType: string,uid: string): Promise<boolean> => {
    let type = 1;
    switch(methodType.toLowerCase()){
      case "sms":type=1;break;
      case "email":type=2;break;
      case "notificationemail":type=3;break;
    }
    let input: ResetPasswordor2fInput = { type: type , uid: uid}
    return await this.post(`${endpoints.SEND_RESET_PASSWORD_CODE}` , input)
                     .then((response: AxiosResponse) => { return !!response })
                     .catch(() => { return false;});
  }

  ChangePassword = async (changePasswordRequest: ChangePasswordRequest): Promise<IdentityResult> => {
    return await this.post(endpoints.USER_CHANGE_PASSWORD, changePasswordRequest)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  ResetPassword = async (resetPasswordRequest: ResetPasswordRequest): Promise<IdentityResult> => {
    return await this.post(endpoints.USER_RESET_PASSWORD, resetPasswordRequest)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  UploadPhoto= async (formData: FormData): Promise<boolean> => {
    return await this.post(endpoints.USER_UPLOAD_PHOTO, formData)
      .then(() => {
        return true;
      })
      .catch(() => {
        return false;
      });
  }

  DeletePhoto= async (): Promise<boolean> => {
    return await this.delete(endpoints.USER_DELETE_PHOTO)
      .then(() => {
        return true;
      })
      .catch(() => {
        return false;
      });
  }

  FindAccount = async (request: AccountFindRequest) : Promise<object> => {
    return await this.post(endpoints.FIND_USER_ACCOUNT, request)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  // ----------------- //
  // MACRO
  // ----------------- //
  createMacro = async (macro: IMacro): Promise<IdentityResult> => {
    return await this.post(endpoints.POST_MACRO, macro)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
  updateMacro = async (macroId:string, macro: IMacro): Promise<IdentityResult> => {
    return await this.put(`${endpoints.PUT_MACRO}/${macroId}`, macro)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
  deleteMacro= async (macroId:string): Promise<boolean> => {
    return await this.delete(`${endpoints.DELETE_MACRO}/${macroId}`)
      .then(() => {
        return true;
      })
      .catch(() => {
        return false;
      });
  }
  getMacros = async (filter?:IMacroFilter): Promise<IMacro[]> => {
    return await this.get(endpoints.GET_MACROS, filter)
      .then(response => {
        return response.data
      })
      .catch(() => {
        return null;
      });
  }
}

