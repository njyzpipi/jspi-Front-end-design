import { useMemo } from 'react';
import { Background, Controls, Handle, MarkerType, Position, ReactFlow } from '@xyflow/react';
import dagre from '@dagrejs/dagre';
import '@xyflow/react/dist/style.css';
import { sourceTypeMeta, stanceMeta } from '../data/intel/meta.js';

const NODE_WIDTH = { 0: 176, 1: 172, 2: 132, 3: 172 };
const NODE_HEIGHT = 42;

function IntelFlowNode({ data }) {
  return <div className={`intel-flow-node cat-${data.category}${data.recommended ? ' recommended' : ''}`}>
    <Handle type="target" position={Position.Left} className="intel-flow-handle" />
    <span className="intel-flow-dot" />
    <div>
      <b>{data.label}</b>
      {data.meta && <small>{data.meta}</small>}
    </div>
    <Handle type="source" position={Position.Right} className="intel-flow-handle" />
  </div>;
}

const nodeTypes = { intel: IntelFlowNode };

// Dagre 负责分层布局，React Flow 负责渲染与交互，避免自己算坐标。
function layoutNetwork(caseData, network) {
  const graph = new dagre.graphlib.Graph();
  graph.setGraph({ rankdir: 'LR', nodesep: 12, ranksep: 64, marginx: 12, marginy: 12 });
  graph.setDefaultEdgeLabel(() => ({}));
  for (const node of network.nodes) {
    graph.setNode(node.id, { width: NODE_WIDTH[node.category] ?? 176, height: NODE_HEIGHT });
  }
  for (const link of network.links) graph.setEdge(link.source, link.target);
  dagre.layout(graph);

  const sourceById = new Map(caseData.sources.map(source => [source.id, source]));
  const reportById = new Map(caseData.reports.map(report => [report.id, report]));
  const decisionById = new Map(caseData.decisions.map(decision => [decision.id, decision]));

  const nodes = network.nodes.map(node => {
    const width = NODE_WIDTH[node.category] ?? 176;
    const point = graph.node(node.id) ?? { x: 0, y: 0 };
    let meta = '';
    let recommended = false;
    if (node.category === 0) {
      const source = sourceById.get(node.sourceId);
      const type = sourceTypeMeta[source?.type] ?? sourceTypeMeta.OSINT;
      meta = `${type.short} · ${source?.reliability ?? '?'}${source?.credibility ?? '?'}`;
    } else if (node.category === 1) {
      const report = reportById.get(node.reportId);
      const stance = stanceMeta[report?.stance] ?? stanceMeta.neutral;
      meta = `${report?.grade ?? '?'} · ${stance.label}`;
    } else if (node.category === 2) {
      meta = `Admiralty ${caseData.assessment.grade}`;
    } else {
      const decision = decisionById.get(node.decisionId);
      meta = `情报支撑 ${decision?.support ?? '?'}/5`;
      recommended = Boolean(decision?.recommended);
    }
    return {
      id: node.id,
      type: 'intel',
      position: { x: point.x - width / 2, y: point.y - NODE_HEIGHT / 2 },
      data: { label: node.name, meta, category: node.category, recommended, sourceId: node.sourceId, reportId: node.reportId, decisionId: node.decisionId },
      style: { width }
    };
  });

  const edges = network.links.map((link, index) => {
    const color = link.lineStyle?.color ?? '#5b7f96';
    return {
      id: `edge-${index}`,
      source: link.source,
      target: link.target,
      type: 'smoothstep',
      style: {
        stroke: color,
        strokeWidth: link.lineStyle?.width ?? 1.2,
        strokeDasharray: link.lineStyle?.type === 'dashed' ? '5 4' : undefined,
        opacity: link.lineStyle?.opacity ?? 0.6
      },
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 12, height: 12 }
    };
  });
  return { nodes, edges };
}

export default function IntelNetworkGraph({ caseData, network, onNodeClick }) {
  const { nodes, edges } = useMemo(() => layoutNetwork(caseData, network), [caseData, network]);
  if (!nodes.length) return <div className="intel-empty">当前视角还没有可绘制的来源关系。</div>;

  return <div className="intel-flow-wrap">
    <div className="intel-flow-canvas">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.04, maxZoom: 1 }}
        minZoom={0.3}
        maxZoom={1.4}
        nodesConnectable={false}
        onNodeClick={(_, node) => onNodeClick?.(node.data)}
        proOptions={{ hideAttribution: false }}
      >
        <Background gap={18} size={1} color="rgba(111,157,189,.14)" />
        <Controls position="top-right" showInteractive={false} />
      </ReactFlow>
    </div>
    <div className="intel-flow-legend">
      <span><i className="cat-0" />来源</span>
      <span><i className="cat-1" />报告</span>
      <span><i className="cat-2" />综合研判</span>
      <span><i className="cat-3" />决策建议</span>
      <span className="intel-flow-legend-line"><i />支持</span>
      <span className="intel-flow-legend-line dashed"><i />矛盾</span>
    </div>
  </div>;
}
