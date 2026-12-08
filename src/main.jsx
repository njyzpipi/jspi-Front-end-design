import '../app.js';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { App as AntdApp, ConfigProvider, theme } from 'antd';
import App from './App.jsx';
import AppErrorBoundary from './components/AppErrorBoundary.jsx';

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
      <React.StrictMode>
        <AppErrorBoundary><App /></AppErrorBoundary>
      </React.StrictMode>
    </AntdApp>
  </ConfigProvider>
);
