/**
 * 把數據轉換成推疊線圖的格式
 * @param data
 */
export const convertInsiderOwenership = (data: any): any[] => {
  const result = data.map((item: any) => {
    return {
      date: `${item.year}-${item.month}`,
    };
  });
  data.forEach((item: any, index: number) => {
    item.holders.forEach((holder: any) => {
      result[index][holder.name] = holder.lots;
    });
  });
  return result;
};

/**
 * 轉換千分位逗號
 */

export const numberWithCommas = (num: number): string => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};
