// ECharts 配置和類型定義示例
// 基於官方文檔: https://echarts.apache.org/handbook/en/basics/import/#creating-an-option-type-in-typescript

import * as echarts from 'echarts/core';
import {
  LineChart,
} from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DatasetComponent,
  TransformComponent
} from 'echarts/components';
import { LabelLayout, UniversalTransition } from 'echarts/features';
import { CanvasRenderer } from 'echarts/renderers';
import type {
  LineSeriesOption,
} from 'echarts/charts';
import type {
  TitleComponentOption,
  TooltipComponentOption,
  GridComponentOption,
  LegendComponentOption,
  DatasetComponentOption
} from 'echarts/components';
import type { 
  ComposeOption, 
} from 'echarts/core';

// 註冊所需的組件
echarts.use([
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DatasetComponent,
  TransformComponent,
  LineChart,
  LabelLayout,
  UniversalTransition,
  CanvasRenderer
]);

// 創建嚴格的 Option 類型（官方推薦）
export type StrictEChartsOption = ComposeOption<
  | LineSeriesOption
  | TitleComponentOption
  | TooltipComponentOption
  | GridComponentOption
  | LegendComponentOption
  | DatasetComponentOption
>;

// 使用示例
export const createStrictOption = (): StrictEChartsOption => {
  return {
    dataset: {
      source: [
        { date: '2023-01', value: 100 },
        { date: '2023-02', value: 120 },
      ]
    },
    xAxis: {
      type: 'category',
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        type: 'line',
        smooth: true,
      }
    ]
  };
};

export { echarts };
