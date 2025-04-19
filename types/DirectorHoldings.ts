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
  onboardLots: number; // 選任時持股
  pledgeLots: number; // 設質股數
  pledgeRate: number; // 設質股數佔持股比例
  withRelatedPartyPledgeRate: number; // 關係人設質股數佔持股比例
  withRelatedPartyPledgeLots: number; // 關係人設質股數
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

export interface MonthlyDirectorData {
  name: string;
  titles: string[];
  onboardLots: number;
  lots: number;
  rate: number;
  pledgeLots: number;
  withRelatedPartyRate: number;
  withRelatedPartyLots: number;
  withRelatedPartyPledgeLots: number;
  withRelatedPartyPledgeRate: number;
}

export interface Month {
  month: string;
  value: string;
}
