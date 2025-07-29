export interface APIResponse<T> {
  data: T;
  statusCode?: number;
  message?: string;
}

/**
 * 董監名稱出發的持股狀況
 */

export interface DirectorHolding {
  name: string;
  holdingData: Array<HoldingData>;
}

export interface HoldingData {
  year: string;
  month: string;
  holdings: Array<Holding>;
}

export interface Holding {
  symbol: string;
  name: string; // 公司正式名稱
  stockName: string; // 股票名稱
  titles: Array<string>;
  lots: number;
  rate: number;
  withRelatedPartyLots: number;
  withRelatedPartyRate: number;
}

/**
 * 股票出發的董監持股狀況
 */
export interface Holder {
  name: string; // 董監姓名
  stockName?: string; // 股票名稱
  symbol?: string; // 股票代碼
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
  year: number;
  month: number;
  holders: Holder[];
}

export interface HoldingDataWithDate {
  year: number;
  month: number;
  holding: Holding[];
}

export interface HolderData {
  holderData: HolderDataWithDate[];
  name: string;
  stockName: string;
  symbol: string;
}

export interface HolderMonthData {
  date: string;
  [holderName: string]: string | number;
}

export interface StockInfo {
  name: string;
  symbol: string;
}

export interface StockData {
  ownershipData: DirectorHoldingsData | null;
  latestHolderData: HolderMonthData;
  stockInfo: StockInfo;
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

export interface MonthlyDirectorData {
  name: string;
  stockName: string;
  symbol: string;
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

export type ListStatus = "全選" | "全不選" | "只選最新一個月" | "自訂";

export interface DirectorTableHeaders {
  text: string;
  key: string;
}

// 股票的表格資料
export interface DirectorTableData {
  [key: string]: Holder[];
}

export interface HolderTableData {
  [key: string]: Holding[];
}

// 基礎的 Chart Module 數據結構
export interface BaseChartModuleData {
  latestHolderData: { [key: string]: string | number };
  ownershipData: DirectorHoldingsData | null;
}

// 股票出發的董監持股資料
export interface HolderChartModuleData extends BaseChartModuleData {
  stockInfo: { name: string; symbol: string };
  directorData?: never;
}

// 董監出發的歷史持股資料
export interface DirectorChartModuleData extends BaseChartModuleData {
  directorData: { name: string };
  stockInfo?: never;
}

// 聯合類型
export type ChartModuleData =
  | HolderChartModuleData
  | DirectorChartModuleData
  | null;
