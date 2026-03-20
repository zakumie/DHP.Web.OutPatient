import { AxiosError } from 'axios';
import CommonApi from './CommonApi';
import endpoints from './endpoints.json'

export default class TextAnalyzerService extends CommonApi {
  AnalyzeText = async (text: string[]): Promise<any> => {
    return await this.post(endpoints.ANALYZE_TEXT, text)
    .then(response => {
      return response.data;
    })
    .catch((error: AxiosError<{ additionalInfo: string }>) => {
      return null;
    });
  }
}
