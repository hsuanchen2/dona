import type {
  // 引入線型圖的系列選項類型
  LineSeriesOption,
} from "echarts/charts";

import type {
  // 引入組件選項類型
  TitleComponentOption,
  TooltipComponentOption,
  GridComponentOption,
  LegendComponentOption,
  DatasetComponentOption,
} from "echarts/components";

import type { ComposeOption } from "echarts/core";

// 創建只包含所需組件和圖表的 Option 類型
export type EChartsOption = ComposeOption<
  | LineSeriesOption
  | TitleComponentOption
  | TooltipComponentOption
  | GridComponentOption
  | LegendComponentOption
  | DatasetComponentOption
>;

// Legend select changed 事件參數類型
export interface LegendSelectChangedParams {
  type: "legendselectchanged";
  name: string;
  selected: { [key: string]: boolean };
}

// ECharts 實例的 getOption 返回類型
export interface EChartsOptionInstance {
  legend?: Array<{
    selected?: { [key: string]: boolean };
  }>;
  xAxis?: Array<{
    axisLabel?: {
      color?: string;
    };
  }>;
  yAxis?: Array<{
    axisLabel?: {
      color?: string;
    };
  }>;
  tooltip?: Array<{
    backgroundColor?: string;
    textStyle?: {
      color?: string;
    };
    formatter?: (params: any[]) => string;
  }>;
  dataset?: Array<{
    source?: any[];
  }>;
  color?: string[];
  [key: string]: any;
}

// 為你的特定圖表創建一個更寬鬆的類型
export interface ChartOption {
  [key: string]: any;
  dataset?: {
    dimensions: string[];
    source: Array<{ [key: string]: any }>;
  };
  color?: string[];
  emphasis?: {
    focus: string;
  };
  tooltip?: {
    confine?: boolean;
    show?: boolean;
    enterable?: boolean;
    appendTo?: HTMLElement | string | null;
    trigger?: string;
    position?: string;
    backgroundColor?: string;
    textStyle?: {
      color?: string;
      fontWeight?: number;
    };
    borderRadius?: number;
    formatter?: (params: any[], displayType?: any) => string;
  };
  legend?: {
    show?: boolean;
    type?: string;
    icon?: string;
    padding?: number[];
    selected?: { [key: string]: boolean };
  };
  grid?: {
    left?: string;
    right?: string;
    bottom?: string;
    top?: string;
    containLabel?: boolean;
  };
  xAxis?: {
    type?: string;
    boundaryGap?: boolean;
    axisLabel?: {
      color?: string;
      verticalAlign?: string;
      margin?: number;
    };
    axisPointer?: {
      snap?: boolean;
      lineStyle?: {
        color?: string;
        width?: number;
      };
    };
  };
  yAxis?: {
    type?: string;
    axisLabel?: {
      margin?: number;
      color?: string;
    };
  };
  series?: Array<{
    name: string;
    type: "line";
    smooth: boolean;
    showSymbol: boolean;
  }>;
}
