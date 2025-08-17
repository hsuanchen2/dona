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
import { ChartDataType } from "@/enums/DirectorChart/directorChart";
import type { ApiResponse } from "@/types/SearchMenu";

/**
 * 取得最新一個月份的董監持股
 * @param {{[key:string] : string}} data
 * @returns {string[]}
 */
export const getDefaultSelectedHolders = (data: {
  [key: string]: number | string;
}): string[] => {
  return Object.keys(data)
    .filter((holder: string) => holder !== "date")
    .map((holder: string) => holder) // 過濾掉可能的空值
    .toSorted(
      (a: string, b: string) => (data[b] as number) - (data[a] as number)
    ); // 依照持股數量 DESC 排序
};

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
