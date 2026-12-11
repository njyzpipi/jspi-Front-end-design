import { Button } from 'antd';

export default function StoryPanel({ stops, index, onPrev, onNext, onClose, onJump }) {
  if (index < 0) return null;
  const stop = stops[index];
  return <section className="orbit-story" role="dialog" aria-label="故事模式">
    <header>
      <span>故事模式 · {index + 1} / {stops.length}</span>
      <Button size="small" type="text" aria-label="退出故事模式" onClick={onClose}>×</Button>
    </header>
    <div className="orbit-story-body">
      <small>{stop.month}</small>
      <h3>{stop.title}</h3>
      <p>{stop.text}</p>
    </div>
    <footer>
      <div className="orbit-story-dots" aria-hidden="true">
        {stops.map((item, dot) => <i key={item.id} className={dot === index ? 'active' : ''} title={item.title} />)}
      </div>
      <div className="orbit-story-actions">
        <Button size="small" disabled={index === 0} onClick={onPrev}>上一步</Button>
        <Button size="small" onClick={() => onJump(0)}>重新开始</Button>
        {index === stops.length - 1
          ? <Button size="small" type="primary" onClick={onClose}>完成</Button>
          : <Button size="small" type="primary" onClick={onNext}>下一步</Button>}
      </div>
    </footer>
  </section>;
}
