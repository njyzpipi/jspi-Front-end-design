import { z } from 'zod';

const stamp = z.string().refine(value => Number.isFinite(Date.parse(value)), '时间格式无效');
const score = z.number().min(1).max(5);
const percent = z.number().min(0).max(100);
const coords = z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]);

const sourceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.enum(['SIGINT', 'HUMINT', 'IMINT', 'OSINT', 'POW', 'RESISTANCE']),
  reliability: z.string().min(1),
  credibility: z.number().int().min(1).max(6),
  status: z.enum(['active', 'silent', 'delayed']),
  lastContact: stamp,
  coords,
  note: z.string().optional()
}).passthrough();

const reportSchema = z.object({
  id: z.string().min(1),
  sourceId: z.string().min(1),
  label: z.string().min(1),
  eventTime: stamp,
  received: stamp,
  grade: z.string().min(1),
  stance: z.enum(['supports', 'contradicts', 'neutral']),
  verified: z.boolean(),
  text: z.string().min(1),
  keywords: z.array(z.object({ text: z.string(), tone: z.string().optional() }).passthrough()).optional()
}).passthrough();

const indicatorSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  status: z.enum(['new', 'corroborated', 'contradicted']),
  sourceType: z.enum(['SIGINT', 'HUMINT', 'IMINT', 'OSINT', 'POW', 'RESISTANCE']),
  grade: z.string().min(1),
  place: z.string().min(1),
  date: stamp,
  category: z.string(),
  note: z.string()
}).passthrough();

const facilitySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  kind: z.string().min(1),
  coords,
  status: z.string(),
  lastSeen: stamp,
  sourceId: z.string().min(1),
  note: z.string().optional()
}).passthrough();

const gapSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  detail: z.string(),
  request: z.string(),
  unit: z.string(),
  eta: z.string(),
  priority: z.enum(['high', 'medium', 'low'])
}).passthrough();

const scenarioSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  probability: percent,
  impact: z.enum(['high', 'medium', 'low']),
  evidence: percent,
  trigger: z.string(),
  note: z.string(),
  tone: z.enum(['base', 'risk', 'opportunity', 'neutral'])
}).passthrough();

const decisionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string(),
  gain: score,
  risk: score,
  support: score,
  recommended: z.boolean(),
  note: z.string()
}).passthrough();

const beliefSchema = z.object({
  date: z.string().min(1),
  label: z.string(),
  prior: percent,
  posterior: percent,
  reason: z.string()
}).passthrough();

const coverageSchema = z.object({
  region: z.string().min(1),
  SIGINT: z.number().int().min(0).max(3),
  HUMINT: z.number().int().min(0).max(3),
  IMINT: z.number().int().min(0).max(3),
  OSINT: z.number().int().min(0).max(3)
}).passthrough();

export const intelCaseSchema = z.object({
  id: z.string().min(1),
  eventIds: z.array(z.string().min(1)).min(1),
  title: z.string().min(1),
  subtitle: z.string(),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  cutoff: stamp,
  classification: z.string(),
  office: z.string(),
  recipient: z.string(),
  summary: z.string(),
  assessment: z.object({
    headline: z.string().min(1),
    judgment: z.string().min(1),
    probability: percent,
    grade: z.string().min(1),
    confidence: z.string(),
    updated: z.string(),
    sourceCount: z.number().int().min(1),
    dissent: z.string()
  }).passthrough(),
  indicators: z.array(indicatorSchema).min(1),
  sources: z.array(sourceSchema).min(1),
  reports: z.array(reportSchema).min(1),
  facilities: z.array(facilitySchema),
  gaps: z.array(gapSchema).min(1),
  scenarios: z.array(scenarioSchema).min(2),
  belief: z.array(beliefSchema).min(2),
  decisions: z.array(decisionSchema).min(2),
  coverage: z.array(coverageSchema).min(1),
  hindsight: z.object({
    verdict: z.string(),
    outcome: z.string(),
    lesson: z.string()
  }).passthrough()
}).passthrough().superRefine((value, context) => {
  const ids = new Set();
  for (const group of ['indicators', 'sources', 'reports', 'facilities', 'gaps', 'scenarios', 'decisions']) {
    for (const item of value[group]) {
      if (ids.has(item.id)) context.addIssue({ code: 'custom', message: `重复 ID：${item.id}`, path: [group] });
      ids.add(item.id);
    }
  }

  const sourceIds = new Set(value.sources.map(source => source.id));
  for (const report of value.reports) {
    if (!sourceIds.has(report.sourceId)) {
      context.addIssue({ code: 'custom', message: `报告 ${report.id} 引用了不存在的来源 ${report.sourceId}`, path: ['reports'] });
    }
  }
  for (const facility of value.facilities) {
    if (!sourceIds.has(facility.sourceId)) {
      context.addIssue({ code: 'custom', message: `设施 ${facility.id} 引用了不存在的来源 ${facility.sourceId}`, path: ['facilities'] });
    }
  }

  const total = value.scenarios.reduce((sum, scenario) => sum + scenario.probability, 0);
  if (Math.abs(total - 100) > 0.01) {
    context.addIssue({ code: 'custom', message: `情景概率合计为 ${total}，应为 100`, path: ['scenarios'] });
  }
  if (!value.decisions.some(decision => decision.recommended)) {
    context.addIssue({ code: 'custom', message: '至少需要一个推荐方案', path: ['decisions'] });
  }
});

export function validateIntelCase(caseData) {
  const result = intelCaseSchema.safeParse(caseData);
  if (result.success) return caseData;
  const detail = result.error.issues
    .map(issue => `${issue.path.join('.') || 'root'}: ${issue.message}`)
    .join('\n');
  throw new Error(`情报卷宗 ${caseData?.id ?? 'unknown'} 校验失败：\n${detail}`);
}

export function validateIntelCases(cases) {
  for (const caseData of cases) validateIntelCase(caseData);
  return cases;
}
