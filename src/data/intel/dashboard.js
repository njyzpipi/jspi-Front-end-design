import { intelCases } from './index.js';
import { reportLagHours, reportsWithinCutoff } from './aggregate.js';

// 情报模式把九份卷宗压成可比较的统计面板。这里的“判断是否成立”是策展字段：
// 每份卷宗只取一条可被战后事实检验的核心判断，避免把“战争爆发”和
// “主攻方向”混成同一个概率。图表面板会同时标注这条判断的原文。
export const caseOutcomes = {
  'weserubung-1940': {
    event: '德国将在数日内入侵挪威与丹麦', probability: 78, happened: true,
    verdict: '方向与时间窗口基本正确'
  },
  'britain-radar-1940': {
    event: '30 天内发动大规模渡海入侵', probability: 25, happened: false,
    verdict: '入侵未发生，判断成立'
  },
  'barbarossa-1941': {
    event: '数日内对苏联发动全面进攻', probability: 85, happened: true,
    verdict: '时间与方向均正确'
  },
  'pearl-harbor-1941': {
    event: '首要目标是东南亚而非夏威夷', probability: 35, happened: false,
    verdict: '战争判断正确，目标判断偏差'
  },
  'midway-1942': {
    event: '主攻方向为中途岛', probability: 80, happened: true,
    verdict: '主攻方向正确'
  },
  'stalingrad-1942': {
    event: '主攻斯大林格勒与高加索', probability: 75, happened: true,
    verdict: '主攻方向正确'
  },
  'yamamoto-1943': {
    event: '山本将按时刻表进入截击窗口', probability: 80, happened: true,
    verdict: '行程与窗口均正确'
  },
  'fortitude-1944': {
    event: '德军继续把加来视为主攻方向', probability: 70, happened: true,
    verdict: '欺骗效果判断正确'
  },
  'bulge-1944': {
    event: '阿登方向发动大规模攻势', probability: 35, happened: true,
    verdict: '严重低估，预警失败'
  },
  'fall-gelb-1940': {
    event: '德军主攻在比利时中部，阿登为次要方向', probability: 30, happened: false,
    verdict: '主攻方向判断偏差，阿登突破被低估'
  },
  'dunkirk-1940': {
    event: '数日内可组织大规模海上撤离', probability: 55, happened: true,
    verdict: '撤离窗口判断正确'
  },
  'dieppe-1942': {
    event: '突袭能达成战术突然性', probability: 65, happened: true,
    verdict: '突然性达成，但正面强攻代价被低估'
  },
  'normandy-1944': {
    event: '6 月 6 日存在可用气象窗口', probability: 55, happened: true,
    verdict: '气象窗口判断正确'
  },
  'market-garden-1944': {
    event: '空降可夺取全部三座桥梁', probability: 60, happened: false,
    verdict: '两桥得手，阿纳姆失败'
  },
  'moscow-1941': {
    event: '苏军可在 12 月发动反攻', probability: 55, happened: true,
    verdict: '反攻时机判断正确'
  },
  'leningrad-1941': {
    event: '围城将长期化，拉多加湖成为生命线', probability: 45, happened: true,
    verdict: '长期围城判断正确'
  },
  'kharkov-1942': {
    event: '苏军可在哈尔科夫方向发动攻势', probability: 55, happened: true,
    verdict: '攻势发生，南翼反击被低估'
  },
  'kursk-1943': {
    event: '德军将在 7 月初进攻库尔斯克突出部', probability: 80, happened: true,
    verdict: '时间与方向均正确'
  },
  'bagration-1944': {
    event: '苏军夏季主攻仍在南线', probability: 65, happened: false,
    verdict: '主攻方向判断偏差，中央集团军群崩溃'
  },
  'berlin-1945': {
    event: '苏军将在 4 月中旬强渡奥得河并包围柏林', probability: 85, happened: true,
    verdict: '时间与方向均正确'
  },
  'taranto-1940': {
    event: '夜间鱼雷机可重创塔兰托停泊舰队', probability: 75, happened: true,
    verdict: '攻击方式与效果判断正确'
  },
  'bismarck-1941': {
    event: '俾斯麦号将经丹麦海峡突入大西洋', probability: 70, happened: true,
    verdict: '航线判断正确'
  },
  'el-alamein-1942': {
    event: '英军可突破阿拉曼雷场并击退装甲反击', probability: 65, happened: true,
    verdict: '突破口与反击判断正确'
  },
  'sicily-1943': {
    event: '西西里东南岸可被登陆并建立稳固滩头', probability: 70, happened: true,
    verdict: '登陆方向与滩头判断正确'
  },
  'anzio-1944': {
    event: '登陆后可快速推进到阿尔巴诺公路', probability: 40, happened: false,
    verdict: '登陆成功，扩张滩头的窗口被错过'
  },
  'singapore-1942': {
    event: '日军将在新加坡西北岸登陆', probability: 55, happened: true,
    verdict: '主攻滩头判断正确'
  },
  'coral-sea-1942': {
    event: '日军将进攻莫尔兹比港，航母进入珊瑚海', probability: 70, happened: true,
    verdict: '目标与兵力判断正确'
  },
  'guadalcanal-1942': {
    event: '盟军可登陆夺取接近完工的机场', probability: 75, happened: true,
    verdict: '机场威胁与登陆可行性判断正确'
  },
  'leyte-gulf-1944': {
    event: '日军将分三路驰援莱特湾', probability: 65, happened: true,
    verdict: '三路进攻判断正确，海峡空档被低估'
  },
  'iwo-jima-1945': {
    event: '日军将放弃滩头，依托地下工事抵抗', probability: 60, happened: true,
    verdict: '地下防御判断正确，代价被低估'
  },
  'okinawa-1945': {
    event: '日军将退守南部并以神风攻击登陆舰队', probability: 65, happened: true,
    verdict: '南部苦战与神风威胁判断正确'
  },
  'wuhan-1938': {
    event: '日军将以长江两岸钳形合围武汉', probability: 70, happened: true,
    verdict: '合围方向判断正确'
  },
  'imphal-kohima-1944': {
    event: '日军将进攻英帕尔与科希马，切断阿萨姆铁路', probability: 70, happened: true,
    verdict: '进攻方向与补给线判断正确'
  }
};

