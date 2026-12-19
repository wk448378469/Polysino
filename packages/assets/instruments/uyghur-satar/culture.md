# 维吾尔族萨塔尔 · Uyghur satar

- 民族：维吾尔族
- 地区：新疆维吾尔自治区，尤其与木卡姆传统相关的地区
- 类别：乐器 · 拉弦乐器

> 状态：v0.1，模型采用一根主奏弦加十二根共鸣弦的常见博物馆与演奏资料形制，同时保留九根共鸣弦变体。不同地区、年代和资料会记录九至十三根共鸣弦，主弦数量也有二至三根的历史或地方记述，因此本模型表达结构逻辑，不复刻某一件馆藏。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 共鸣箱 | 长颈、梨形或长瓢形木制琴体，背部可用桑木，面板较薄 | `resonator`、`soundboard`、`body` 参数 |
| 音孔 | 面板上部常见两个弯月形音孔 | `sound_holes` |
| 主奏弦 | 一根主弦，使用提琴式弓演奏 | `main_string`、`bow_stick`、`bow_hair` |
| 共鸣弦 | 常见九至十三根，与主弦平行并在琴桥附近得到支撑 | `sympathetic_strings`、`sympathetic_bridge` |
| 琴桥 | 主弦使用主琴桥，共鸣弦使用较低的导向琴桥 | `bridge`、`sympathetic_bridge` |
| 琴枕 | 琴杆与琴头交界处横向承托所有弦线 | `nut` |
| 弦轴 | 琴头正面或侧面可见十至十四个弦轴 | `tuning_pegs`，默认十三个 |
| 尾部固定 | 主弦和共鸣弦在琴尾共同进入尾板，并由独立的小固定点分隔 | `tailpiece`、`tail_anchor` |
| 品位 | 资料中常见十八个琴杆品位，主弦沿琴杆发音 | `frets` |

## 用途与文化语境

萨塔尔是维吾尔族木卡姆传统的重要拉弦乐器，常由演奏者用弓拉奏主弦，同时让共鸣弦产生持续的音响色彩。模型把共鸣弦导向琴桥、琴枕、弦轴和尾部固定点单独做成可检查的结构件，避免只把多根线条悬空放在琴体上。

模型依据通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 来源

- [上海音乐学院东方乐器博物馆 · 萨塔尔](https://bowuguan.shcmusic.edu.cn/2026/0930/c551a62275/page.htm)
- [喀什市人民政府 · 中国维吾尔族十二木卡姆乐器](https://www.kashi.gov.cn/ksdqxzgs/c106706/202011/5acebe1c503b44cf9518e0bf1a2e23b7.shtml)
- [Wende Museum · Traditional Central Asian Musical Instruments](https://wendemuseum.org/traditional-central-asian-musical-instruments-from-the-collection-of-ian-price/)
- [Smithsonian Folkways · Central Asian Music](https://folkways-media.si.edu/docs/folkways/artwork/SFW40529.pdf#page=43)

## English summary

The Uyghur satar is a long-necked bowed lute associated with Uyghur muqam. This model uses one melodic string and twelve sympathetic strings by default, with a nine-string variant. The main and sympathetic strings have separate bridge supports, then pass over a shared nut to thirteen tuning pegs and terminate at a shared tailpiece with individual tail anchors. The geometry is a structural interpretation of common references and does not reproduce one museum object.
