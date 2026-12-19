# 热瓦普 · Rawap

- 本民族名称：راۋاپ（汉语称「热瓦普」「热瓦甫」）
- 民族：维吾尔族；乌孜别克族、塔吉克族也有同源而形制不同的乐器
- 类别：乐器 · 弹拨乐器

> 状态：v0.1，形制读过原文，并与开放授权照片对照；全长数字见于搜索摘录。

## 形制要点（建模依据）

这里做的是喀什热瓦普。

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 全长约 130 厘米 | `length`，默认 1.30 m；音箱尺寸按照片比例推定 |
| 音箱 | 半球形，整块桑木挖成，蒙羊皮或驴皮 | `bowl`、`skin` |
| 弯角 | 琴杆与音箱连接处两侧各一只 | `horns` |
| 琴杆 | 细长，缠二十八个丝弦品位 | `neck`、`frets`（28 道） |
| 弦槽 | 文献说向后呈直角弯曲 | `pegbox`，默认后弯，可改平直 |
| 琴弦 | 一根主奏弦，四至六根共鸣弦，钢丝弦 | `main_string`、`sympathetic_strings` |
| 装饰 | 琴杆、音箱镶驼骨、贝壳 | `neck_inlay`、`horn_inlay`；图案是自拟的 |

## 容易做错的地方

- 弯角在琴杆根部，弯向音箱一侧；不是琴头上的装饰。
- 音箱很小，琴杆很长，比例不要做成吉他。
- 20 世纪 50 年代的改良热瓦普音箱较大、用铜品、没有共鸣弦，是另一种形制，这里没有做。

## 用途与礼俗

- 演奏时琴横在胸前，右手腕部夹住音箱，用拨子弹主奏弦。
- 用于独奏、合奏、歌舞伴奏和说唱。清代宫廷的回部乐中已有这种乐器。

## 来源

- 百度百科：热瓦普 — <https://baike.baidu.com/item/%E7%83%AD%E7%93%A6%E6%99%AE/499328>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-front.jpg` | 热瓦普正面全貌 | Jo Dusepo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Rawap.jpg) |
| `refs/02-player-with-dap.jpg` | 弹热瓦普的艺人，身旁有一面手鼓 | Sraperfecta Audrey | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E4%B8%80%E4%B8%AA%E6%96%B0%E7%96%86%E7%BB%B4%E5%90%BE%E5%B0%94%E6%97%8F%E5%A4%A7%E5%8F%94%E6%AD%A3%E5%9C%A8%E5%BC%B9%E5%A5%8F%E7%83%AD%E7%93%A6%E7%94%AB.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 洪啸音乐教育工作站：热瓦普（音箱、弯角、品位、弦制；页面上的尺寸数字缺失） — <https://2004.hongxiao.com/YQKU/141REWAPU.HTM>
- 维基百科（英文）：Rawap（维吾尔文写法） — <https://en.wikipedia.org/wiki/Rawap>

分歧：文献说弦槽向后弯成直角，而参考照片里的弦槽看上去是平直的，所以两种都能选。

---

## English summary

The rawap modeled here is the Kashgar form, about 130 cm long. Its small half-round bowl is carved from one block of mulberry and faced with goat or donkey skin. Two curved horns stand at the root of a long, slender neck with 28 tied frets. One steel string carries the melody and four to six more ring in sympathy. The neck and horns are inlaid with camel bone and shell. Written descriptions have the peg box bent back at a right angle, while the reference photograph appears to show a straight one, so both can be chosen. The size of the bowl and the inlay pattern are inferred.
