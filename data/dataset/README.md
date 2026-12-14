# 二战全球战争情报数据集（ORBIT / HOI4 化）

本目录为归一化后的最终数据集，由 `scripts/build_dataset.py` 从三个来源合并生成：

| 来源 | 内容 | 许可 |
|------|------|------|
| **The War Atlas**（thewaratlas.co/data） | 3,010 战役中的二战子集（战役、兵力、伤亡、指挥官、阵营、来源） | CC BY 4.0 |
| **CDB90**（美国陆军 CAA 战役数据库 1990 / Helmbold 1993） | 二战 193 场战役的兵力/损失/胜负/战术/天气/地形/部队/指挥官 | CC0 / 公有领域 |
| **人工种子**（`../seed/`） | 国家、领导人、战区、行动、情报事件、集团军运动、装备 | 自整理 |

## 数据规模

| 实体 | 文件 | 条数 |
|------|------|------|
| 战役 | `battles.json` | **632**（War Atlas 361 + CDB90 192 + 人工 curated 79） |
| 人物（指挥官/元首/将领） | `people.json` | **8,406** |
| 史料来源 | `sources.json` | **19,020** |
| 时间轴事件 | `timeline.json` | **755** |
| 国家 | `countries.json` | 34 |
| 领导人 | `leaders.json` | 51 |
| 战区 | `theaters.json` | 7 |
| 军事行动 | `operations.json` | 14 |
| 情报事件 | `intel_events.json` | 49 |
| 集团军/方面军 | `army_groups.json` | 23（含兵力装备+强度时间线） |
| 军/师级单位 | `units.json` | 37（含逐日机动轨迹） |
| 装备 | `weapons.json` | 54（含口径/穿深/装甲/射程/航程/产量等可对比参数） |
| 战线变动 | `frontlines.json` | 6（东/西/北非/意大利/中国/太平洋，共 **346 个逐月切片**，curated 锚点 + 插值） |
| 战役过程 | `battle_processes.json` | **632**（40 人工 + 592 自动派生，每场分阶段） |
| 领导人情报流 | `intel_flow.json` | **55**（情报→领导人→研判→决策→后果） |

## 战役战区分布

东线 173 · 地中海 132 · 西线 97 · 欧洲(空战等) 65 · 太平洋 78 · 中国战场 74 · 大西洋 13

## 战役结果分布

盟军胜 236 · 轴心胜 169 · 苏联胜 93 · 平局 52 · 日本胜 52 · 未标注 30

> 未标注的 30 条为「非标准战役」：轰炸/大屠杀/假旗事件/误报/内部冲突等无明确胜负的事件（如 20 July plot 刺杀、Bombing of Chongqing、Battle of Los Angeles 误报、Exercise Tiger 演习事故、Massacre of the Acqui Division、USS Panay incident 等）。
> 胜负来源标注在战役 `result.source` 字段：`waratlas`（原始数据）、`curated`（人工标注）、`cdb90_crossref`（CDB90 同名交叉引用）。

## 字段速览

- **战役** `battles.json`：`id`、`title`、`source`(waratlas|cdb90|curated)、`war{slug,name}`、`theater`、`dateStart`、`dateEnd`、`dateDisplay`、`year`、`location`、`coords{lat,lng,precision}`、`result{outcome,summary,source}`、`belligerents[]`、`factions[]`、`commanders[]`(War Atlas)、`sourceRefs[]`(War Atlas 来源 slug)、`links{wikidata,wikipedia,url}`。
- **交战方** `belligerents[]`：`country{code,name,faction}`、`countries[]`、`rawSide`(原始名)、`side`(attacker/defender，CDB90 才有)、`strengthLow/High`(兵力区间)、`casualtiesLow/High`(伤亡区间)、`units`(部队番号)、`commanders`(指挥官)、`weapons{tanks,artillery,aircraft,tankLosses,artilleryLosses}`(CDB90 才有)、`sideOutcome`(victory/defeat，CDB90 才有)。
- **人物** `people.json`：`id`、`slug`、`name`、`nameZh`、`country`、`faction`、`role`、`birthYear`、`deathYear`、`battles[]`、`rank`、`wikidata`、`url`。
- **来源** `sources.json`：`id`、`slug`、`sourceType`、`title`、`url`、`wwii`、`battles[]`。
- **时间轴** `timeline.json`：`type`(battle|operation|intel|army_group|unit)、`id`、`title`、`date`、`theater`、`coords`、`countries[]`、`factions[]`、`outcome`、`description`。
- **集团军运动** `army_groups.json` 内 `path[{lat,lng,date,note}]` 为折线运动轨迹；`strength` 为历史近似兵力装备（personnel/tanks/artillery/aircraft/ships），`strengthTimeline` 为强度随时间变化。
- **军/师级单位** `units.json`：`slug`、`name`、`nameZh`、`parent`(所属集团军 slug)、`country`、`faction`、`type`(corps/division/army/panzer_corps)、`commanders[]`、`period{start,end}`、`path[{lat,lng,date,note}]`(活跃作战期逐日/隔日机动)、`battles[]`、`strength`、`description`。
- **情报事件** `intel_events.json` 每条含 `recipient`（情报接收方/决策者）、`estimate`（当时情报评估）、`reality`（事后核实真相）、`action`（对决策/战局的影响），模拟「高层获取情报」的研判链路。
- **战线变动** `frontlines.json`：每条战线含 `segments[{date,note,keyBattles[],points[[lat,lng],…],source(curated|interpolated)}]`，共 346 个逐月切片（`densify_frontlines.py` 在人工锚点间逐月线性插值），供前端时间轴逐月播放战线推移。
- **战役过程** `battle_processes.json`：每场战役含 `phases[]`（分阶段过程）、`strength_comparison`（双方兵力/坦克/火炮/飞机对比）、`weapons_comparison`（双方主要兵器及数量对比，`weapon` 字段关联 `weapons.json` slug）、`source`(curated 人工|derived 自动派生)。632 场全覆盖，40 场重大战役为人工详述，其余 592 场为按战役时长自动拆分的阶段。
- **领导人情报流** `intel_flow.json`：每条含 `leader{slug,name}`（接收情报的决策者）、`source{type,name,entity_slug}`、`channel`（传输路径）、`intel`（情报内容）、`assessment`（研判）、`decision`（决策）、`outcome`（后果）、`confidence`/`verified`、`relatedIntel[]`/`relatedBattles[]`，串联「情报→决策→战局」因果链。
- **装备对比** `weapons.json` 的 `specs` 含口径 `caliber_mm`、穿深 `penetration_mm`、装甲 `armor_mm`、射程 `range_km`、航程 `range_km`、爬升率 `climb_rate_ms`、产量 `production` 等可横向对比参数。

