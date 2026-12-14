// 新卷宗共用的紧凑写法：关键词对象在多份报告之间反复出现，
// 词云只统计跨报告复现的词，所以每份报告保留两到三个公共词。
export function kw(text, tone = 'neutral') {
  return { text, tone };
}