const DAY = 86400000;

export function caseTime(caseData) {
  return Date.parse(caseData.dateLabel + 'T00:00:00Z');
}

export function casesFor(ids) {
  if (!ids?.length) return intelCases;
  const wanted = new Set(ids);
  return intelCases.filter(item => wanted.has(item.id));
}

export function calibrationPoints(cases = intelCases) {
  return cases.map(caseData => {
    const outcome = caseOutcomes[caseData.id];
    if (!outcome) return null;
    const probability = outcome.probability / 100;
    const actual = outcome.happened ? 1 : 0;
    return {
      id: caseData.id,
      title: caseData.title,
      shortTitle: caseData.title.split('：')[0],
      month: caseData.month,
      event: outcome.event,
      probability: outcome.probability,
      happened: outcome.happened,
      verdict: outcome.verdict,
      reports: reportsWithinCutoff(caseData).length,
      sources: caseData.sources.length,
      brier: (probability - actual) ** 2
    };
  }).filter(Boolean);
}

export function brierScore(points) {
  if (!points.length) return null;
  return points.reduce((sum, point) => sum + point.brier, 0) / points.length;
}

// 基准预报是把所有案例都预测为样本基础发生率；Brier skill 表示
// 相对这个“什么都不判断”的基线改善了多少。
export function brierSkill(points) {
  if (!points.length) return null;
  const base = points.filter(point => point.happened).length / points.length;
  const baseline = points.reduce((sum, point) =>
    sum + (base - (point.happened ? 1 : 0)) ** 2, 0) / points.length;
  const score = brierScore(points);
  return baseline > 0 ? 1 - score / baseline : null;
}

export function reliabilityBins(points, edges = [0, 40, 70, 100]) {
  const bins = [];
  for (let index = 0; index < edges.length - 1; index++) {
    const low = edges[index];
    const high = edges[index + 1];
    const members = points.filter(point => point.probability >= low &&
      (index === edges.length - 2 ? point.probability <= high : point.probability < high));
    if (!members.length) continue;
    bins.push({
      low, high,
      label: low + '–' + high + '%',
      predicted: members.reduce((sum, point) => sum + point.probability, 0) / members.length,
      observed: members.filter(point => point.happened).length / members.length * 100,
      count: members.length
    });
  }
  return bins;
}

