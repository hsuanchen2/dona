import type {
  APIResponse,
  HolderData,
  HolderDataWithDate,
} from "@/types/directorHoldings";

/**
 * 把數據轉換成推疊線圖的格式
 * @param data
 */
export const convertInsiderOwnership = (data: HolderDataWithDate[]): any => {
  const result: any = {
    lots: null,
    rate: null,
  };

  const lots: { date: string; [key: string]: any }[] = data.map(
    (item: HolderDataWithDate) => {
      return {
        date: `${item.year}-${item.month}`,
      };
    }
  );

  const rate: { date: string; [key: string]: any }[] = data.map(
    (item: HolderDataWithDate) => {
      return {
        date: `${item.year}-${item.month}`,
      };
    }
  );

  data.forEach((item: any, index: number) => {
    item.holders.forEach((holder: any) => {
      lots[index][holder.name] = holder.lots;
      rate[index][holder.name] = holder.rate;
    });
  });

  result.lots = lots;
  result.rate = rate;

  return result;
};

/**
 * 轉換千分位逗號
 */

export const numberWithCommas = (num: number): string => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

/**
 * 取得單月持股資料，並抓持股最多的前10人, 若持股人數不足10人，則抓全部
 */

export const getDefaultSelectedHolders = (data: {
  [key: string]: number;
}): string[] => {
  const holders = Object.keys(data).filter(
    (holder: string) => holder !== "date"
  );
  // const holdersCount: number = holders.length;
  const defaultHolders = holders
    .map((holder: string) => {
      return holder;
    })
    .sort((a: string, b: string) => {
      return data[b] - data[a];
    });
  // .slice(0, holdersCount < 10 ? holdersCount : numbersToSelect);
  return defaultHolders;
};
