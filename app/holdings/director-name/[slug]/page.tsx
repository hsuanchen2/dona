import { Metadata } from "next";
import DirectorName from "./DirectorName";
import { getInsidersOwnership } from "@/services/holders";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug: directorName } = await params;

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

export default function Page() {
  return <DirectorName />;
}
