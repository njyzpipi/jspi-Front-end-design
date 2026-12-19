import { useState } from 'react';
import { Button, Descriptions, Empty, Progress, Tag } from 'antd';
import { countryProfile } from '../data/countries.js';
import { countryStatsFor, focusState, statSources } from '../data/countryStats.js';
import { atlasFactionMeta } from '../../assets/world/historical/factions.js';
import { useOrbitData } from '../data/useOrbitData.js';
import PersonCard from './PersonCard.jsx';

function formatLoss(value) {
  if (!Number.isFinite(value)) return null;
  return value >= 10000 ? (value / 10000).toFixed(value >= 100000 ? 0 : 1) + ' 万' : value.toLocaleString('zh-CN');
}

function lossRange(losses) {
  if (!losses?.length) return '暂无全国口径';
  const [low, high] = losses;
  return low === high ? '约 ' + formatLoss(low) : '约 ' + formatLoss(low) + ' – ' + formatLoss(high);
}

function completeness(profile, country, stats) {
  const checks = [
    Boolean(profile?.period?.government),
    Boolean(profile?.period?.leader),
    Boolean(profile?.capital),
    Boolean(profile?.losses),
    Boolean(country?.events?.length),
    Boolean(country?.changes?.length),
    Boolean(profile?.period?.note),
    Boolean(stats?.focusTree?.length),
    Boolean(stats?.economy?.metrics?.length),
    Boolean(stats?.military?.personnel),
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

const branches = ['政治', '外交', '军事', '经济', '科技'];
const focusStateMeta = {
  completed: { label: '已完成', tone: 'done' },
  active: { label: '进行中', tone: 'active' },
  locked: { label: '未解锁', tone: 'locked' }
};

function formatMetric(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value !== 'number') return value;
  return value >= 100 ? Math.round(value).toLocaleString('zh-CN') : String(value);
}

function FocusTree({ items, month }) {
  if (!items?.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="该国暂未整理国策资料" />;
  const groups = branches.map(branch => ({ branch, items: items.filter(item => item.branch === branch) })).filter(group => group.items.length);
  return <div className="orbit-focus-tree">
    {groups.map(group => <section className="orbit-focus-branch" key={group.branch}>
      <header><span>{group.branch}</span><b>{group.items.length}</b></header>
      <div className="orbit-focus-track">
        {group.items.map(item => {
          const state = focusState(item, month);
          const meta = focusStateMeta[state];
          return <article className={'orbit-focus-card ' + meta.tone} key={item.id}>
            <div className="orbit-focus-head">
              <span className="orbit-focus-state">{meta.label}</span>
              <small>{item.from.slice(0, 4)}.{item.from.slice(4, 6)} – {item.to.slice(0, 4)}.{item.to.slice(4, 6)}</small>
            </div>
            <b>{item.name}</b>
            <p className="orbit-focus-effect">{item.effect}</p>
            {item.note && state !== 'locked' && <p className="orbit-focus-note">{item.note}</p>}
          </article>;
        })}
      </div>
    </section>)}
  </div>;
}

function EconomyPanel({ economy }) {
  if (!economy?.metrics?.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="该国暂未整理经济数据" />;
  const metrics = economy.metrics;
  return <div className="orbit-economy">
    <header className="orbit-stat-head">
      <span>WARTIME ECONOMY / 战时经济</span>
      <b>基准年 {economy.baseline}</b>
    </header>
    <div className="orbit-economy-grid">
      {metrics.map(metric => {
        const values = [metric.v39, metric.v44].filter(value => typeof value === 'number');
        const max = Math.max(1, ...values);
        const textOnly = values.length === 0;
        return <article className={'orbit-economy-card' + (textOnly ? ' text-only' : '')} key={metric.label}>
          <div className="orbit-economy-title"><b>{metric.label}</b><small>{metric.unit}</small></div>
          {textOnly
            ? <p>资料缺失或为定性描述</p>
            : <>
              <div className="orbit-economy-row">
                <span>1939</span>
                <div className="orbit-economy-bar"><i style={{ width: `${metric.v39 == null ? 0 : Math.max(4, metric.v39 / max * 100)}%` }} /></div>
                <b>{formatMetric(metric.v39)}</b>
              </div>
              <div className="orbit-economy-row is-late">
                <span>1944</span>
                <div className="orbit-economy-bar"><i style={{ width: `${metric.v44 == null ? 0 : Math.max(4, metric.v44 / max * 100)}%` }} /></div>
                <b>{formatMetric(metric.v44)}</b>
              </div>
            </>}
        </article>;
      })}
    </div>
    {economy.note && <p className="orbit-stat-note">{economy.note}</p>}
    <p className="orbit-stat-disclaimer">数字为公开史料的常用整理值，统计口径与年份并不完全一致，只用于比较量级。</p>
  </div>;
}

function MilitaryPanel({ military }) {
  if (!military) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="该国暂未整理军事数据" />;
  const tiles = [
    { label: '武装力量', value: military.personnel },
    { label: '师级单位', value: military.divisions },
    { label: '装甲力量', value: military.armor },
    { label: '空中力量', value: military.aircraft }
  ];
  return <div className="orbit-military">
    <header className="orbit-stat-head">
      <span>ARMED FORCES / 军事力量</span>
      <b>战时峰值 / 累计</b>
    </header>
    <div className="orbit-military-grid">
      {tiles.map(tile => <article key={tile.label}>
        <small>{tile.label}</small>
        <b>{tile.value ?? '资料待补'}</b>
      </article>)}
    </div>
    <div className="orbit-military-doctrine">
      <small>军事学说 / DOCTRINE</small>
      <p>{military.doctrine ?? '暂无整理。'}</p>
    </div>
    {military.note && <p className="orbit-stat-note">{military.note}</p>}
    <p className="orbit-stat-disclaimer">兵力、师数与装备累计值来自公开战史整理；不同国家的统计口径（含仆从军、殖民部队、民兵）差异很大。</p>
  </div>;
}

export default function CountryDossier({ country, currentMonth, cutoff, onSelect, onClose }) {
  const leadersData = useOrbitData('leaders.json');
  const profile = countryProfile(country.name, currentMonth);
  const stats = countryStatsFor(country.name);
  const period = profile?.period;
  const faction = atlasFactionMeta[profile?.faction ?? country.faction] ?? atlasFactionMeta.neutral;
  const events = (country.events ?? []).filter(event => event.time <= cutoff);
  const battles = events.filter(event => event.kind === 'battle' || event.kind === 'operation');
  const score = completeness(profile, country, stats);
  const periods = profile?.periods ?? [];
  const [tab, setTab] = useState('overview');
  const leader = (leadersData.data ?? []).find(person => person.nameZh === period?.leader || person.name === period?.leader);
  const countryAliases = {
    'Germany (Prussia)': ['DEU'], Austria: ['AUT'], Czechoslovakia: ['CZE'], Poland: ['POL'],
    France: ['FRA'], 'United Kingdom': ['GBR'], 'United States of America': ['USA'],
    'Russia (Soviet Union)': ['SUN'], Italy: ['ITA'], Japan: ['JPN'], China: ['CHN']
  };
  const keyCountry = countryAliases[country.name] ?? [];
  const countryPeople = (leadersData.data ?? []).filter(person => keyCountry.includes(person.country) && person.slug !== leader?.slug);

  return <article className="orbit-country-dossier">
    <Button className="orbit-country-dossier-close" size="small" type="text" aria-label="关闭国家档案" onClick={onClose}>×</Button>
    <div className="orbit-dossier-kicker">国家档案 · {currentMonth} · {country.latitude}° N · {country.longitude}° E</div>
    <h2>{country.nameZh}<small>{profile?.nameEn ?? country.name}</small></h2>
    <div className="orbit-country-dossier-tags">
      <Tag className={`orbit-country-tag ${country.tone}`}>{country.status}</Tag>
      <Tag className={`orbit-faction-tag ${profile?.faction ?? country.faction}`} style={{ '--faction': faction.color }}>{faction.label}</Tag>
      {profile?.shifted && <Tag color="gold">阵营转换 · {period?.from.slice(0, 4)}-{period?.from.slice(4, 6)}</Tag>}
    </div>

    <div className="orbit-country-tabs" role="tablist" aria-label="国家档案分栏">
      {[
        { value: 'overview', label: '概览' },
        { value: 'focus', label: '国策' },
        { value: 'economy', label: '经济' },
        { value: 'military', label: '军事' }
      ].map(item => <button type="button" role="tab" key={item.value}
        aria-selected={tab === item.value}
        className={tab === item.value ? 'active' : ''}
        onClick={() => setTab(item.value)}>{item.label}</button>)}
    </div>

    {tab === 'overview' && <>
      {period?.note && <p className="orbit-country-summary">{period.note}</p>}

      <Descriptions className="orbit-country-details" column={1} size="small" items={[
        { key: 'status', label: '当月状态', children: country.status },
        { key: 'government', label: '政府', children: period?.government ?? '资料待补' },
        { key: 'leader', label: '领导人', children: period?.leader ?? '资料待补' },
        { key: 'capital', label: '首都', children: profile?.capital ?? '资料待补' },
        { key: 'occupier', label: '占领方', children: country.occupier || '无（主权国家）' },
        { key: 'events', label: '关联事件', children: `${events.length} 条 · 战役/行动 ${battles.length} 条` },
      ]} />

      {(leader || countryPeople.length > 0) && <section className="orbit-country-people">
        <h4>领导人与重要人物 <small>{(leader ? 1 : 0) + countryPeople.length}</small></h4>
        {leader && <PersonCard person={leader} />}
        {!!countryPeople.length && <div className="orbit-country-people-grid">{countryPeople.slice(0, 5).map(person => <PersonCard key={person.slug} person={person} compact />)}</div>}
      </section>}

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
    </>}

    {tab === 'focus' && <>
      <p className="orbit-country-summary">按历史时间窗整理的国策路线；当前月份之前的条目视为已完成，时间窗内的条目显示为进行中。</p>
      <FocusTree items={stats?.focusTree} month={currentMonth} />
    </>}

    {tab === 'economy' && <EconomyPanel economy={stats?.economy} />}
    {tab === 'military' && <MilitaryPanel military={stats?.military} />}

    <footer className="orbit-country-source">
      <Progress percent={score} size="small" strokeColor={faction.color} trailColor="rgba(111,157,189,.16)" />
      <span>国家资料完整度 {score}% · 边界来自 CShapes 2.0，政权、损失、国策与经济军事数据为人工整理</span>
      <div className="orbit-country-stat-sources">
        {statSources.slice(0, 2).map(source => <a key={source.title} href={source.url} target="_blank" rel="noreferrer">{source.title}</a>)}
      </div>
      <small>国家填色与阵营只表示政府立场；占领斜线、战线和控制范围均为历史示意，不构成精确控制区。</small>
    </footer>
  </article>;
}
