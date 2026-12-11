import '../app.js';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { App as AntdApp, ConfigProvider, theme } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import AppErrorBoundary from './components/AppErrorBoundary.jsx';

// 本地 JSON 数据在会话内不会变化，缓存可以一直复用；重试交给 Query 统一处理。
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: Infinity, gcTime: 30 * 60 * 1000, retry: 1, refetchOnWindowFocus: false }
  }
});

const darkTheme = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: '#58d9ff',
    colorInfo: '#58d9ff',
    colorSuccess: '#62d9b0',
    colorWarning: '#f3b856',
    colorError: '#ff705f',
    colorBgBase: '#070d15',
    colorBgContainer: '#0b1727',
    colorBgElevated: '#102235',
    colorBorder: 'rgba(105,157,199,.28)',
    colorText: '#d9e5f1',
    colorTextSecondary: '#829ab0',
    borderRadius: 3,
    fontFamily: "'Noto Sans SC','Microsoft YaHei',sans-serif"
  },
  components: {
    Button: { controlHeightSM: 26, paddingInlineSM: 8 },
    Select: { optionSelectedBg: '#153349', controlHeightSM: 28 },
    Drawer: { colorBgElevated: '#0a1421' },
    Tag: { defaultBg: '#102235', defaultColor: '#a9bdce' },
    Tooltip: { colorBgSpotlight: '#13273a' }
  }
};

// React 挂载业务界面，并统一提供 Ant Design 深色主题。
createRoot(document.getElementById('react-root')).render(
  <ConfigProvider theme={darkTheme}>
    <AntdApp>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <React.StrictMode>
            <AppErrorBoundary><App /></AppErrorBoundary>
          </React.StrictMode>
        </BrowserRouter>
      </QueryClientProvider>
    </AntdApp>
  </ConfigProvider>
);