// Kaplan–Meier：把每条报告到达时间换算成相对事件日的提前量。
// 生存函数 S(t) 表示“提前量超过 t 天的报告比例”，因此曲线下降越慢，
// 预警越早；晚期报告按 0 天计入，代表它们没有提供任何提前窗口。
export function warningLeadRows(cases = intelCases) {
  return cases.flatMap(caseData => {
    const anchor = caseTime(caseData);
    return reportsWithinCutoff(caseData).map(report => {
      const received = Date.parse(report.received);
      const leadDays = (anchor - received) / DAY;
      const source = caseData.sources.find(item => item.id === report.sourceId);
      return {
        caseId: caseData.id,
        caseTitle: caseData.title.split('：')[0],
        sourceType: source?.type ?? 'UNKNOWN',
        leadDays: Math.max(0, Math.round(leadDays * 10) / 10),
        late: received > anchor,
        received
      };
    });
  });
}

export function reportDelayRows(cases = intelCases) {
  return cases.flatMap(caseData => reportsWithinCutoff(caseData).map(report => ({
    caseId: caseData.id,
    caseTitle: caseData.title.split('：')[0],
    hours: Math.max(0, reportLagHours(report) ?? 0)
  })));
}

// 返回 [{time, survival, atRisk, events}]。time 已经升序，survival 是
// 该时点之后仍“存活”的比例；绘图时使用 step:'end'。
export function kaplanMeier(values) {
  const sorted = values.filter(value => Number.isFinite(value) && value >= 0)
    .map(value => Math.round(value * 10) / 10)
    .sort((left, right) => left - right);
  if (!sorted.length) return [];
  const groups = new Map();
  for (const value of sorted) groups.set(value, (groups.get(value) ?? 0) + 1);
  const points = [{ time: 0, survival: 1, atRisk: sorted.length, events: 0 }];
  let atRisk = sorted.length;
  let survival = 1;
  for (const [time, events] of [...groups.entries()].sort((left, right) => left[0] - right[0])) {
    survival *= 1 - events / atRisk;
    atRisk -= events;
    const point = { time, survival, atRisk, events };
    // 0 天报告会立刻把曲线拉低；直接替换起点，避免同一 x 上出现两个点。
    if (time === 0) points[0] = point;
    else points.push(point);
  }
  return points;
}

export function medianSurvival(points) {
  const hit = points.find(point => point.survival <= 0.5);
  return hit ? hit.time : null;
}

// 事件对齐热力图：行是卷宗，列是报告抵达日相对事件日的偏移。
// 这张图回答“预警是均匀分布，还是在事件前几天突然挤在一起”。
export function alignmentMatrix(cases = intelCases) {
  const rows = [...cases].sort((left, right) => caseTime(left) - caseTime(right));
  const offsets = new Map();
  for (const caseData of rows) {
    const anchor = caseTime(caseData);
    for (const report of reportsWithinCutoff(caseData)) {
      const offset = Math.round((Date.parse(report.received) - anchor) / DAY);
      const key = caseData.id + ':' + offset;
      offsets.set(key, (offsets.get(key) ?? 0) + 1);
    }
  }
  const values = [...offsets.keys()].map(key => Number(key.split(':')[1]));
  const from = Math.min(-7, ...values);
  const to = Math.max(1, ...values);
  const columns = [];
  for (let offset = from; offset <= to; offset++) columns.push(offset);
  let max = 0;
  const cells = [];
  rows.forEach((caseData, rowIndex) => {
    columns.forEach((offset, columnIndex) => {
      const count = offsets.get(caseData.id + ':' + offset) ?? 0;
      max = Math.max(max, count);
      cells.push([columnIndex, rowIndex, count]);
    });
  });
  return {
    columns,
    rows: rows.map(caseData => ({
      id: caseData.id,
      title: caseData.title.split('：')[0],
      month: caseData.month
    })),
    cells,
    max
  };
}

