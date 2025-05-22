import { Metadata } from "next";
import ShareHolders from "./DirectorHolding";
import { getInsidersOwnership } from "@/services/holders";

// 更新接口定義

type MetaDataProps = { params: { slug: string } };
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug: stockSymbol } = await params;
    const stockData = await getInsidersOwnership(stockSymbol);
    const stockName = stockData.data.stockName;

    return {
      title: `${stockSymbol} ${stockName} | 董監持股狀況`,
      description: `${stockSymbol} ${stockName} 董監持股狀況，每月持股狀態`,
    };
  } catch (error) {
    console.error("Metadata generation error:", error);
    return {
      title: "董監持股狀況",
      description: "董監持股狀況查詢",
    };
  }
}

// 更新 Page 組件也接收 params
export default function Page({ params }: Props) {
  return <ShareHolders />;
}
