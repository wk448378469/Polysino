# 维吾尔族艾捷克 · Uyghur aijieke / gijak

- 民族：维吾尔族
- 地区：新疆南疆、哈密和吐鲁番等地，常与木卡姆传统相关
- 类别：乐器 · 拉弦乐器

> 状态：v0.1，模型取刀郎艾捷克的结构逻辑，默认两根主奏弦和八根共鸣弦。不同地区和改良年代可见一至三根主奏弦、六至十二根共鸣弦，也有改良艾捷克取消共鸣弦而保留四根主弦的形制，因此本模型提供主弦和共鸣弦数量预设。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 共鸣箱 | 球形或半球形木制琴箱，常用桑木、枣木等硬木 | `resonator`、`body` 参数 |
| 琴面 | 木制或皮质发声面，面板可见 U 形音孔 | `skin`、`sound_holes` |
| 后部音孔 | 共鸣箱后壁可见圆形辅助音孔 | `rear_sound_hole` |
| 主奏弦 | 一至三根弦，右手用马尾弓擦奏 | `main_strings` |
| 共鸣弦 | 主奏弦之外的六至十二根钢丝弦，沿琴杆两侧共鸣 | `sympathetic_strings` |
| 琴桥 | 主奏弦和共鸣弦分别在面板上的主琴桥、导向琴桥得到支撑 | `bridge`、`sympathetic_bridge` |
| 琴枕 | 琴杆上端横向承托弦线，主弦和共鸣弦从这里分流 | `nut` |
| 弦轴 | 主弦使用琴头弦轴，共鸣弦使用琴杆两侧独立弦轴 | `tuning_pegs`、`sympathetic_pegs` |
| 尾部固定 | 主弦和共鸣弦在尾板及独立固定点起弦 | `tailpiece`、`tail_anchor` |
| 琴弓 | 刀郎形制常把马尾弓夹在主奏弦之间 | `bow_stick`、`bow_hair` |
| 内部支撑 | 琴面与琴箱之间有音柱或支撑件 | `sound_post` |

## 用途与文化语境

艾捷克是维吾尔族木卡姆和民间歌曲中的重要拉弦乐器，也见于乌孜别克族、塔吉克族等相关音乐传统。刀郎艾捷克、哈密艾捷克和现代改良形制在琴箱、主弦数量以及共鸣弦设置上有所不同。模型把这些差异写入参数，并把主弦、共鸣弦、琴桥、琴枕、弦轴和尾部固定点分成独立部件，方便结构检查和后续交互。

模型依据通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 来源

- [喀什地区行政公署 · 中国维吾尔十二木卡姆乐器简介](https://www.kashi.gov.cn/ksdqxzgs/c106706/202011/5acebe1c503b44cf9518e0bf1a2e23b7.shtml)
- [上海音乐学院东方乐器博物馆 · 哈密艾捷克](https://bowuguan.shcmusic.edu.cn/2022/0425/c549a39512/pagem.htm)
- [中国非物质文化遗产网 · 新疆音乐：维吾尔族乐器](https://www.ihchina.cn/art/detail/id/11167.html)
- [人民网 · 维吾尔族独特的民间乐器：艾捷克和多朗艾捷克](https://sh.people.com.cn/n2/2020/0817/c134768-34232339.html)
- [Hartenberger World Musical Instrument Collection · Uyghur Khomul Ghijeck](https://wmic.net/uyghur-khomul-ghijeck/)

## English summary

The Uyghur aijieke, or gijak, is a bowed lute used in Uyghur muqam and regional folk ensembles. This model follows a Dolan-style structure with two melody strings and eight sympathetic strings by default, while exposing one-to-three melody strings and six-to-twelve sympathetic strings as variants. The rounded resonator has a skin sound table, U-shaped front sound holes, a rear sound hole and a sound post. The bow passes between the melody strings, and every string is routed across a bridge and nut to visible pegs and tail anchors.
