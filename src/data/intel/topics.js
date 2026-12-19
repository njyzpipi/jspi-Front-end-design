// 情报词云按“主题概念”聚合，同义词与不同写法归入同一词条。
// 词频统计以报告正文为准，只有出现在两份以上报告中的词才会进入词云，
// 避免把一次性出现的策展标签误当成高频情报。
export const topicBank = [
  { label: '兵力集结', tone: 'threat', variants: ['集结', '调动', '增援', '预备队', '集中', '登船', '编组'] },
  { label: '装甲部队', tone: 'threat', variants: ['装甲师', '装甲部队', '装甲车辆', '坦克', '履带'] },
  { label: '铁路运输', tone: 'neutral', variants: ['铁路', '列车', '军列', '调度', '车皮'] },
  { label: '登陆准备', tone: 'neutral', variants: ['登陆', '驳船', '登陆艇', '登陆部队', '登陆舰艇', '运输船', '两栖', '渡海'] },
  { label: '空中侦察', tone: 'opportunity', variants: ['照片判读', '照相侦察', '侦察照片', '侦察机', '航拍', '照片', '画幅'] },
  { label: '通信情报', tone: 'opportunity', variants: ['ULTRA', '破译', '通信', '呼号', '测向', '无线电', '岸台', '通信管制', '静默'] },
  { label: '密码破译', tone: 'opportunity', variants: ['破译', 'JN-25', '密码', '电报'] },
  { label: '雷达预警', tone: 'threat', variants: ['雷达', '探测', '预警'] },
  { label: '防御工事', tone: 'threat', variants: ['阵地', '工事', '高炮', '高射炮', '海岸炮', '海岸炮台', '岸防', '防空'] },
  { label: '指挥机构', tone: 'neutral', variants: ['司令部', '总参谋部', '指挥部', '集团军群', '统帅部'] },
  { label: '后勤补给', tone: 'threat', variants: ['补给', '油料', '燃料', '弹药', '物资'] },
  { label: '机场活动', tone: 'neutral', variants: ['机场', '航空队', '飞行队', '跑道', '地勤'] },
  { label: '海军舰艇', tone: 'threat', variants: ['航母', '战列舰', '巡洋舰', '驱逐舰', '舰艇', '舰队', '军舰', '商船', '运输编队', '护航编队', '舰影'] },
  { label: '战俘口供', tone: 'uncertain', variants: ['战俘', '俘虏', '口供', '供词', '审讯'] },
  { label: '抵抗网络', tone: 'opportunity', variants: ['抵抗运动', '铁路员工', '渔民', '观察哨', '情报员'] },
  { label: '天气影响', tone: 'uncertain', variants: ['天气', '低云', '雾', '雪', '云层'] },
  { label: '平民代价', tone: 'threat', variants: ['平民', '难民', '医院', '伤亡'] },
  { label: '欺骗行动', tone: 'opportunity', variants: ['欺骗', '佯动', '假象', 'FUSAG', '加博'] },
  { label: '空中打击', tone: 'threat', variants: ['空袭', '轰炸', '战斗机', '拦截'] },
  { label: '石油资源', tone: 'threat', variants: ['油田', '炼油', '石油', '油料'] },
  { label: '战线方向', tone: 'neutral', variants: ['北线', '南线', '东线', '西线', '主攻'] },
  { label: '入侵警报', tone: 'threat', variants: ['入侵', '警报', '海峡', '封锁'] },
  { label: '政治外交', tone: 'neutral', variants: ['条约', '协定', '谈判', '宣战', '中立', '使馆', '外交'] },
  { label: '工业生产', tone: 'neutral', variants: ['工厂', '生产', '军工', '工业'] },
  { label: '宣传舆论', tone: 'uncertain', variants: ['报纸', '广播', '宣传', '舆论', '消息人士'] },
  { label: '部队编制', tone: 'neutral', variants: ['集团军', '师级', '步兵师', '装甲师', '步兵', '山地部队'] },
  { label: '夜间行动', tone: 'neutral', variants: ['夜间', '凌晨'] }
];

const normalize = value => String(value ?? '').replace(/\s+/g, '').toLowerCase();
const topicByLabel = new Map(topicBank.map(topic => [topic.label, topic]));
const variantOwner = new Map();
for (const topic of topicBank) {
  for (const variant of topic.variants) variantOwner.set(normalize(variant), topic.label);
}

export function topicFor(label) {
  return topicByLabel.get(label) ?? null;
}

// 返回一个词条在正文里可能出现的全部写法。主题词返回同义词表，
// 具体地名、部队番号等实体词只匹配自身。
export function termVariants(text) {
  const topic = topicByLabel.get(text);
  return topic ? topic.variants : [text];
}

export function topicOwningVariant(text) {
  return variantOwner.get(normalize(text)) ?? null;
}

export { normalize as normalizeIntelText };
