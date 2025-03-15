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
  holders: Holder[];
  year: number;
  month: number;
}

export interface HolderData {
  holderData: HolderDataWithDate[];
  name: string;
  stockName: string;
  symbol: string;
}

export enum DisplayedDataType {
  LOTS = "lots",
  RATE = "rate",
}

export interface HolderMonthData {
  date: string;
  [holderName: string]: string;
}

export interface DirectorHoldingsData {
  lots: HolderMonthData[];
  rate: HolderMonthData[];
  withRelatedPartyLots: HolderMonthData[];
  withRelatedPartyRate: HolderMonthData[];
}

export interface ChartData {
  [key: string]: HolderMonthData[] | null;
}

export enum ChartDataType {
  LOTS = "lots",
  RATE = "rate",
  WITH_RELATED_PARTY_LOTS = "withRelatedPartyLots",
  WITH_RELATED_PARTY_RATE = "withRelatedPartyRate",
}
