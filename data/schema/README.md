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

### `battles.json` — 战役/战斗（合并三源：War Atlas + CDB90 + 人工 curated 中日战场）
`id, source(waratlas|cdb90|curated), title, nameZh, aliases[], war{slug,name}, campaign, theater, dateStart, dateEnd, dateDisplay, location, coords{lat,lng,precision}, belligerents[{country{code,name,faction}, countries[], side(attacker/defender), strengthLow/High, strengthConfidence, casualtiesLow/High, casualtiesConfidence, units, commanders, weapons{tanks,artillery,aircraft,tankLosses,artilleryLosses}, sideOutcome}], factions[], commanders[], result{outcome,summary,source(waratlas|curated|cdb90_crossref)}, intensity, significance, narrative, sources[], sourceRefs[], tactical{...}, links{wikidata,wikipedia,url}`

### `operations.json` — 大规模战役/行动（Barbarossa/Overlord/Bagration…）
`slug, name, nameZh, theater, dateStart, dateEnd, objective, commanders[], countries[], phases[], relatedBattles[], outcome, description`

### `army_groups.json` — 集团军/方面军及其运动轨迹（共 23 支）
`slug, name, nameZh, country, faction, type(army_group|front|army|corps|fleet), commanders[], period{start,end}, path[{lat,lng,date,note}]（运动轨迹折线）, battles[], strength{date,personnel,tanks,artillery,aircraft,ships,note}（历史近似兵力装备）, strengthTimeline[{date,personnel,tanks,artillery,aircraft,ships,note}]（强度随时间变化）, description`

### `units.json` — 军/师级子单位及其高密度运动轨迹（拆自集团军）
`slug, name, nameZh, parent（所属 army_group slug）, country, faction, type(panzer_group|army|corps|panzer_division|motorized_division|infantry_division|light_division|guards_army|shock_army|tank_army), commanders[], period{start,end}, path[{lat,lng,date,note}]（逐日/隔日机动轨迹）, battles[], strength{date,personnel,tanks,artillery,aircraft,ships,note}, description`

### `intel_events.json` — 情报事件（Ultra/Enigma/坚毅行动…，共 49 条）
`slug, name, nameZh, date, category(signals_intel|deception|espionage|codebreaking|recon), countries[], leaders[], recipient（情报接收方/决策者）, estimate（当时情报评估）, reality（事后核实真相）, action（对决策/战局的影响）, description, impact, sources[]`

### `weapons.json` — 武器/装备规格（含可对比参数）
`slug, name, nameZh, category(tank|aircraft|warship|submarine|small_arm|artillery), country, year, specs{...}, description`。specs 按类目含可对比参数：坦克 `caliber_mm/armor_mm/penetration_mm/speed_kmh/range_km/crew/production`；飞机 `role/speed_kmh/range_km/ceiling_m/climb_rate_ms/armament/bomb_kg/production`；舰艇 `displacement_t/length_m/main_gun/armor_mm/speed_kt/aircraft/production`；潜艇 `torpedo_tubes/speed_kt/submerged_kt/range_km/production`；轻武器 `caliber/rate_of_fire_rpm/muzzle_velocity_ms/magazine/production`；火炮 `caliber/range_km/armor_penetration_mm/production`。

### `frontlines.json` — 战线随时间变动（时间序列折线，共 6 条 / 346 个逐月切片）
`id, name, nameZh, theater, period{start,end}, belligerents[{code,name,faction}], description, segments[{date, note, keyBattles[], points[[lat,lng],…], source(curated|interpolated)}]`。每条战线含数十个按日期排序的折线段（由 `scripts/densify_frontlines.py` 在人工锚点 `source=curated` 之间逐月线性插值出 `source=interpolated` 段，锚点顶点按累计距离等距重采样为 24 点），供前端按时间轴逐月播放战线推移。

### `battle_processes.json` — 全部战役具体过程（分阶段，共 632 场 = 40 人工 + 592 自动派生）
`id, battle_id(关联 battles.json 的 id), name, nameZh, theater, period{start,end}, location{lat,lng}, phases[{seq,name,nameZh,dateStart,dateEnd,description,outcome,coords{lat,lng}}], strength_comparison{<国家code>:{label,personnel,tanks,artillery,aircraft,ships,note}}, weapons_comparison{<国家code>:[{weapon(关联 weapons.json slug),name,count}]}, source(curated|derived)`。40 场重大战役为人工整理的 2–4 阶段详细过程 + 双方兵力装备/兵器对比；其余 592 场由 `scripts/build_battle_processes.py` 自动派生（按战役时长拆 1–3 个阶段，用 narrative/significance 作描述，用 belligerent 兵力作 strength_comparison）。

### `intel_flow.json` — 领导人情报流（高层获取情报→研判→决策→后果，共 55 条）
`id, date, leader{slug,name}（接收情报的决策者，关联 leaders.json）, country, source{type(espionage|spy_network|sigint|codebreaking|recon|deception|defector), name, entity_slug(关联 intel_events.json)}, channel（情报传输路径）, intel（情报内容）, assessment（决策者研判）, decision（据此决策）, outcome（后果）, confidence(high|medium|low), verified(是否事后证实), relatedIntel[], relatedBattles[], sources[]`。按时间串联「情报→领导人→决策→战局影响」的因果链，供前端展示高层情报流。

### `timeline.json` — 合并时间轴
所有事件（战役+行动+情报+集团军+军/师级单位）按日期排序的扁平数组，供前端时间轴拖动播放。`type` 取值：`battle|operation|intel|army_group|unit`。

## 关键约定
- 坐标统一 `[lng, lat]`（前端 Cesium 用），JSON 内 `coords.lng / coords.lat` 分开存。
- 阵营着色：Axis=深红/黑，Allies=蓝，Comintern=红，Neutral=灰。
- 结果 `outcome` 枚举：`axis_victory` / `allied_victory` / `soviet_victory` / `japanese_victory` / `draw` / `indecisive`。
- 结果来源 `result.source`：`waratlas`（原始数据）· `curated`（人工标注）· `cdb90_crossref`（CDB90 同名交叉引用）；null 表示非标准战役（轰炸/大屠杀/误报等）未标注。
