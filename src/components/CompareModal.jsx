import { Empty, Modal, Select, Table, Tag } from 'antd';
import { monthEnd } from '../data/orbit.js';
import { averageFrontlineShift, resampleFrontline } from '../map/frontlineGeometry.js';
import { territorialChanges } from '../../assets/world/historical/territorial-changes.js';

const typeLabels = { military: '战事', political: '政治', humanitarian: '社会', intel: '情报' };
const typeColors = { military: 'volcano', political: 'gold', humanitarian: 'cyan', intel: 'purple' };

function monthEvents(events, month) {
  const list = events.filter(event => event.time.slice(0, 7) === month);
  return {
    total: list.length,
    ...Object.fromEntries(Object.keys(typeLabels).map(type => [type, list.filter(event => event.type === type).length]))
  };
}

// 取该月月末之前最近的一条战线节点，作为双月对比的几何基准。
function segmentsBefore(front, month) {
  const limit = monthEnd(month);
  let found = null;
  for (const segment of front.segments ?? []) {
    if (segment.date <= limit) found = segment;
    else break;
  }
  return found;
}

function frontlineShifts(frontlines, start, end) {
  return (frontlines ?? []).flatMap(front => {
    // 太平洋战线是跳岛推进，平均位移没有地理意义，不参与比较。
    if (front.id === 'pacific_front') return [];
    const before = segmentsBefore(front, start);
    const after = segmentsBefore(front, end);
    if (!before?.points?.length || !after?.points?.length || before.date === after.date) return [];
    const previous = resampleFrontline(before.points, 40);
    const current = resampleFrontline(after.points, 40);
    return [{
      key: front.id,
      name: front.nameZh ?? front.name,
      km: Math.round(averageFrontlineShift(previous, current)),
      from: before.date,
      to: after.date
    }];
  });
}

export default function CompareModal({ open, onClose, start, end, onStart, onEnd, months, events, frontlines }) {
  const startCounts = monthEvents(events, start);
  const endCounts = monthEvents(events, end);
  const changes = territorialChanges.filter(change => {
    const key = change.from.slice(0, 6);
    return key > start.replace('-', '') && key <= end.replace('-', '');
  });
  const shifts = frontlineShifts(frontlines, start, end);
  const columns = [
    { title: '战线', dataIndex: 'name' },
    { title: '平均位移', dataIndex: 'km', render: value => value + ' km' },
    { title: '对比节点', key: 'nodes', render: (_, row) => <small>{row.from} → {row.to}</small> }
  ];
  return <Modal open={open} onCancel={onClose} footer={null} width={760} title="双月态势对比">
    <div className="orbit-compare-selects">
      <Select aria-label="对比起始月" value={start} options={months} onChange={onStart} />
      <span>对比至</span>
      <Select aria-label="对比结束月" value={end} options={months} onChange={onEnd} />
    </div>
    <div className="orbit-compare-grid">
      {Object.entries(typeLabels).map(([type, label]) => <div key={type} className="orbit-compare-stat">
        <small>{label}</small>
        <b>{startCounts[type]}<i>→</i>{endCounts[type]}</b>
        <Tag color={typeColors[type]}>{endCounts[type] - startCounts[type] >= 0 ? '+' : ''}{endCounts[type] - startCounts[type]}</Tag>
      </div>)}
      <div className="orbit-compare-stat"><small>新增事件合计</small><b>{startCounts.total}<i>→</i>{endCounts.total}</b>
        <Tag>{endCounts.total - startCounts.total >= 0 ? '+' : ''}{endCounts.total - startCounts.total}</Tag></div>
    </div>
    <h4>期间领土变更 <small>{changes.length}</small></h4>
    {changes.length ? <ul className="orbit-compare-changes">{changes.map(change =>
      <li key={change.id}><Tag color="red">领土</Tag>{change.label}<small>{change.from.slice(0, 4)}-{change.from.slice(4, 6)}-{change.from.slice(6, 8)}</small></li>
    )}</ul> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="区间内没有收录的领土变更" />}
    <h4>主要战线位移 <small>{shifts.length} 条可对比</small></h4>
    {shifts.length ? <Table size="small" pagination={false} columns={columns} dataSource={shifts} /> :
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="当前图层数据不足以计算战线位移" />}
    <p className="orbit-compare-note">位移为两月连续陆地战线重采样后的平均公里数，表示趋势而非精确控制范围；跳岛战场不计入。</p>
  </Modal>;
}
