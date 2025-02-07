export interface APIResponse<T> {
  data: T;
}
export interface Holder {
  name: string; // 董監姓名
  rate: number; // 持股比例
  withRelatedPartyRate: number; // 關係人持股比例
  titles: string[]; // 職稱
  lots: number; // 持股張數
  withRelatedPartyLots: number; // 關係人持股比例
}

export interface HolderDataWithDate {
  Holders: Holder[];
  year: number;
  month: number;
}

export interface HolderData {
  holderData: HolderDataWithDate[];
  name: string;
  stockName: string;
  symbol: string;
}

export enum  DisplayedDataType {
  Lots = 'lots', 
  Rate = 'rate',
}
