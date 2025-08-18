"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getSharedHoldingStatusByDirectorName } from "@/services/holdings/holders";
import { ChartModuleType } from "@/enums/DirectorChart/directorChart";
import ChartModule from "@components/holdings/ChartModule";
import type { DirectorHolding } from "@/types/DirectorHoldings";

interface IProps {
  initialData: { data: DirectorHolding };
  initialDirectorName: string;
}

export default function DirectorName(props: IProps) {
  const { initialData, initialDirectorName } = props;
  const params = useParams();
  const [rawHoldingData, setRawHoldingData] = useState<{
    data: DirectorHolding;
  }>(() => initialData);
  const getHoldingData = async (directorName: string) => {
    try {
      const rawData = await getSharedHoldingStatusByDirectorName(directorName);
      setRawHoldingData(rawData);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    if (!params.slug) return;
    if (params.slug !== initialDirectorName) {
      getHoldingData(params.slug as string);
    }
  }, [params.slug]);

  useEffect(() => {
    const lastIdx = rawHoldingData.data.holdingData.length - 1;
    const latestHoldingSymbol =
      rawHoldingData.data.holdingData[lastIdx].holdings[0].symbol;
    localStorage.setItem(
      "directorLatestHoldingStockSymbol",
      latestHoldingSymbol
    );
  }, []);
  return (
    <>
      <ChartModule rawData={rawHoldingData} type={ChartModuleType.Holding} />
    </>
  );
}
