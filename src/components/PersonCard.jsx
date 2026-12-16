import { useEffect, useState } from 'react';
import { Descriptions, Modal } from 'antd';

const roleNames = {
  head_of_state: '国家元首',
  head_of_government: '政府首脑',
  commander: '军事指挥官',
  intelligence_chief: '情报负责人'
};

export default function PersonCard({ person, compact = false }) {
  const [portrait, setPortrait] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setPortrait(person.portraitUrl ?? '');
    const names = [person.name, person.nameZh].filter(Boolean);
    (async () => {
      for (const name of names) {
        try {
          const response = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(name.replaceAll(' ', '_')), {
            signal: controller.signal, headers: { accept: 'application/json' }
          });
          const summary = response.ok ? await response.json() : null;
          if (summary?.thumbnail?.source) { setPortrait(summary.thumbnail.source); return; }
        } catch { if (controller.signal.aborted) return; }
        try {
          const query = new URLSearchParams({ action: 'query', format: 'json', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '480', titles: name, origin: '*' });
          const response = await fetch('https://en.wikipedia.org/w/api.php?' + query, { signal: controller.signal });
          const payload = response.ok ? await response.json() : null;
          const thumbnail = Object.values(payload?.query?.pages ?? {})[0]?.thumbnail?.source;
          if (thumbnail) { setPortrait(thumbnail); return; }
        } catch { if (controller.signal.aborted) return; }
      }
    })();
    return () => controller.abort();
  }, [person.name, person.nameZh, person.portraitUrl]);

  const role = roleNames[person.role] ?? '历史人物';
  const years = [person.birthYear, person.deathYear].filter(Number.isFinite).join('—');
  const sourceUrl = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(person.name.replaceAll(' ', '_'));

  return <>
    <article className={'orbit-person-card' + (compact ? ' compact' : '')} role="button" tabIndex={0}
      aria-label={'打开' + person.nameZh + '人物资料'} onClick={() => setDetailsOpen(true)}
      onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setDetailsOpen(true); } }}>
      <div className="orbit-person-portrait">
        {portrait
          ? <img src={portrait} alt={person.nameZh + ' 肖像'} loading="lazy" onError={() => setPortrait('')} />
          : <span className="orbit-person-silhouette" aria-label="暂无肖像" />}
      </div>
      <div className="orbit-person-copy">
        <small>{role}{years ? ' · ' + years : ''}</small>
        <b>{person.nameZh}</b>
        {!compact && <span>{person.name}</span>}
        {!compact && person.bio && <p>{person.bio}</p>}
        <span className="orbit-person-action">点击查看完整人物资料 ↗</span>
      </div>
    </article>
    <Modal open={detailsOpen} title={person.nameZh} footer={null} onCancel={() => setDetailsOpen(false)} destroyOnClose>
      <div className="orbit-person-modal">
        <div className="orbit-person-modal-portrait">{portrait ? <img src={portrait} alt={person.nameZh + ' 肖像'} onError={() => setPortrait('')} /> : <span className="orbit-person-silhouette" />}</div>
        <div className="orbit-person-modal-copy">
          <p>{role}{years ? ' · ' + years : ''}</p>
          <b>{person.name}</b>
        </div>
      </div>
      <Descriptions size="small" column={1} items={[
        { key: 'country', label: '国家/阵营', children: [person.country, person.faction].filter(Boolean).join(' · ') || '资料待补' },
        { key: 'birth', label: '生卒年份', children: years || '资料待补' },
        { key: 'tenure', label: '任期', children: person.tenure ?? '资料待补' },
        { key: 'role', label: '身份', children: role },
        { key: 'bio', label: '人物简介', children: person.bio ?? '暂无简介' }
      ]} />
      <a className="orbit-person-modal-source" href={person.sourceUrl ?? sourceUrl} target="_blank" rel="noreferrer">打开人物资料来源 ↗</a>
    </Modal>
  </>;
}
