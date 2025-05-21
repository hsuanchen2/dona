import { Metadata } from "next";
import ShareHolders from "./DirectorHolding";
import { getInsidersOwnership } from "@/services/holders";
interface MetaDataProps {
  params: { slug: string };
}

export async function generateMetadata({
  params,
}: MetaDataProps): Promise<Metadata> {
  // 直接調用 API 獲取數據
  params = await params;
  const stockSymbol = await params.slug;
  const stockData = await getInsidersOwnership(stockSymbol);
  const stockName = stockData.data.stockName;

  // TODO:
  // 新增 SEO metadata
  return {
    title: `${stockSymbol} ${stockName} | 董監持股狀況`,
    description: `${stockSymbol} ${stockName} 董監持股狀況，每月持股狀態`,
    // openGraph: null,
    // keywords: "${stockSymbol} ${stockName} 董監持股狀況"
  };
}

export default function Page() {
  return <ShareHolders />;
}
