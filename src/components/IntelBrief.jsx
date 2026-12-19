import { Button, Tag } from 'antd';
import { AimOutlined, LockOutlined, WarningOutlined } from '@ant-design/icons';
import { reportsWithinCutoff } from '../data/intel/aggregate.js';
import { formatIntelTime, sourceTypeMeta } from '../data/intel/meta.js';

export default function IntelBrief({ caseData, onOpen }) {
  const reports = reportsWithinCutoff(caseData);
  return <div className="orbit-intel-brief">
    <div className="intel-brief-classification"><LockOutlined /> {caseData.classification} · 情景重建</div>
    <span className="intel-kicker">联合情报委员会 · 案件卷宗</span>
    <h3>{caseData.title}</h3>
    <p className="intel-brief-subtitle">{caseData.subtitle}</p>
    <div className="intel-brief-bluf">
      <strong>{caseData.assessment.headline}</strong>
      <div className="intel-probability"><i style={{ width: caseData.assessment.probability + '%' }} /></div>
      <div className="intel-brief-meta">
        <Tag className="intel-grade">Admiralty {caseData.assessment.grade}</Tag>
        <span>{caseData.assessment.probability}% 可能性</span>
        <span>{reports.length} 份报告</span>
        <span>截止 {formatIntelTime(caseData.cutoff).slice(5)}</span>
      </div>
    </div>
    <p className="intel-brief-judgment">{caseData.assessment.judgment}</p>
    <div className="intel-brief-signals">
      {caseData.indicators.slice(0, 3).map(indicator => <div key={indicator.id}>
        <i className={indicator.status} />
        <span>{indicator.label}</span>
        <small>{indicator.place} · {indicator.grade}</small>
      </div>)}
    </div>
    <div className="intel-brief-sources">
      {caseData.sources.slice(0, 5).map(source => {
        const type = sourceTypeMeta[source.type] ?? sourceTypeMeta.OSINT;
        return <span key={source.id}><i style={{ background: type.color }} />{source.name}</span>;
      })}
    </div>
    <div className="intel-brief-dissent"><WarningOutlined /><span>{caseData.assessment.dissent}</span></div>
    <Button className="orbit-dossier-intel-open" type="primary" icon={<AimOutlined />} onClick={() => onOpen(caseData.id)}>
      打开完整情报工作台
    </Button>
    <small className="intel-brief-note">包含来源网络、报告原文、词云、设施定位、情景与决策矩阵。</small>
  </div>;
}