## 已知缺口（后续可补）

- 中国战场已扩至 74 条（含长城抗战/淞沪/徐州/武汉/长沙会战/豫湘桂/滇西缅北/湘西等）；海空大战已扩至不列颠空战(7)/大西洋海战(12)/太平洋海战(20)，含珊瑚海、菲律宾海、莱特湾各阶段、俾斯麦追击、PQ-17 等。
- 领导人「获取的情报」已建两个互补维度：`intel_events.json`（49 条情报事件，`recipient` 字段做人物级关联）与 `intel_flow.json`（55 条情报流，串联「情报→研判→决策→后果」因果链）。
- 集团军轨迹已细化到军/师级（`units.json`，含 5 支重点集团军群的 37 个下级单位逐日机动）；战线已加密为 346 个逐月切片（`frontlines.json`）；全部 632 场战役均已具备分阶段过程（`battle_processes.json`，40 人工 + 592 自动派生）。
- 30 条「非标准战役」无胜负标注，如需可在前端按其事件类型单独呈现。

## 重新生成

```bash
# 1) 展开人物 / 来源实体（生成 data/dataset/people.json、sources.json）
python scripts/build_people.py
python scripts/build_sources.py
# 2) 合并 CDB90 + War Atlas + 种子，生成 battles.json 等（首次）
python scripts/build_dataset.py
# 3) 战线逐月加密（生成 data/seed/frontlines_dense.json）
python scripts/densify_frontlines.py
# 4) 为全部战役生成分阶段过程（写回 data/seed/battle_processes.json，632 条）
python scripts/build_battle_processes.py
# 5) 终跑：读回加密战线/战役过程/情报流，输出全部最终 JSON
python scripts/build_dataset.py
```

详细字段定义见 `../schema/README.md`。


## 坐标缺失与地图显示策略（2026-12 补充）

- 覆盖情况：632 场战役中 528 场有坐标；104 场无坐标（75 场是战役级/多地点，29 场是地点名未解析）。
- 上游事实：这 104 场在 War Atlas 源数据里 `lat/lng` 为空；对应 Wikidata 实体没有 `P625`；英文维基条目普遍标注 `{{coord missing}}`。因此不存在可核实的单点坐标，本数据集**不补造**。
- 字段约定：
  - `coords.lat/lng` 为 `null`、`precision` 为空串，表示“无坐标”；
  - `geoStatus`：`multi-location`（战役级/多地点，如 Operation Bagration）或 `unmapped`（地名待解析）；
  - `theaterEstimated: true`：该场战役的战区由所属战争推定，没有坐标佐证；
  - `theaters.json` 的 `center`：战区 `bounds` 的中心点（跨 180° 经线按环绕计算），供“区域近似”落点使用。
- 前端显示规则：无坐标战役不在地图上打精确点；列表/详情显示“位置未详（多地点）”或“位置未详”；如需在地图展示，用所属战区的 `center` 画半透明/虚线“区域近似”标记并明确标注，不得伪装成精确坐标。
- 战区修正规则：`waratlas` 且已有坐标的战役用 `theater_for()` 重算（本次修正 4 场：Velikiye Luki、Cape St. George、Los Angeles、Sunda Strait）；无坐标战役保留战争推定值并标 `theaterEstimated`。
- 复算脚本：`python scripts/fix_theaters.py`（默认 dry-run，确认后加 `--write`）。
