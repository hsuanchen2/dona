"use client";
import { FieldDefinition } from "@/components/directors/FieldDefinition";
import ChartModule from "@/components/directors/ChartModule";

import { Box } from "@mui/material";
import { useState, useEffect } from "react";
import { APIResponse, HolderData } from "@/types/DirectorHoldings";
import { getInsidersOwnership } from "@/services/holders";
import { useParams } from "next/navigation";
import { ChartModuleType } from "@/types/DirectorHoldings";
// hydration issues with the way mui components imported
// https://github.com/mui/material-ui/issues/43517

interface IProps {
  initialData: any;
  initialId: string;
}
export default function ShareHolders({ initialData, initialId }: IProps) {
  const params = useParams();
  const [rawData, setRawData] = useState<APIResponse<HolderData> | null>(
    () => initialData
  );
  const [isLoadingChartData, setIsLoadingChartData] = useState<boolean>(true);
  useEffect(() => {
    const latestIdx = (rawData?.data.holderData?.length ?? 1) - 1;
    const currentDirector = rawData?.data.holderData[latestIdx].holders[0].name;
    localStorage.setItem("currentDirector", currentDirector ?? "");
  }, []);
  // 拿圖表資料
  const getStockOwnership = async (symbol: string): Promise<void> => {
    try {
      setIsLoadingChartData(true);
      const data = await getInsidersOwnership(symbol);
      if (!data || data.statusCode === 404) {
      }
      setRawData(data);
    } catch (error: any) {
      console.log(error);
    } finally {
      setIsLoadingChartData(false);
    }
  };

  useEffect(() => {
    if (!params.slug) return;
    // 如果相同，代表 server component 已經拿到資料了
    if (params.id !== initialId) {
      getStockOwnership(params.slug as string);
    }
  }, [params.slug]);

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <ChartModule
          rawData={rawData}
          isLoadingChartData={isLoadingChartData}
          type={ChartModuleType.Holder}
        />
        <FieldDefinition />
      </Box>
    </>
  );
}
