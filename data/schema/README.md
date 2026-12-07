# ORBIT 二战全球战争情报 · 数据模型 (Schema v1)

面向「钢铁雄心4」(HOI4) 风格的全球战争情报前端。数据存放在 `data/dataset/`，由 `scripts/build_dataset.py` 从两大开放数据源 + 人工整理种子数据合并生成。

## 数据来源
1. **CDB90** (CAA 战役数据库 1990, Helmbold 1993) — CC0/公有领域。660 场战役，含兵力/损失/战术编码/天气/地形/指挥官/武器明细/长篇叙述。
2. **The War Atlas** (thewaratlas.co) — CC BY 4.0。3,010 场战役、493 场战争、8,012 指挥官、425 阵营、19,020 条来源，兵力/损失带置信度与来源。
3. **人工整理种子数据** — 国家/领导人/情报事件/集团军运动/武器规格（历史知识 + web_search 校验）。

## 顶层实体 (文件)

### `countries.json` — 国家/政权
| 字段 | 说明 |
|---|---|
| code | ISO 3166-1 alpha-3（如 DEU, USA, SUN=苏联, JPN） |
| name / nameZh | 英文名 / 中文名 |
| faction | `axis` \| `allies` \| `comintern` \| `neutral` |
| ideology | `fascist` \| `democratic` \| `communist` \| `monarchist` \| `neutral` |
| leader | 领导人 slug（关联 leaders.json） |
| capital / capitalCoords | 首都 / 坐标 |
| color | 地图着色 |
| joinYear / exitYear | 参战/退出年份（中立国为 null） |
| allies/axis 身份、备注 |

### `leaders.json` — 国家元首与主要将领
`slug, name, nameZh, role(head_of_state|commander|foreign_minister|...), country, faction, birthYear, deathYear, ideology, tenure, portraitRef, bio`

### `people.json` — 全量人物（指挥官/将领/元首，展开自 War Atlas + CDB90）
`id, slug, name, nameZh, country, faction, role, birthYear, deathYear, battles[], rank, wikidata, url`（共 8,406 人，其中二战相关 1,834）

### `sources.json` — 史料来源（展开自 War Atlas sources.csv）
`id, slug, sourceType, title, url, wwii, battles[]`（共 19,020 条，其中二战引用 1,408）

### `theaters.json` — 战区
`slug, name, nameZh, bounds(粗经纬范围), color, description`

### `battles.json` — 战役/战斗（合并两源，553 条）
`id, source(waratlas|cdb90), title, aliases[], war{slug,name}, campaign, theater, dateStart, dateEnd, dateDisplay, location, coords{lat,lng,precision}, belligerents[{country{code,name,faction}, countries[], side(attacker/defender,仅CDB90), strengthLow/High, strengthConfidence, casualtiesLow/High, casualtiesConfidence, units, commanders, weapons{tanks,artillery,aircraft,tankLosses,artilleryLosses}, sideOutcome}], factions[], commanders[]（War Atlas 指挥链 {slug,name,side,rank}）, result{outcome,summary,source(waratlas|curated|cdb90_crossref)}, intensity, significance, narrative, sources[], sourceRefs[]（War Atlas 来源 slug）, tactical{surprise,air,advantage,initiative,duration_days}, links{wikidata,wikipedia,url}`

### `operations.json` — 大规模战役/行动（Barbarossa/Overlord/Bagration…）
`slug, name, nameZh, theater, dateStart, dateEnd, objective, commanders[], countries[], phases[], relatedBattles[], outcome, description`

### `army_groups.json` — 集团军/方面军及其运动轨迹（共 23 支）
`slug, name, nameZh, country, faction, type(army_group|front|army|corps|fleet), commanders[], period{start,end}, path[{lat,lng,date,note}]（运动轨迹折线）, battles[], strength{date,personnel,tanks,artillery,aircraft,ships,note}（历史近似兵力装备）, strengthTimeline[{date,personnel,tanks,artillery,aircraft,ships,note}]（强度随时间变化）, description`

### `intel_events.json` — 情报事件（Ultra/Enigma/坚毅行动…，共 49 条）
`slug, name, nameZh, date, category(signals_intel|deception|espionage|codebreaking|recon), countries[], leaders[], recipient（情报接收方/决策者）, estimate（当时情报评估）, reality（事后核实真相）, action（对决策/战局的影响）, description, impact, sources[]`

### `weapons.json` — 武器/装备规格
`slug, name, nameZh, category(tank|aircraft|warship|small_arm|artillery|submarine), country, year, specs{...}, description`

### `timeline.json` — 合并时间轴
所有事件（战役+行动+情报+政治）按日期排序的扁平数组，供前端时间轴拖动播放。

## 关键约定
- 坐标统一 `[lng, lat]`（前端 Cesium 用），JSON 内 `coords.lng / coords.lat` 分开存。
- 阵营着色：Axis=深红/黑，Allies=蓝，Comintern=红，Neutral=灰。
- 结果 `outcome` 枚举：`axis_victory` / `allied_victory` / `soviet_victory` / `japanese_victory` / `draw` / `indecisive`。
- 结果来源 `result.source`：`waratlas`（原始数据）· `curated`（人工标注）· `cdb90_crossref`（CDB90 同名交叉引用）；null 表示非标准战役（轰炸/大屠杀/误报等）未标注。
