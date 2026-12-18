# 哈萨克族冬不拉 · Kazakh dombra

- 民族：哈萨克族（中国新疆伊犁、阿勒泰等地，以及哈萨克斯坦等地）
- 类别：乐器 · 弹拨乐器

> 状态：v0.1，模型表现两弦、长琴杆、系弦品、面板琴桥和琴头弦轴等结构。冬不拉在不同地区、年代和制作者手中有梨形、椭圆形等差异，本模型取适合展示结构的简化形制。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 音箱 | 梨形或椭圆形木制音箱，连接长琴杆 | `soundbox`、`soundboard`，`body` 参数 |
| 琴弦 | 两根弦，传统可用羊肠弦，现代常见尼龙或金属弦 | `strings`，每根弦从尾部经过琴桥、琴枕连接到对应弦轴 |
| 琴桥 | 面板上的小木琴桥 | `bridge` |
| 品位 | 常见七到九个以上的系弦品，也有不同制式 | `frets`，默认九个系弦品 |
| 琴头 | 琴头有两个弦轴 | `pegbox`、`tuning_pegs` |

## 用途与文化语境

冬不拉用于独奏、冬不拉曲（küi）和弹唱。联合国教科文组织将“哈萨克传统冬不拉曲艺术”列入人类非物质文化遗产代表作名录，冬不拉曲以两弦、梨形或近似梨形的长颈弹拨琴演奏。

模型依据通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 来源

- [UNESCO · Kazakh traditional art of dombra kuy](https://ich.unesco.org/en/RL/kazakh-traditional-art-of-dombra-kuy-00996)
- [哈萨克斯坦驻斯特拉斯堡外交代表处 · Historical and Background Information on the Dombra](https://www.gov.kz/org/mfa-strasbourg/press/article/details/237792?lang=en)
- [中国国家民族事务委员会 · 哈萨克族风俗习惯](https://www.neac.gov.cn/seac/ztzl/hskz/fsxg.shtml)

## 复核来源

2026-12-19 编写时读过上列网页原文和以下资料：

- 哈萨克斯坦驻伦敦外交代表处 · Music — <https://www.gov.kz/org/mfa-london/press/article/details/8515?lang=en>
- Hartenberger World Musical Instrument Collection · Kazakhstan Dombra — <https://wmic.net/kazakhstan-dombra/>

---

## English summary

The dombra is a two-stringed Kazakh plucked lute with a long neck, a pear-shaped or oval wooden soundbox, tied frets, a small bridge and two tuning pegs. It is used for solo kui performance and singing. Regional and historical forms vary, so this model presents a readable structural interpretation rather than a copy of one instrument.
