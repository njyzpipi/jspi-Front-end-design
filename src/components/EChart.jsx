import { useEffect, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts/core';
import { useTheme } from '../theme.jsx';
import {
  BarChart, ChordChart, GraphChart, HeatmapChart, LineChart, ParallelChart,
  PieChart, SankeyChart, ScatterChart
} from 'echarts/charts';
import {
  DataZoomComponent, GridComponent, LegendComponent, MarkLineComponent,
  ParallelComponent, TooltipComponent, VisualMapComponent
} from 'echarts/components';
import { LabelLayout } from 'echarts/features';
import { CanvasRenderer } from 'echarts/renderers';
import { Alert, Spin } from 'antd';

echarts.use([
  BarChart,
  ChordChart,
  GraphChart,
  HeatmapChart,
  LineChart,
  ParallelChart,
  PieChart,
  SankeyChart,
  ScatterChart,
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  ParallelComponent,
  TooltipComponent,
  VisualMapComponent,
  LabelLayout,
  CanvasRenderer
]);

/* ---------- 浅色主题下的图表适配 ----------
   只调整坐标轴、网格、图例、提示框等装饰性文字/线条；
   数据系列颜色（itemStyle/areaStyle/lineStyle/visualMap.inRange 等）保持不变。 */

function cloneOption(value) {
  if (Array.isArray(value)) return value.map(cloneOption);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[key] = cloneOption(value[key]);
    return out;
  }
  return value;
}

function parseColor(color) {
  if (typeof color !== 'string') return null;
  const s = color.trim();
  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    const hex = m[1].length === 3 ? m[1].split('').map(c => c + c).join('') : m[1];
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: 1
    };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
  if (m) {
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
  }
  return null;
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}

function lightTextColor(color) {
  const c = parseColor(color);
  if (!c) return color;
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  if (lum <= 0.5) return color;
  const [h, s] = rgbToHsl(c.r, c.g, c.b);
  if (s < 0.14) return '#2c261b';
  // ECharts/zrender 对 hsl() 字符串兼容性不稳定，这里转成 rgb() 避免内部解析异常。
  const l = 0.34;
  const sat = Math.min(0.75, s + 0.12);
  const hue = h / 360;
  const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat;
  const p = 2 * l - q;
  const channel = t => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const r = Math.round(channel(hue + 1 / 3) * 255);
  const g = Math.round(channel(hue) * 255);
  const b = Math.round(channel(hue - 1 / 3) * 255);
  return `rgb(${r}, ${g}, ${b})`;
}

function lightGridLine(color) {
  const c = parseColor(color);
  if (!c) return color;
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  if (lum <= 0.42 && c.a > 0.6) return color;
  return `rgba(140, 112, 66, ${Math.max(0.08, Math.min(0.5, c.a * 0.9)).toFixed(2)})`;
}

function adaptAxisLight(axis) {
  if (!axis || typeof axis !== 'object') return;
  if (Array.isArray(axis)) { axis.forEach(adaptAxisLight); return; }
  if (axis.axisLabel && typeof axis.axisLabel === 'object' && axis.axisLabel.color) {
    axis.axisLabel.color = lightTextColor(axis.axisLabel.color);
  }
  if (axis.nameTextStyle && axis.nameTextStyle.color) {
    axis.nameTextStyle.color = lightTextColor(axis.nameTextStyle.color);
  }
  if (axis.axisLine?.lineStyle?.color) axis.axisLine.lineStyle.color = lightGridLine(axis.axisLine.lineStyle.color);
  if (axis.splitLine?.lineStyle?.color) axis.splitLine.lineStyle.color = lightGridLine(axis.splitLine.lineStyle.color);
  if (axis.minorSplitLine?.lineStyle?.color) axis.minorSplitLine.lineStyle.color = lightGridLine(axis.minorSplitLine.lineStyle.color);
  if (axis.minorTick?.lineStyle?.color) axis.minorTick.lineStyle.color = lightGridLine(axis.minorTick.lineStyle.color);
  if (axis.axisTick?.lineStyle?.color) axis.axisTick.lineStyle.color = lightGridLine(axis.axisTick.lineStyle.color);
}

function adaptTextNodeLight(node) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { node.forEach(adaptTextNodeLight); return; }
  if (node.color) node.color = lightTextColor(node.color);
}

