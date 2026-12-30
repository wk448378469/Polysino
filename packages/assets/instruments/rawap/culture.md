# 热瓦普 · Rawap

- 本民族名称：راۋاپ（汉语称「热瓦普」「热瓦甫」）
- 民族：维吾尔族；乌孜别克族、塔吉克族也有同源而形制不同的乐器
- 类别：乐器 · 弹拨乐器

> 状态：2026-12-30 照琴行照片改了弯角和琴杆的骨饰；2026-12-23 按两张开放授权照片的比例重做琴身、弯角和弦轴，默认全长改为 100 厘米。

## 形制要点（建模依据）

这里做的是喀什热瓦普。

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 几种说法并存：民间喀什热瓦普全长 130 厘米；常用琴全长 80–90 厘米；改良琴 90–100 厘米、面宽 18 厘米。参考照片里面径约占全长的 0.175 | `length`，默认 1.00 m，面径 18 cm；加长时主要加长琴杆 |
| 音箱 | 半球形，整块桑木挖成，蒙羊皮或驴皮 | `bowl`、`skin` |
| 弯角 | 琴杆与音箱连接处两侧各一只，是用平板削成的月牙，先向外伸，再弯回音箱一侧 | `horns` |
| 琴杆 | 细长，缠二十八个丝弦品位 | `neck`、`frets`（28 道） |
| 弦槽 | 文献说向后呈直角弯曲 | `pegbox`，默认后弯，可改平直 |
| 导弦支点 | 参考照片看不清弦槽内的支撑细节 | 后弯款用一根横杆 `string_guide` 托住琴弦的第二处转折，位置和形状为建模推定 |
| 弦轴 | T 形，穿过弦槽两壁；五弦的琴左三右二，七弦的左四右三 | `pegs`；弦绕在槽内的轴上 |
| 琴弦 | 一根主奏弦，四至六根共鸣弦，钢丝弦 | `main_string`、`sympathetic_strings` |
| 装饰 | 琴杆、音箱镶驼骨、贝壳。`refs/03` 里的四把，弯角正面都贴整片白色骨板，用黑线分格、点黑点，三把的琴杆两边镶白边；`refs/02` 的弯角也是浅色 | `horn_facing`、`horn_inlay`、`neck_edge`、`neck_inlay`；琴杆中间的菱形是自拟的，黑点没有做 |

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
| `refs/03-kashgar-instrument-shop.jpg` | 喀什的琴行，2008 年；左边挂着四把热瓦普 | Lukas Bergstrom | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Musical_instrument_store_in_Kashgar_2008-06-01.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 洪啸音乐教育工作站：热瓦普（音箱、弯角、品位、弦制；页面上的尺寸数字缺失） — <https://2004.hongxiao.com/YQKU/141REWAPU.HTM>
- 维基百科（英文）：Rawap（维吾尔文写法） — <https://en.wikipedia.org/wiki/Rawap>

2026-12-23 又读过：

- 中亚研究网：中亚的热瓦普乐器（全长、面宽、弯角、弦轴） — <http://euroasia.cssn.cn/zyyjw/zyyj/zhyj/zyshwh/201108/t20110801_1875578.shtml>
- 中音在线：热瓦普（全长 80–90 厘米一说、T 形弦轴） — <http://www.musiceol.com/news/html/2011-7/20117281891396190163.html>

分歧：

- 文献说弦槽向后弯成直角，艺人手中的琴（`refs/02`）正是这样；`refs/01` 正面拍摄，弦槽看上去平直。两种都能选。
- 全长 130 厘米与照片比例、多数实物数字不合。中音在线说的 80–90 厘米，原文混在一段描述无品琴的文字里，可能指塔吉克族的热布普，只作旁证。

---

## English summary

The rawap modeled here is the Kashgar form, about a meter long, although some descriptions give 130 cm. Its small half-round bowl is carved from one block of mulberry and faced with goat or donkey skin. Two crescent horns, sawn from flat boards, stand at the root of a long, slender neck with 28 tied frets. One steel string carries the melody and four to six more ring in sympathy. The neck and horns are inlaid with camel bone and shell. The horns are faced with bone and divided by black lines, as on four lutes hanging in a Kashgar shop. Written descriptions have the peg box bent back at a right angle, as on the lute played in one reference photograph, while the other appears to show a straight one, so both can be chosen. The proportions follow the photographs, and the diamonds on the neck are invented.
