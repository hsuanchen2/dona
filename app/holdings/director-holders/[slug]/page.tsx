// app/holdings/director-holders/[slug]/page.tsx
import { Metadata } from "next";
import ShareHolders from "./DirectorHolding";
import { getInsidersOwnership } from "@/services/holders";
import { notFound } from "next/navigation";
// 參考: https://react.dev/reference/react/cache
import { cache } from "react";

// 使用 cache 包裝資料獲取函數
const getStockData = cache(async (symbol: string) => {
  const data = await getInsidersOwnership(symbol);
  if (!data || data.statusCode === 404) {
    notFound();
  }
  return data;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const stockData = await getStockData(slug);
  return {
    title: `${slug} ${stockData.data.stockName} | 董監持股狀況`,
    description: `${slug} ${stockData.data.stockName} 董監持股狀況，每月持股狀態`,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const stockData = await getStockData(slug);
  return <ShareHolders initialData={stockData} initialId={slug} />;
}
