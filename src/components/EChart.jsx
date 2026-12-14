import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts/core';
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

export default function EChart({ option, label, onPointClick }) {
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const clickHandlerRef = useRef(onPointClick);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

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
      chartRef.current.setOption(option, { notMerge: true, lazyUpdate: true });
      chartRef.current.resize();
    } catch (renderError) {
      setError(renderError.message || '图表渲染失败');
    }
  }, [option, error]);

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