function adaptOptionLight(source) {
  const option = cloneOption(source);
  adaptTextNodeLight(option.textStyle);
  if (option.legend) {
    for (const legend of Array.isArray(option.legend) ? option.legend : [option.legend]) {
      if (legend?.textStyle) adaptTextNodeLight(legend.textStyle);
      if (legend?.inactiveColor) legend.inactiveColor = lightTextColor(legend.inactiveColor);
      if (legend?.pageTextStyle) adaptTextNodeLight(legend.pageTextStyle);
    }
  }
  if (option.tooltip) {
    for (const tip of Array.isArray(option.tooltip) ? option.tooltip : [option.tooltip]) {
      if (!tip || typeof tip !== 'object') continue;
      if (tip.backgroundColor) tip.backgroundColor = 'rgba(255, 253, 248, .97)';
      if (tip.borderColor) tip.borderColor = 'rgba(140, 112, 66, .34)';
      if (tip.textStyle) adaptTextNodeLight(tip.textStyle);
      if (typeof tip.extraCssText === 'string') {
        tip.extraCssText = tip.extraCssText.replace(/rgba?\([^)]*\)/g, 'rgba(70, 52, 24, .2)');
      }
    }
  }
  adaptAxisLight(option.xAxis);
  adaptAxisLight(option.yAxis);
  adaptAxisLight(option.parallelAxis);
  adaptAxisLight(option.radiusAxis);
  adaptAxisLight(option.angleAxis);
  if (option.radar?.axisName && typeof option.radar.axisName === 'object') adaptTextNodeLight(option.radar.axisName);
  if (Array.isArray(option.visualMap)) option.visualMap.forEach(item => adaptTextNodeLight(item?.textStyle));
  else if (option.visualMap?.textStyle) adaptTextNodeLight(option.visualMap.textStyle);
  if (Array.isArray(option.dataZoom)) option.dataZoom.forEach(item => adaptTextNodeLight(item?.textStyle));
  if (option.title) {
    for (const title of Array.isArray(option.title) ? option.title : [option.title]) {
      if (title?.textStyle) adaptTextNodeLight(title.textStyle);
      if (title?.subtextStyle) adaptTextNodeLight(title.subtextStyle);
    }
  }
  if (Array.isArray(option.series)) {
    for (const series of option.series) {
      if (!series || typeof series !== 'object') continue;
      adaptTextNodeLight(series.label);
      adaptTextNodeLight(series.edgeLabel);
      adaptTextNodeLight(series.endLabel);
      if (series.markLine) {
        adaptTextNodeLight(series.markLine.label);
        if (series.markLine.lineStyle?.color) series.markLine.lineStyle.color = lightGridLine(series.markLine.lineStyle.color);
      }
      if (series.markPoint) adaptTextNodeLight(series.markPoint.label);
    }
  }
  return option;
}

export default function EChart({ option, label, onPointClick }) {
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const clickHandlerRef = useRef(onPointClick);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const { mode } = useTheme();
  const themedOption = useMemo(() => {
    if (!option) return option;
    return mode === 'light' ? adaptOptionLight(option) : option;
  }, [option, mode]);

  useEffect(() => {
    clickHandlerRef.current = onPointClick;
  }, [onPointClick]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let chart;
    const observer = new ResizeObserver(() => handleResize());
    const handleResize = () => chart?.resize();
    const handleClick = params => clickHandlerRef.current?.(params);
    const handleFinished = () => setReady(true);

    try {
      chart = echarts.init(container, null, { renderer: 'canvas' });
      chartRef.current = chart;
      chart.on('click', handleClick);
      chart.on('finished', handleFinished);
      observer.observe(container);
      setError('');
    } catch (initializationError) {
      setError(initializationError.message || '图表初始化失败');
    }

    return () => {
      observer.disconnect();
      chart?.off('click', handleClick);
      chart?.off('finished', handleFinished);
      chart?.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!chartRef.current || error) return;
    try {
      chartRef.current.setOption(themedOption, { notMerge: true, lazyUpdate: true });
      chartRef.current.resize();
    } catch (renderError) {
      setError(renderError.message || '图表渲染失败');
    }
  }, [themedOption, error]);

  if (error) {
    return <Alert className="analysis-chart-error" type="error" showIcon message="图表暂时无法显示" description={error} />;
  }

  return (
    <div className="analysis-chart-frame" aria-label={label} role="img">
      {!ready && <div className="analysis-chart-loading"><Spin size="small" /></div>}
      <div className="analysis-chart-canvas" ref={containerRef} />
    </div>
  );
}
