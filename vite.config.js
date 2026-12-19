import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { orbitDataPlugin } from './scripts/orbit-data.js';
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

function copyMapAssets() {
  return {
    name: 'copy-local-map-assets',
    closeBundle() {
      const source = resolve(process.cwd(), 'assets');
      const destination = resolve(process.cwd(), 'dist/assets');
      if (!existsSync(source)) return;
      mkdirSync(destination, { recursive: true });
      cpSync(source, destination, { recursive: true, force: true });
    }
  };
}

// Vite 负责开发服务器、热更新和生产构建。
// Cesium 的本地资源路径由 index.html 中的 CESIUM_BASE_URL 指定。
export default defineConfig({
  // 相对 base 让 dist 可以部署在任意子路径，也兼容直接由静态服务器托管。
  base: './',
  resolve: { dedupe: ['react', 'react-dom'] },
  optimizeDeps: { include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'antd', '@ant-design/icons', 'echarts/core', 'echarts/charts', 'echarts/components', 'echarts/renderers'] },
  plugins: [react(), orbitDataPlugin(), copyMapAssets()],
  server: {
    host: '127.0.0.1',
    port: 4173
  },
  preview: {
    host: '127.0.0.1',
    port: 4173
  }
});
