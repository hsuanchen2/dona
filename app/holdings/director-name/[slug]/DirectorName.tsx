"use client";
import { useEffect, useState } from "react";
import { useParams, notFound } from "next/navigation";
import { getSharedHoldingStatusByDirectorName } from "@/services/holders";
import { ChartModuleType } from "@/types/DirectorHoldings";
import ChartModule from "@components/directors/ChartModule";

interface IProps {
  initialData: any;
  initialDirectorName: string;
}
export default function DirectorName(props: IProps) {
  const { initialData, initialDirectorName } = props;
  const params = useParams();
  const [isFetchingData, setIsFetchingData] = useState<boolean>(false);
  const [directorName, setDirectorName] = useState<string>("");
  const [rawHoldingData, setRawHoldingData] = useState<any>(() => initialData);
  const getHoldingData = async (directorName: string) => {
    try {
      setIsFetchingData(true);
      const rawData = await getSharedHoldingStatusByDirectorName(directorName);
      setRawHoldingData(rawData);
    } catch (error) {
      console.log(error);
    } finally {
      setIsFetchingData(false);
    }
  };
  useEffect(() => {
    if (!params.slug) return;
    const decodedName = decodeURIComponent(params.slug as string);
    setDirectorName(decodedName);
    if (params.slug !== initialDirectorName) {
      getHoldingData(params.slug as string);
    }
  }, [params.slug]);
  return (
    <>
      <ChartModule
        rawData={rawHoldingData}
        isLoadingChartData={isFetchingData}
        type={ChartModuleType.Holding}
      />
    </>
  );
}
