# 维吾尔族弹布尔 · Uyghur tanbur

- 民族：维吾尔族
- 地区：新疆维吾尔自治区，与木卡姆、民歌和器乐合奏传统相关
- 类别：乐器 · 弹拨乐器

> 状态：v0.1，模型取维吾尔族弹布尔的五弦三组常见结构。资料中可见二十六至三十个品位，也有馆藏目录记录二十品，因此模型将品位数量做成二十六、二十八和三十品预设，不把单一馆藏写成唯一标准。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 共鸣箱 | 半梨形或长瓢形，常由整块桑木挖制，外部可见骨木嵌饰 | `resonator`、`body`、`body_inlay` |
| 面板与音孔 | 薄木面板，常见两个水滴形或小型音孔 | `soundboard`、`sound_holes` |
| 琴弦 | 五根金属弦分三组，外侧两组为复弦，中间一根为单弦 | `strings`，按三组横向排布 |
| 琴桥 | 面板下部承托五根弦，弦线从尾板经琴桥进入琴杆 | `bridge` |
| 琴枕 | 琴杆上端横向承托全部弦线，决定弦路进入琴头的高度 | `nut` |
| 弦轴 | 琴头正面或侧面分列五个弦轴 | `tuning_pegs` |
| 尾部固定 | 五根弦分别在尾板上的固定点起弦，再共同经过琴桥 | `tailpiece`、`tail_pins` |
| 品位 | 琴杆上缠系二十六至三十个品位，形成长音域 | `frets`，支持二十六、二十八和三十品 |

## 用途与文化语境

弹布尔是维吾尔族木卡姆和民间歌舞中的重要弹拨乐器，可独奏，也常与都塔尔、热瓦甫和手鼓合奏。外侧复弦形成三组课程，中间单弦与外侧课程在旋律、和声和持续音中承担不同功能。模型保留五根弦的独立路由，让每根弦都连接到琴桥、琴枕、对应弦轴和尾部固定点。

模型依据通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 来源

- [喀什地区行政公署 · 中国维吾尔十二木卡姆乐器简介](https://www.kashi.gov.cn/ksdqxzgs/c106706/202011/5acebe1c503b44cf9518e0bf1a2e23b7.shtml)
- [喀什地区行政公署 · 维吾尔民族乐器](https://www.kashi.gov.cn/ksdqxzgs/c106706/202101/e139eacaa03143d48eae5847e0e1e839.shtml)
- [日本东京艺术大学 Geidai Global Art Catalog · tanbūr](https://www.geidai.ac.jp/labs/koizumi/english/gcato/html-text/261.html)
- [中国非物质文化遗产网 · 新疆民族乐器篇之一—弹拨尔](https://www.ihchina.cn/Article/Index/detail?id=11166)
- [Wende Museum · Traditional Central Asian Musical Instruments](https://wendemuseum.org/traditional-central-asian-musical-instruments-from-the-collection-of-ian-price/)

## English summary

The Uyghur tanbur is a long-necked plucked lute associated with Uyghur muqam. This model uses a half-pear or gourd-like resonator, two sound holes, five metal strings arranged as three courses, a lower bridge, a nut and five tuning pegs. Each string has an explicit route from its tail pin over the bridge and nut to its own peg. Regional sources differ on fret counts, so twenty-six, twenty-eight and thirty-fret presets are provided.
