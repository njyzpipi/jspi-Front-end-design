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
| 战役 | `battles.json` | **553**（War Atlas 361 + CDB90 192） |
| 人物（指挥官/元首/将领） | `people.json` | **8,406** |
| 史料来源 | `sources.json` | **19,020** |
| 时间轴事件 | `timeline.json` | **623** |
| 国家 | `countries.json` | 34 |
| 领导人 | `leaders.json` | 51 |
| 战区 | `theaters.json` | 7 |
| 军事行动 | `operations.json` | 14 |
| 情报事件 | `intel_events.json` | 49 |
| 集团军/方面军 | `army_groups.json` | 23（含兵力装备+强度时间线） |
| 装备 | `weapons.json` | 54 |

## 战役战区分布

东线 173 · 地中海 132 · 西线 97 · 欧洲(空战等) 58 · 太平洋 58 · 中国战场 34 · 大西洋 1

## 战役结果分布

盟军胜 205 · 轴心胜 159 · 苏联胜 93 · 平局 41 · 日本胜 25 · 未标注 30

> 未标注的 30 条为「非标准战役」：轰炸/大屠杀/假旗事件/误报/内部冲突等无明确胜负的事件（如 20 July plot 刺杀、Bombing of Chongqing、Battle of Los Angeles 误报、Exercise Tiger 演习事故、Massacre of the Acqui Division、USS Panay incident 等）。
> 胜负来源标注在战役 `result.source` 字段：`waratlas`（原始数据）、`curated`（人工标注）、`cdb90_crossref`（CDB90 同名交叉引用）。

## 字段速览

- **战役** `battles.json`：`id`、`title`、`source`(waratlas|cdb90)、`war{slug,name}`、`theater`、`dateStart`、`dateEnd`、`dateDisplay`、`year`、`location`、`coords{lat,lng,precision}`、`result{outcome,summary,source}`、`belligerents[]`、`factions[]`、`commanders[]`(War Atlas)、`sourceRefs[]`(War Atlas 来源 slug)、`links{wikidata,wikipedia,url}`。
- **交战方** `belligerents[]`：`country{code,name,faction}`、`countries[]`、`rawSide`(原始名)、`side`(attacker/defender，CDB90 才有)、`strengthLow/High`(兵力区间)、`casualtiesLow/High`(伤亡区间)、`units`(部队番号)、`commanders`(指挥官)、`weapons{tanks,artillery,aircraft,tankLosses,artilleryLosses}`(CDB90 才有)、`sideOutcome`(victory/defeat，CDB90 才有)。
- **人物** `people.json`：`id`、`slug`、`name`、`nameZh`、`country`、`faction`、`role`、`birthYear`、`deathYear`、`battles[]`、`rank`、`wikidata`、`url`。
- **来源** `sources.json`：`id`、`slug`、`sourceType`、`title`、`url`、`wwii`、`battles[]`。
- **时间轴** `timeline.json`：`type`(battle|operation|intel|army_group)、`id`、`title`、`date`、`theater`、`coords`、`countries[]`、`factions[]`、`outcome`、`description`。
- **集团军运动** `army_groups.json` 内 `path[{lat,lng,date,note}]` 为折线运动轨迹；`strength` 为历史近似兵力装备（personnel/tanks/artillery/aircraft/ships），`strengthTimeline` 为强度随时间变化。
- **情报事件** `intel_events.json` 每条含 `recipient`（情报接收方/决策者）、`estimate`（当时情报评估）、`reality`（事后核实真相）、`action`（对决策/战局的影响），模拟「高层获取情报」的研判链路。

## 已知缺口（后续可补）

- 中国战场（34 条）与海空大战（不列颠空战、大西洋海战、太平洋海战）粒度可再细化。
- 领导人「获取的情报」已通过 `intel_events.json` 的 `recipient` 字段做人物级关联；集团军轨迹仍可进一步细化到师级每日机动。
- 30 条「非标准战役」无胜负标注，如需可在前端按其事件类型单独呈现。

## 重新生成

```bash
# 1) 展开人物 / 来源实体（生成 data/dataset/people.json、sources.json）
python scripts/build_people.py
python scripts/build_sources.py
# 2) 合并 CDB90 + War Atlas + 种子，生成全部最终 JSON（含透传 people/sources）
python scripts/build_dataset.py
```

详细字段定义见 `../schema/README.md`。
