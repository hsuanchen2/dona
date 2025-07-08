import { Metadata } from "next";
import { notFound } from "next/navigation";
import DirectorName from "./DirectorName";
import { getSharedHoldingStatusByDirectorName } from "@/services/holders";
import { cache } from "react";

const getDirectorData = cache(async (symbol: string) => {
  const data = await getSharedHoldingStatusByDirectorName(
    decodeURIComponent(symbol)
  );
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
  const data = await getSharedHoldingStatusByDirectorName(
    decodeURIComponent(directorName)
  );

  if (data.statusCode === 404) {
    notFound();
  }
  return <DirectorName initialData={data} initialDirectorName={directorName} />;
}
