# 哈萨克族库布孜 · Kazakh kobyz

- 民族：哈萨克族
- 地区：新疆伊犁哈萨克自治州、昌吉回族自治州、巴里坤等哈萨克族聚居区
- 类别：乐器 · 拉弦乐器

> 状态：v0.1，模型取新疆哈萨克族两弦库布孜的结构性表达。不同地区和历史形制可见两弦或三弦、不同弦轴数量以及不同琴体比例，模型保留这些差异的参数入口。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 琴体 | 整木挖制，常呈勺形或圆腹，上部敞开、下部形成共鸣箱 | `resonator`、`opening`、`opening_rim` |
| 蒙皮 | 下部蒙骆驼羔皮或羊皮，皮面承担发声作用 | `skin` |
| 琴弦 | 常见两股马尾弦，也有三弦等地方或历史形制 | `strings`，默认两弦 |
| 琴马 | 置于皮面上的木制或骨制琴马 | `bridge` |
| 琴杆与弦枕 | 细长无品琴杆，琴头下设弦枕 | `neck`、`nut` |
| 弦轴 | 琴头两侧设弦轴，部分传统形制可见三个弦轴 | `tuning_pegs`，支持两轴和三轴 |
| 琴弓 | 木弓杆配马尾弓毛，从琴弦外侧拉奏 | `bow_stick`、`bow_hair` |

## 用途与文化语境

库布孜是哈萨克族古老的拉弦乐器，流传于新疆多个哈萨克族聚居区，也用于节日独奏和乐队。它与哈萨克族的历史叙事、民间音乐和仪式传统相连。哈萨克族库布孜制作技艺、演奏技艺和库布孜曲于 2011 年列入第三批国家级非物质文化遗产代表性项目名录。

模型依据通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 来源

- [中国非物质文化遗产网 · 哈萨克族库布孜](https://www.ihchina.cn/art/detail/id/12791.html)
- [上海音乐学院东方乐器博物馆 · 库布孜](https://xxgk.shcmusic.edu.cn/2020/0611/c914a18309/page.htm)
- [哈萨克斯坦国家博物馆 · Kobyz](https://www.nmrk.kz/en/structure/scientific-activity/national-list/643/)
- [新疆地区行政公署 · 多彩的新疆民族乐器](https://www.kashi.gov.cn/ksdqxzgs/c106706/202101/2589fab34117458a9d3f675cffea7a82.shtml)

## 复核来源

2026-12-19 编写时读过上列网页和以下资料：

- [哈萨克斯坦国家中央博物馆 · The kobyz](https://e-museum.kz/en/model-3d/69693b47a2bb59d61-en/)
- [上海音乐学院东方乐器博物馆 · 新疆传统乐器捐赠](https://bowuguan.shcmusic.edu.cn/2026/0930/c551a62275/page.htm)
- [UNESCO · Art of crafting and playing Kobyz](https://ich.unesco.org/en/RL/art-of-crafting-and-playing-kobyz-02329)

---

## English summary

The Kazakh kobyz is an old bowed lute from Kazakh communities in Xinjiang and Central Asia. It is carved in a spoon-like form, with an open upper chamber and a lower skin sound table. The default model has two horsehair strings, a bridge, a fretless neck, a nut, two tuning pegs and a separate horsehair bow. Regional and historical forms vary, so the model exposes a rounded body and three-peg variant without copying one museum object.
