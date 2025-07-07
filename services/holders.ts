import { getApiBaseUrl } from '@/utils/apiConfig';

const baseUrl = getApiBaseUrl();
import type { SearchMenuApiResponse, ApiResponse } from "@/types/SearchMenu";
import { ChartDataType } from "@/types/DirectorHoldings";
import type {
  APIResponse,
  HolderData,
  HolderDataWithDate,
  HolderMonthData,
  DirectorHoldingsData,
  Month,
  DirectorHolding,
  HoldingData,
  Holding,
} from "@/types/DirectorHoldings";

/**
 * 根據輸入框關鍵字搜尋股票
 * @param {string} searchValue // 搜尋的值，可能是股票名稱或是代碼
 * @returns {SearchMenuApiResponse}
 */
export const searchStockOrHolder = async (
  searchValue: string
): Promise<ApiResponse<SearchMenuApiResponse>> => {
  const response = await fetch(
    `${baseUrl}/autocomplete?keyword=${searchValue}`,
    {
      method: "GET",
    }
  );
  const data = await response.json();
  return data;
};

/**
 * 根據股票代碼取得該公司的董監持股資訊
 * @param {string} symbol
 * @returns {APIResponse<HolderData>}
 */
export const getInsidersOwnership = async (
  symbol: string = "2330"
): Promise<APIResponse<HolderData>> => {
  const response = await fetch(`${baseUrl}/director-holders/${symbol}`, {
    method: "GET",
  });
  return await response.json();
};

/**
 * 根據董監名稱取得其歷史每月持股
 * @param {string} directorName
 * @returns {APIResponse<DirectorHolding>}
 */

export const getSharedHoldingStatusByDirectorName = async (
  directorName: string
): Promise<APIResponse<DirectorHolding>> => {
  // http://35.201.227.90/api/director-holdings/陳進財
  const response = await fetch(`${baseUrl}/director-holdings/${directorName}`, {
    method: "GET",
  });
  return await response.json();
};

/**
 * 取得最新一個月份的董監持股
 * @param {{[key:string] : string}} data
 * @returns {string[]}
 */
export const getDefaultSelectedHolders = (data: {
  [key: string]: number;
}): string[] => {
  return Object.keys(data)
    .filter((holder: string) => holder !== "date")
    .map((holder: string) => holder)
    .toSorted((a: string, b: string) => data[b] - data[a]);
};

/**
 * 轉換至圖表格式
 * @param {HolderDataWithDate[]} data - 包含董監持股資料的陣列
 * @param {Object[]} data[].holders - 每筆資料的持股人列表
 * @param {string} data[].holders[].name - 持股人姓名
 * @param {number} data[].holders[].lots - 持股數量
 * @param {number} data[].holders[].rate - 持股比例
 * @param {number} data[].holders[].withRelatedPartyLots - 含關係人持股數量
 * @param {number} data[].holders[].withRelatedPartyRate - 含關係人持股比例
 * @returns {DirectorHoldingsData} - 轉換後的圖表資料
 */

/**
 * 股票角度，轉換原始資料成圖表資料
 * @param data
 * @returns
 */
export const convertToChartData = (
  data: HolderDataWithDate[]
): DirectorHoldingsData => {
  const result = _createObjectWithEnum(ChartDataType);
  for (const key in result) {
    result[key] = _createBaseStructure(data);
  }
  data.forEach((item: any, index: number) => {
    item.holders.forEach((holder: any) => {
      result.lots[index][holder.name] = holder.lots;
      result.rate[index][holder.name] = holder.rate;
      result.withRelatedPartyLots[index][holder.name] =
        holder.withRelatedPartyLots;
      result.withRelatedPartyRate[index][holder.name] =
        holder.withRelatedPartyRate;
    });
  });

  return {
    lots: result.lots,
    rate: result.rate,
    withRelatedPartyLots: result.withRelatedPartyLots,
    withRelatedPartyRate: result.withRelatedPartyRate,
  } as DirectorHoldingsData;
};

const _createBaseStructure = (
  data: HolderDataWithDate[] | HoldingData[]
): HolderMonthData[] => {
  return data?.map((item) => ({ date: `${item.year}-${item.month}` }));
};

const _createObjectWithEnum = <T extends Record<string, string>>(
  enumType: T
): Record<string | number, any[]> => {
  const result: Record<string | number, any[]> = {};
  for (const key in enumType) {
    Object.assign(result, { [enumType[key]]: [] });
  }
  return result;
};

/**
 * 把股票每月董監資料轉成表格格式
 */

export const convertToTableData = (data: HolderDataWithDate[]) => {
  return data.reduce((acc: any, curr) => {
    const monthKey = `${curr.year}-${curr.month}`;
    const holders = curr.holders;
    acc[monthKey] = holders.map((holder) => {
      return {
        name: holder.name,
        lots: holder.lots,
        onboardLots: holder.onboardLots,
        rate: holder.rate,
        titles: holder.titles,
        pledgeLots: holder.pledgeLots,
        withRelatedPartyLots: holder.withRelatedPartyLots,
        withRelatedPartyRate: holder.withRelatedPartyRate,
        withRelatedPartyPledgeLots: holder.withRelatedPartyPledgeLots,
        withRelatedPartyPledgeRate: holder.withRelatedPartyPledgeRate,
      };
    });
    return acc;
  }, {});
};

/**
 * 轉換董監姓名的資料為表格
 * @param data
 * @returns
 */

export const convertDirectorNameHoldingToTable = (data: any[]) => {
  return data.reduce((acc: any, curr) => {
    const monthKey = `${curr.year}-${curr.month}`;
    const holdings = curr.holdings;
    acc[monthKey] = holdings.map((h: Holding) => {
      return {
        name: h.name,
        lots: h.lots,
        rate: h.rate,
        titles: h.titles,
        withRelatedPartyLots: h.withRelatedPartyLots,
        withRelatedPartyRate: h.withRelatedPartyRate,
      };
    });
    return acc;
  }, {});
};

/**
 * 取得所有月份資料
 */

export const getAllMonths = (
  data: ApiResponse<HolderData | DirectorHolding>
): Month[] => {
  const monthsData = data.data.hasOwnProperty("holderData")
    ? (data.data as HolderData).holderData
    : (data.data as DirectorHolding).holdingData;
  return monthsData
    .map((item) => {
      return {
        month: `${item.year}-${item.month}`,
        value: `${item.year}-${item.month}`,
      };
    })
    .toSorted((a, b) => b.month.localeCompare(a.month));
};

/**
 * 董監人名角度，轉換原始資料成圖表資料
 * @param data
 * @returns
 */
export const convertToHoldingChartData = (
  data: HoldingData[]
): DirectorHoldingsData => {
  const result = _createObjectWithEnum(ChartDataType);
  for (const key in result) {
    result[key] = _createBaseStructure(data);
  }
  data?.forEach((item: HoldingData, index: number) => {
    item.holdings.forEach((h: Holding) => {
      result.lots[index][h.name] = h.lots;
      result.rate[index][h.name] = h.rate;
      result.withRelatedPartyLots[index][h.name] = h.withRelatedPartyLots;
      result.withRelatedPartyRate[index][h.name] = h.withRelatedPartyRate;
    });
  });

  return {
    lots: result.lots,
    rate: result.rate,
    withRelatedPartyLots: result.withRelatedPartyLots,
    withRelatedPartyRate: result.withRelatedPartyRate,
  } as DirectorHoldingsData;
};

/**
 * 將董監持股資料轉換成 table資料
 */
