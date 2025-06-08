import { Metadata } from "next";
import { notFound } from "next/navigation";
import DirectorName from "./DirectorName";
import { getSharedHoldingStatusByDirectorName } from "@/services/holders";
import { cache } from "react";
// todo 在server component 拿資料丟給 client

const getDirectorData = cache(async (symbol: string) => {
  console.log("get director data");
  const data = await getSharedHoldingStatusByDirectorName(symbol);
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
  try {
    const { slug: directorName } = await params;
    // console.log("directorName", decodeURIComponent(directorName));
    if (!directorName) notFound();
    return {
      title: `${decodeURIComponent(directorName)} | 每月持股狀況`,
      description: `${decodeURIComponent(directorName)} | 每月持股狀況`,
    };
  } catch (error) {
    console.error("Metadata generation error:", error);
    return {
      title: "董監持股",
      description: "董監每月持股狀況查詢",
    };
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: directorName } = await params;
  const data = await getDirectorData(decodeURIComponent(directorName));
  if (data.statusCode === 404) {
    notFound();
  }
  return <DirectorName initialData={data} initialDirectorName={directorName} />;
}
