/**
 * 把數據轉換成推疊線圖的格式
 * @param data
 */
export const convertInsiderOwenership = (data: any): any[] => {
  console.log(data);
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
  console.log(result);
  return result;
};
