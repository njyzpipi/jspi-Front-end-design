import { Button, Descriptions, Empty, Progress, Tag } from 'antd';
import { countryProfile } from '../data/countries.js';
import { atlasFactionMeta } from '../../assets/world/historical/factions.js';

function formatLoss(value) {
  if (!Number.isFinite(value)) return null;
  return value >= 10000 ? (value / 10000).toFixed(value >= 100000 ? 0 : 1) + ' 万' : value.toLocaleString('zh-CN');
}

function lossRange(losses) {
  if (!losses?.length) return '暂无全国口径';
  const [low, high] = losses;
  return low === high ? '约 ' + formatLoss(low) : '约 ' + formatLoss(low) + ' – ' + formatLoss(high);
}

function completeness(profile, country) {
  const checks = [
    Boolean(profile?.period?.government),
    Boolean(profile?.period?.leader),
    Boolean(profile?.capital),
    Boolean(profile?.losses),
    Boolean(country?.events?.length),
    Boolean(country?.changes?.length),
    Boolean(profile?.period?.note),
  ];
  return Math.round(checks.filter(Boolean).length / checks.length * 100);
}

function EventButtons({ items, empty, onSelect }) {
  if (!items.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={empty} />;
  return <div className="orbit-country-event-list">
    {items.map(event => <button type="button" key={event.id} onClick={() => onSelect(event.id)}>
      <span>{event.time.slice(0, 7)}</span>
      <b>{event.title}</b>
      <small>{event.kind === 'battle' ? '战役' : event.kind === 'operation' ? '行动' : '事件'}</small>
    </button>)}
  </div>;
}

export default function CountryDossier({ country, currentMonth, cutoff, onSelect, onClose }) {
  const profile = countryProfile(country.name, currentMonth);
  const period = profile?.period;
  const faction = atlasFactionMeta[profile?.faction ?? country.faction] ?? atlasFactionMeta.neutral;
  const events = (country.events ?? []).filter(event => event.time <= cutoff);
  const battles = events.filter(event => event.kind === 'battle' || event.kind === 'operation');
  const score = completeness(profile, country);
  const periods = profile?.periods ?? [];

  return <article className="orbit-country-dossier">
    <Button className="orbit-country-dossier-close" size="small" type="text" aria-label="关闭国家档案" onClick={onClose}>×</Button>
    <div className="orbit-dossier-kicker">国家档案 · {currentMonth} · {country.latitude}° N · {country.longitude}° E</div>
    <h2>{country.nameZh}<small>{profile?.nameEn ?? country.name}</small></h2>
    <div className="orbit-country-dossier-tags">
      <Tag className={`orbit-country-tag ${country.tone}`}>{country.status}</Tag>
      <Tag className={`orbit-faction-tag ${profile?.faction ?? country.faction}`} style={{ '--faction': faction.color }}>{faction.label}</Tag>
      {profile?.shifted && <Tag color="gold">阵营转换 · {period?.from.slice(0, 4)}-{period?.from.slice(4, 6)}</Tag>}
    </div>
    {period?.note && <p className="orbit-country-summary">{period.note}</p>}

    <Descriptions className="orbit-country-details" column={1} size="small" items={[
      { key: 'status', label: '当月状态', children: country.status },
      { key: 'government', label: '政府', children: period?.government ?? '资料待补' },
      { key: 'leader', label: '领导人', children: period?.leader ?? '资料待补' },
      { key: 'capital', label: '首都', children: profile?.capital ?? '资料待补' },
      { key: 'occupier', label: '占领方', children: country.occupier || '无（主权国家）' },
      { key: 'events', label: '关联事件', children: `${events.length} 条 · 战役/行动 ${battles.length} 条` },
    ]} />

    <div className="orbit-country-loss">
      <div><b>全国人口损失估计</b><small>军民合计 · 学界常用区间</small></div>
      <strong>{lossRange(profile?.losses)}</strong>
      <p>{profile?.lossNote ?? '该口径尚未整理。'}</p>
    </div>

    <h4>关联事件 <small>{events.length}</small></h4>
    <EventButtons items={events.slice(0, 10)} empty="当前截面内暂无已收录事件" onSelect={onSelect} />

    <h4>关键战役 <small>{battles.length}</small></h4>
    <EventButtons items={battles.slice(-8).reverse()} empty="当前截面内暂无战役记录" onSelect={onSelect} />

    {periods.length > 1 && <>
      <h4>政权与阵营时间线</h4>
      <ol className="orbit-country-timeline">
        {periods.map(item => <li key={item.from} className={item === period ? 'active' : ''}>
          <span>{item.from.slice(0, 4)}-{item.from.slice(4, 6)} → {item.to.slice(0, 4)}-{item.to.slice(4, 6)}</span>
          <b>{item.government}</b>
          <small>{item.leader} · {(atlasFactionMeta[item.faction] ?? atlasFactionMeta.neutral).label}</small>
        </li>)}
      </ol>
    </>}

    <footer className="orbit-country-source">
      <Progress percent={score} size="small" strokeColor={faction.color} trailColor="rgba(111,157,189,.16)" />
      <span>国家资料完整度 {score}% · 边界来自 CShapes 2.0，政权与损失为人工整理</span>
      <small>国家填色与阵营只表示政府立场；占领斜线、战线和控制范围均为历史示意，不构成精确控制区。</small>
    </footer>
  </article>;
}
