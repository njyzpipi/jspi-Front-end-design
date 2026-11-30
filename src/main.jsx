import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// 现阶段先保留旧页面 DOM 和 app.js，React 通过这个挂载点接管应用入口。
// 第二阶段会把现有页面区域逐步移动到独立 React 组件中。
createRoot(document.getElementById('react-root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
