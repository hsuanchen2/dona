import { getApiBaseUrl } from "@/utils/apiConfig";
import type { SearchMenuApiResponse, ApiResponse } from "@/types/SearchMenu";
import { ChartDataType } from "@/enums/DirectorChart/directorChart";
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
  DirectorTableData,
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
    `${getApiBaseUrl()}/autocomplete?keyword=${searchValue}`,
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
  const response = await fetch(`${getApiBaseUrl()}/director-holders/${symbol}`, {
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
  const response = await fetch(`${getApiBaseUrl()}/director-holdings/${directorName}`, {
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
  data.forEach((item: HolderDataWithDate, index: number) => {
    item.holders.forEach((holder) => {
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
  return data?.map((item) => {
    const formattedMonth =
      item.month.toString().length === 1
        ? `0${item.month}`
        : item.month.toString();
    return { date: `${item.year}-${formattedMonth}` };
  });
};

const _createObjectWithEnum = <T extends Record<string, string>>(
  enumType: T
) => {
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
  return data.reduce((acc: DirectorTableData, curr) => {
    const formattedMonth = curr.month.toString().padStart(2, "0");
    const monthKey = `${curr.year}-${formattedMonth}`;
    const holders = curr.holders;
    acc[monthKey] = holders?.map((holder) => {
      return {
        name: holder.name,
        ...(holder.symbol ? { symbol: holder.symbol } : {}),
        ...(holder.stockName ? { stockName: holder.stockName } : {}),
        lots: holder.lots,
        onboardLots: holder.onboardLots,
        rate: holder.rate,
        titles: holder.titles,
        pledgeLots: holder.pledgeLots,
        pledgeRate: holder.pledgeRate,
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

export const convertDirectorNameHoldingToTable = (data: HoldingData[]) => {
  return data.reduce((acc: any, curr) => {
    const formattedMonth = curr.month.toString().padStart(2, "0");
    const monthKey = `${curr.year}-${formattedMonth}`;
    const holdings = curr.holdings;
    acc[monthKey] = holdings.map((h: Holding) => {
      return {
        name: h.name,
        stockName: h.stockName,
        symbol: h.symbol,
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
      // 確保月份是兩位數格式
      const formattedMonth = item.month.toString().padStart(2, "0");
      return {
        month: `${item.year}-${formattedMonth}`,
        value: `${item.year}-${formattedMonth}`,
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
