import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import appsettings from "appsettings";
import { tokenSessionItemKey } from "constants/globalConstants";

export default class SignalRService {

  buildSignalRConnection = () => {
    return this.BuildConnection(`${appsettings.API_URL}/signalrhub`);
  }
  
  BuildConnection = (url: string) =>
    new HubConnectionBuilder()
      .withUrl(url, {
        accessTokenFactory: async () => {
          let tokensString = sessionStorage.getItem(tokenSessionItemKey);
          if (tokensString !== null) {
            let parsedTokens = JSON.parse(tokensString);
            return parsedTokens.st || "";
          }
          return "";
        },
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: () => 1000,
      })
      .configureLogging(LogLevel.Information)
      .build();
}