// Admiralty 矩阵：来源可靠性 A–F × 信息可信度 1–6。
// 气泡大小是该格里的报告数，颜色是该格报告的印证率。
export function admiraltyCells(cases = intelCases) {
  const reliabilityLevels = ['A', 'B', 'C', 'D', 'E', 'F'];
  const cells = new Map();
  for (const caseData of cases) {
    const reports = reportsWithinCutoff(caseData);
    for (const source of caseData.sources) {
      if (!reliabilityLevels.includes(source.reliability)) continue;
      const key = source.reliability + source.credibility;
      const cell = cells.get(key) ?? {
        reliability: source.reliability,
        credibility: Number(source.credibility),
        sources: 0, reports: 0, verified: 0
      };
      const own = reports.filter(report => report.sourceId === source.id);
      cell.sources += 1;
      cell.reports += own.length;
      cell.verified += own.filter(report => report.verified).length;
      cells.set(key, cell);
    }
  }
  return [...cells.values()]
    .map(cell => ({
      ...cell,
      corroboration: cell.reports ? Math.round(cell.verified / cell.reports * 100) : null
    }))
    .sort((left, right) => left.reliability.localeCompare(right.reliability) || left.credibility - right.credibility);
}

export function decisionRows(cases = intelCases) {
  return cases.flatMap(caseData => caseData.decisions.map(decision => ({
    caseId: caseData.id,
    caseTitle: caseData.title.split('：')[0],
    label: decision.label,
    gain: decision.gain,
    risk: decision.risk,
    support: decision.support,
    recommended: Boolean(decision.recommended)
  })));
}

const impactScore = { high: 3, medium: 2, low: 1 };

export function scenarioRows(cases = intelCases) {
  return cases.flatMap(caseData => caseData.scenarios.map(scenario => ({
    caseId: caseData.id,
    caseTitle: caseData.title.split('：')[0],
    label: scenario.label,
    probability: scenario.probability,
    impact: impactScore[scenario.impact] ?? 1,
    impactLabel: scenario.impact,
    evidence: scenario.evidence,
    tone: scenario.tone
  })));
}

// 和弦图使用“来源类型 → 卷宗”的报告数。类型层比单个来源更适合放在
// 一张图里：46 个来源会挤成一团，6 类来源才能看清情报结构。
export function sourceCaseChord(cases = intelCases) {
  const types = [...new Set(cases.flatMap(caseData => caseData.sources.map(source => source.type)))];
  const nodes = [
    ...types.map(type => ({ id: 'type:' + type, name: type, kind: 'type' })),
    ...cases.map(caseData => ({ id: 'case:' + caseData.id, name: caseData.title.split('：')[0], kind: 'case' }))
  ];
  const links = [];
  for (const caseData of cases) {
    const reports = reportsWithinCutoff(caseData);
    for (const type of types) {
      const sourceIds = new Set(caseData.sources.filter(source => source.type === type).map(source => source.id));
      const value = reports.filter(report => sourceIds.has(report.sourceId)).length;
      if (value) links.push({ source: 'type:' + type, target: 'case:' + caseData.id, value });
    }
  }
  return { nodes, links };
}

export function corroborationRate(cases = intelCases) {
  const reports = cases.flatMap(caseData => reportsWithinCutoff(caseData));
  if (!reports.length) return null;
  return Math.round(reports.filter(report => report.verified).length / reports.length * 100);
}

export function intelModeSummary(cases = intelCases) {
  const reports = cases.flatMap(caseData => reportsWithinCutoff(caseData));
  const sources = cases.flatMap(caseData => caseData.sources);
  const points = calibrationPoints(cases);
  const leads = warningLeadRows(cases).map(row => row.leadDays).sort((left, right) => left - right);
  return {
    cases: cases.length,
    reports: reports.length,
    sources: sources.length,
    sourceTypes: new Set(sources.map(source => source.type)).size,
    medianLead: leads.length ? leads[Math.floor(leads.length / 2)] : null,
    meanLead: leads.length ? Math.round(leads.reduce((sum, value) => sum + value, 0) / leads.length * 10) / 10 : null,
    brier: brierScore(points),
    skill: brierSkill(points),
    corroboration: corroborationRate(cases)
  };
}
