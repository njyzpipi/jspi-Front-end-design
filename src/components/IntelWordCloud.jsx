import { useMemo } from 'react';
import { Wordcloud } from '@visx/wordcloud';
import { wordToneMeta } from '../data/intel/meta.js';

const WIDTH = 640;
const HEIGHT = 250;

function seededRandom(seed = 42) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

// 词云布局交给 d3-cloud（通过 visx 封装），组件只负责颜色、选中态和键盘交互。
export default function IntelWordCloud({ words, activeWord, onSelect }) {
  const random = useMemo(() => seededRandom(17), []);
  const maxWeight = Math.max(1, ...words.map(word => word.weight));
  const tone = wordToneMeta;
  const byText = useMemo(() => new Map(words.map(word => [word.text, word])), [words]);

  if (!words.length) return <div className="intel-word-empty">当前视角还没有可统计的跨报告主题词。</div>;

  return <svg className="intel-wordcloud-svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="报告高频词">
    <Wordcloud
      width={WIDTH}
      height={HEIGHT}
      words={words.slice(0, 15)}
      padding={3}
      spiral="archimedean"
      rotate={0}
      random={random}
      font="'Noto Sans SC','Microsoft YaHei',sans-serif"
      fontSize={word => 11 + Math.round(18 * Math.sqrt(word.weight / maxWeight))}
      fontWeight={word => word.weight >= maxWeight * 0.7 ? 600 : 400}
    >
      {placed => placed.map(word => {
        const source = byText.get(word.text) ?? { text: word.text, count: 0, tone: 'neutral' };
        const color = (tone[source.tone] ?? tone.neutral).color;
        const dimmed = activeWord && activeWord !== source.text;
        return <g key={source.text} className="intel-wordcloud-word" role="button" tabIndex={0}
          aria-label={`${source.text}，${source.count} 份报告`}
          aria-pressed={activeWord === source.text}
          onClick={() => onSelect(source.text)}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onSelect(source.text);
            }
          }}>
          <text x={word.x} y={word.y} transform={`rotate(${word.rotate},${word.x},${word.y})`}
            textAnchor="middle" dominantBaseline="middle" fontSize={word.size}
            fontWeight={word.weight} fill={color} opacity={dimmed ? 0.24 : 0.96}>
            {source.text}
            <title>{source.text} · {source.count} 份报告</title>
          </text>
        </g>;
      })}
    </Wordcloud>
  </svg>;
}
