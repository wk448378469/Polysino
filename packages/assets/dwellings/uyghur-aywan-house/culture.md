# 维吾尔族阿依旺赛来民居 · Uyghur aywan courtyard house

- 民族：维吾尔族
- 名称：阿依旺赛来民居营造技艺，资料中也常将院落中的开敞廊架称为阿依旺
- 类别：居所 · 院落民居

## 形制要点

| 部位 | 资料中的形制 | 模型里的处理 |
|---|---|---|
| 院落 | 传统民居以院落为中心，房屋和廊架围合生活空间 | `courtyard_walls` 保留三面土墙、后部房屋和 +Z 方向开口 |
| 阿依旺 | 面向院子的开敞廊架，是遮阴、休息和家庭活动的空间 | `aywan_columns`、`aywan_beam`、`aywan_rafters` |
| 高台 | 院落中或廊下可见抬高的土台，用于坐卧、待客和纳凉 | `supa_platform` 与 `supa_edge`，可关闭 |
| 遮阴 | 南疆院落常结合葡萄架、棚架或深檐提供季节性遮阴 | `grape_trellis` 控制木格架，未加入葡萄果实 |
| 材料 | 土墙、木柱、梁架和地方化装饰共同构成民居环境 | `wallColor`、`woodColor`、`shadeColor` 用分区材质表达 |

## 容易做错的地方

- 阿依旺赛来民居是院落空间和营造技艺，不是一个固定平面图。不同地区、地块和家庭会有不同房间数量、院门位置和廊架深度。
- 模型采用可读的剖面式院落，不模拟完整住宅内部，也没有把院落做成没有生活用途的装饰庭院。
- 葡萄架是遮阴结构，不等同于建筑主体。模型把它单独命名，方便观察季节性设施和后续替换。
- 阿依旺的词义、地域和具体构造在资料中有转写与分类差异。这里采用公开非遗资料中反复出现的院落、廊架和遮阴线索，不声称涵盖全部地方形制。

## 来源

- 中国非物质文化遗产网：《维吾尔族民居建筑技艺（阿依旺赛来民居营造技艺）》
  <https://www.ihchina.cn/Article/Index/detail?id=14735>
- 喀什地区行政公署：《探“巷”识新疆》
  <https://www.kashi.gov.cn/ksdqxzgs/c106707/202412/af799b7092454cce83321a14b2e97c88.shtml>
- Uyghur Cultural Center：《Culture & Heritage》
  <https://uyghurculturalcenter.org/culture>

模型依据公开资料中的院落、阿依旺廊架、高台和葡萄架等空间线索制作。墙体厚度、院落比例、木构数量和颜色是低多边形展示用近似，不复刻某一座民居。

## English summary

An Uyghur aywan courtyard house organizes domestic life around an enclosed court. Earthen walls frame the yard, an open aywan veranda faces inward, and a raised supa provides a place to sit, rest, and receive guests. Grape trellises and deep timber shade respond to the hot, dry climate of southern Xinjiang. This model is a readable courtyard section with optional depth, supa, and trellis variants. It represents recurring spatial clues rather than one fixed floor plan.
