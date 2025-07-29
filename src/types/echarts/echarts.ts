// ECharts Tooltip 參數的通用接口
export interface EChartsTooltipParam<T = Record<string, any>> {
  componentType: string;
  componentSubType: string;
  componentIndex: number;
  seriesType: string;
  seriesIndex: number;
  seriesId: string;
  seriesName: string;
  name: string;
  dataIndex: number;
  data: T;
  value: T;
  color: string;
  dimensionNames: string[];
  encode: {
    x: number[];
    y: number[];
  };
  $vars: string[];
  axisDim: string;
  axisIndex: number;
  axisType: string;
  axisId: string;
  axisValue: string;
  axisValueLabel: string;
  marker: string;
}

export interface HoldingTooltipData {
  date: string;
  [holderName: string]: number | string; // 持股人姓名對應持股數量
}

// 專門用於你的應用的 Tooltip 參數類型
export type HoldingTooltipParam = EChartsTooltipParam<HoldingTooltipData>;

// legend 點擊的參數

export interface DirectorLegendsParam {
  name: string;
  selected: { [key: string]: boolean };
  type: string;
}

// UpdateAxisPointer 事件的軸資訊
export interface UpdateAxisPointerAxisInfo {
  axisDim: string;
  axisIndex: number;
  value: number;
}

// UpdateAxisPointer 事件參數
export interface UpdateAxisPointerParams {
  seriesIndex: number;
  dataIndexInside: number;
  dataIndex: number;
  axesInfo: UpdateAxisPointerAxisInfo[];
  type: "updateaxispointer";
}

// Tooltip formatter 函數接收的參數數組
export type EChartsTooltipParams<T = Record<string, any>> =
  EChartsTooltipParam<T>[];
export type HoldingTooltipParams = HoldingTooltipParam[];
