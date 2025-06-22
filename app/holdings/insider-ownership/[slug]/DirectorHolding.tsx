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
export default function ShareHolders(props: IProps) {
  const { initialData, initialId } = props;
  const params = useParams();
  const [rawData, setRawData] = useState<APIResponse<HolderData> | null>(
    () => initialData
  );
  const [isLoadingChartData, setIsLoadingChartData] = useState<boolean>(false);
  useEffect(() => {
    const latestIdx = (rawData?.data.holderData?.length ?? 1) - 1;
    const currentDirector = rawData?.data.holderData[latestIdx].holders[0].name;
    localStorage.setItem("currentDirector", currentDirector ?? "");
  }, []);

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
