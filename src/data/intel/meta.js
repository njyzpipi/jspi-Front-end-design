// 情报卷宗使用的固定词表。界面只从这里取颜色和中文名，避免各组件各写一套。
export const sourceTypeMeta = {
  SIGINT: { label: '信号情报', color: '#6fd0ec', short: 'SIGINT' },
  HUMINT: { label: '人工情报', color: '#e0b06a', short: 'HUMINT' },
  IMINT: { label: '图像情报', color: '#9fd18a', short: 'IMINT' },
  OSINT: { label: '公开来源', color: '#b8a6d9', short: 'OSINT' },
  POW: { label: '战俘审讯', color: '#d98d7a', short: 'POW' },
  RESISTANCE: { label: '抵抗运动', color: '#e0d08a', short: 'RESIST' }
};

export const facilityKindMeta = {
  airfield: { label: '机场', color: '#e0a458' },
  port: { label: '港口', color: '#5fb3d4' },
  rail: { label: '铁路枢纽', color: '#b39bd6' },
  hq: { label: '司令部', color: '#d97b6c' },
  radar: { label: '雷达站', color: '#8fd0a6' },
  factory: { label: '工厂', color: '#c9c0a3' },
  fuel: { label: '油料库', color: '#d4a03f' },
  coast: { label: '海岸炮台', color: '#7f9db5' },
  city: { label: '城市', color: '#9fb7c9' }
};

export const indicatorStatusMeta = {
  new: { label: '新迹象', tone: 'new' },
  corroborated: { label: '已印证', tone: 'corroborated' },
  contradicted: { label: '存疑', tone: 'contradicted' }
};

export const sourceStatusMeta = {
  active: { label: '在线', tone: 'active' },
  silent: { label: '失联', tone: 'silent' },
  delayed: { label: '延迟', tone: 'delayed' }
};

export const stanceMeta = {
  supports: { label: '支持判断', color: '#6fd0ec' },
  contradicts: { label: '与判断矛盾', color: '#e06a5f' },
  neutral: { label: '背景信息', color: '#93a9ba' }
};

export const wordToneMeta = {
  threat: { label: '威胁', color: '#e0765f' },
  opportunity: { label: '机会', color: '#7fce9a' },
  uncertain: { label: '不确定', color: '#e0b06a' },
  neutral: { label: '中性', color: '#8fc7df' }
};

export const coverageTypes = [
  { key: 'SIGINT', label: '信号' },
  { key: 'HUMINT', label: '人工' },
  { key: 'IMINT', label: '图像' },
  { key: 'OSINT', label: '公开' }
];

export function formatIntelTime(value) {
  return String(value ?? '').replace('T', ' ').replace('Z', '').slice(0, 16);
}

export function formatDate(value) {
  return String(value ?? '').slice(0, 10);
}
