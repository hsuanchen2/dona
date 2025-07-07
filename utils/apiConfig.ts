/**
 * API 配置工具
 * 根據執行環境（server-side 或 client-side）返回適當的 API URL
 */

/**
 * 取得 API 基礎 URL
 * Server-side 使用內部網路 URL，Client-side 使用公開 URL
 */
export const getApiBaseUrl = (): string => {
  // 檢查是否在 server 端執行
  if (typeof window === 'undefined') {
    // Server-side: 使用內部 API URL
    return process.env.INTERNAL_API_URL || '';
  }
  
  // Client-side: 使用公開 API URL
  return process.env.NEXT_PUBLIC_BASE_URL || '';
};