"use client";
import { FieldDefinition } from "@/components/directors/FieldDefinition";
import ChartModule from "@/components/directors/ChartModule";
import { Box } from "@mui/material";
import { useEffect } from "react";
import { APIResponse, HolderData } from "@/types/DirectorHoldings";
import { ChartModuleType } from "@/enums/DirectorChart/directorChart";
// hydration issues with the way mui components imported
// https://github.com/mui/material-ui/issues/43517

interface IProps {
  initialData: APIResponse<HolderData>;
  initialId: string;
}
export default function ShareHolders(props: IProps) {
  const { initialData } = props;
  const rawData = initialData;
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
        <ChartModule rawData={rawData} type={ChartModuleType.Holder} />
        <FieldDefinition />
      </Box>
    </>
  );
}
