# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 開發指令

### 核心指令
- `npm run dev` - 啟動開發伺服器 (localhost:3000)
- `npm run build` - 建置正式版本
- `npm run start` - 啟動正式版伺服器
- `npm run lint` - 執行 ESLint 檢查程式碼品質

### Docker 指令
- `docker build -t my-app .` - 建置 Docker 映像檔
- `docker-compose up` - 使用 Docker Compose 執行

## 專案架構

### 技術堆疊
- **框架**: Next.js 15 with App Router
- **UI 函式庫**: Material-UI (MUI) v6 搭配自訂主題
- **圖表**: ECharts 搭配 echarts-for-react
- **樣式**: Emotion (CSS-in-JS) 搭配 MUI 主題系統
- **狀態管理**: Redux + React Hook Form
- **主題**: next-themes 用於深色/淺色模式切換
- **字體**: Google Fonts (Noto Sans TC, Roboto) + Geist 字體

### 關鍵目錄
- `app/` - Next.js App Router 頁面和版面配置
- `components/` - 按功能組織的可重複使用 UI 元件
- `services/` - API 服務函式 (holders.ts, contact.ts)
- `types/` - TypeScript 型別定義
- `theme/` - 自訂 MUI 主題配置和提供者
- `hooks/` - 自訂 React hooks
- `utils/` - 工具函式
- `enums/` - TypeScript 枚舉常數

### 架構模式

#### 主題系統
- 雙重主題提供者設定: `next-themes` + `CustomThemeProvider`
- 自訂 MUI 主題支援深色/淺色模式
- 字體配置包含繁體中文 (Noto Sans TC) 和英文 (Roboto)
- 兩種主題的自訂色彩調色盤和陰影

#### API 結構
- `services/` 目錄的服務層處理所有 API 呼叫
- `types/` 中的 TypeScript 介面定義 API 回應格式
- 基礎 URL 透過 `NEXT_PUBLIC_BASE_URL` 環境變數配置

#### 元件組織
- 基於功能的元件結構 (directors/, contact/, global/)
- 可重複使用的全域元件 (Header, Drawer, SearchInput)
- 使用 ECharts 的圖表元件搭配自訂配置

#### 資料流
- 從 API 服務取得持股資料
- 資料轉換工具用於圖表和表格格式
- Redux 用於跨元件的狀態管理
- React Hook Form 用於表單處理

### 路徑別名
- `@/*` - 根目錄
- `@components/*` - 元件目錄

### Docker 配置
- 多階段 Dockerfile 最佳化正式環境
- 獨立輸出配置以最小化容器大小
- 正式環境設定並停用遙測功能