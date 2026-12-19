# 维吾尔族都塔尔 · Uyghur dutar

- 民族：维吾尔族
- 地区：新疆南疆喀什等地，也流传于新疆各地的维吾尔族社区
- 类别：乐器 · 弹拨乐器

> 状态：v0.1，模型取新疆维吾尔族两弦都塔尔的通用结构。不同地区和年代可见音箱比例、品数、材料与装饰差异，本模型用参数表达梨形或瓢形琴箱以及十六或十八品的常见变体。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 共鸣箱 | 桑木或杏木制成，瓢形或梨形，常由木板条拼粘 | `resonator`、`body` 参数 |
| 面板 | 桐木面板，上部开五个小音孔，常组成花朵状 | `soundboard`、`sound_holes` |
| 琴弦 | 两根肠衣弦、丝弦或现代尼龙弦 | `strings`，从尾部经过琴桥、琴枕连接至弦轴 |
| 品位 | 琴杆缠十五至十八个丝弦品 | `frets`，支持十六和十八品 |
| 琴桥 | 面板下部的活动或小型琴码 | `bridge` |
| 琴头 | 正面和侧面设角状弦轴 | `pegbox`、`tuning_pegs` |
| 装饰 | 琴身周围常见骨片、贝壳或黑白相间嵌饰 | `body_inlay` |

## 用途与文化语境

都塔尔是维吾尔族民间普及的指弹弦乐器，可独奏，也常与手鼓、弹布尔等乐器为歌舞和木卡姆伴奏。它的长颈、两弦和瓢形共鸣箱构成了新疆弹拨乐器中很鲜明的视觉识别。

模型依据通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 来源

- [喀什市人民政府 · 维吾尔民族乐器](https://www.kashi.gov.cn/ksdqxzgs/c106706/202101/e139eacaa03143d48eae5847e0e1e839.shtml)
- [上海音乐学院东方乐器博物馆 · 新疆传统乐器捐赠](https://bowuguan.shcmusic.edu.cn/2026/0930/c551a62275/page.htm)
- [Geidai Global Art Catalog · Dutar](https://www.geidai.ac.jp/labs/koizumi/english/gcato/html-text/259.html)
- [新疆地区行政公署 · 多彩的新疆民族乐器](https://www.kashi.gov.cn/ksdqxzgs/c106706/202101/2589fab34117458a9d3f675cffea7a82.shtml)

## 复核来源

2026-12-19 编写时读过上列网页和以下资料：

- [Caltech · Uyghur culture presentation](https://tecto.caltech.edu/outreach/trips/GPS_TienShan2006/Presentations/uyghur_culture.ppt)
- [Wende Museum · Traditional Central Asian Musical Instruments](https://wendemuseum.org/traditional-central-asian-musical-instruments-from-the-collection-of-ian-price/)
- [UNESCO · Dutar structure reference](https://ich.unesco.org/doc/src/46297.pdf?v=1574432263)

---

## English summary

The Uyghur dutar is a two-stringed long-necked lute from Xinjiang. It has a pear-shaped or gourd-like wooden resonator, a paulownia soundboard with flower-like sound holes, tied frets, a small bridge and paired side tuning pegs. It is used for solo playing and to accompany Uyghur songs, dances and muqam. This model presents common structural features and regional options without copying one museum object.
