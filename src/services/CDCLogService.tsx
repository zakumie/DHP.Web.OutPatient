import PageFilter from 'common/PageFilter';
import CommonApi from './CommonApi';
import endpoints from './endpoints.json';
import { AxiosError } from 'axios';
import PageResponse from 'common/PageResponse';

export type CDCLogFilterModel = {
  tableName?: string,
  fromDate?: string,
  toDate?: string,
  localTime?: string,
  operation?: string,
  userName?: string,
} & PageFilter;

export default class CDCLogService extends CommonApi {

  GetCDCLogPaging = async (filter: CDCLogFilterModel): Promise<PageResponse<any>> => {
    return await this.post(endpoints.GET_CDC_DATATABLES, filter)
      .then(response => {
        return response.data;
      }).catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  getCDCColumnsByTable = async (tableName: string): Promise<string[]> => {
    return await this.get(`${endpoints.GET_CDC_COLUMNS}?tableName=${tableName}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  };
  getCDCTable = async (): Promise<string[]> => {
    return await this.get(`${endpoints.GET_CDC_TABLES}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  };
}
