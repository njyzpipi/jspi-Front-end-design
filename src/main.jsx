import '../app.js';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { App as AntdApp } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import AppErrorBoundary from './components/AppErrorBoundary.jsx';
import { ThemeProvider } from './theme.jsx';

// 本地 JSON 数据在会话内不会变化，缓存可以一直复用；重试交给 Query 统一处理。
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: Infinity, gcTime: 30 * 60 * 1000, retry: 1, refetchOnWindowFocus: false }
  }
});

// React 挂载业务界面，并统一提供深色/浅色主题（默认深色，手动选择会被记住）。
createRoot(document.getElementById('react-root')).render(
  <ThemeProvider>
    <AntdApp>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <React.StrictMode>
            <AppErrorBoundary><App /></AppErrorBoundary>
          </React.StrictMode>
        </BrowserRouter>
      </QueryClientProvider>
    </AntdApp>
  </ThemeProvider>
);
