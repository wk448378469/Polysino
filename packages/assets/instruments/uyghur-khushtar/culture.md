# 维吾尔族胡西塔尔 · Uyghur khushtar

- 民族：维吾尔族
- 地区：新疆维吾尔自治区，常见于乌鲁木齐、吐鲁番及维吾尔民族乐队
- 类别：乐器 · 拉弦乐器

> 状态：v0.1，模型取现代胡西塔尔的四根主奏弦加七根共鸣弦结构，同时提供两根主弦、十一根共鸣弦和取消共鸣弦的变体。胡西塔尔由艾西塔尔、艾捷克等传统弓弦系统改良而来，资料之间存在不同年代与生产形制，本模型表达通用结构逻辑。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 共鸣箱 | 半梨形或瓢形，背板可由桑木、杏木板条拼粘 | `resonator`、`body` 参数 |
| 面板 | 鱼鳞松或薄木面板，中部两侧有对称巴尔丹形音孔 | `soundboard`、`sound_holes` |
| 琴颈 | 短琴颈，正面粘有硬木指板 | `neck`、`fingerboard` |
| 主奏弦 | 常见四根小提琴弦，部分形制为两根 | `main_strings` |
| 共鸣弦 | 常见七根钢丝弦，早期形制可见十一根，改良琴可能取消 | `sympathetic_strings`、`sympathetic_pegs` |
| 琴桥 | 主弦与共鸣弦各有独立支撑，主弦琴桥位于面板中部 | `bridge`、`sympathetic_bridge` |
| 琴枕 | 琴头下端横向承托主弦与共鸣弦，弦路在此分流 | `nut` |
| 弦轴 | 琴头左右四个主弦轴，琴颈侧面设置共鸣弦弦轴 | `tuning_pegs`、`sympathetic_pegs` |
| 尾部固定 | 主弦在系弦板固定，共鸣弦在琴底独立固定 | `tailpiece`、`tail_anchor` |
| 琴弓 | 使用小提琴弓，沿主弦外侧拉奏 | `bow_stick`、`bow_hair` |
| 支架 | 琴底有人字形活动支架，演奏时置于左腿 | `leg_support` |

## 用途与文化语境

胡西塔尔是维吾尔族弓弦乐器，用于独奏、器乐合奏、民歌和木卡姆伴奏。演奏时琴体直立，左手在指板上按弦，右手使用提琴弓。模型把主弦和共鸣弦分成独立路由，分别连接琴桥、琴枕、弦轴和尾部固定点，并加入底部支架来表现实际演奏姿态。

模型依据通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 来源

- [喀什地区行政公署 · 中国维吾尔十二木卡姆乐器简介](https://www.kashi.gov.cn/ksdqxzgs/c106706/202011/5acebe1c503b44cf9518e0bf1a2e23b7.shtml)
- [Ilham Tohti Institute · 维吾尔民族乐器—胡西它尔](https://uyghurbiz.org/%E7%BB%B4%E5%90%BE%E5%B0%94%E6%B0%91%E6%97%8F%E4%B9%90%E5%99%A8-%E8%83%A1%E8%A5%BF%E5%AE%83%E5%B0%94-2/)
- [国家文化记忆库 · 高音胡西塔尔](https://tcmb.culture.tw/zh-tw/detail?id=17120010771&indexCode=MOCCOLLECTIONS)
- [Hartenberger World Musical Instrument Collection · Uyghur Khushtar](https://wmic.net/uyghur-khushtar/)

## English summary

The Uyghur khushtar is a modernized bowed lute with a half-pear body, an arched thin top, paired baldan-shaped sound holes, a short neck and a skylark-style head. The default model has four melody strings and seven sympathetic strings. It also provides two-string, eleven-sympathetic-string and no-sympathetic-string variants. Main and sympathetic strings have separate bridges, peg banks and tail anchors, and a Y-shaped support represents the upright playing posture.
