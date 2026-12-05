# 蒙古袍 · Deel

- 本民族名称：ᠳᠡᠪᠡᠯ（拼写待核实） / дээл / debel
- 民族：蒙古族
- 类别：服饰（放在展示衣架上；带骨骼的人物不在 MVP 范围内）

> 状态：v0.1 初稿。下面标注「待核实」的条目，在 1.0 之前要找到可靠出处。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 衣身 | 长及脚踝的宽大长袍，下摆宽 | `robe_body` |
| 衣襟 | 右衽：大襟从领口斜向穿戴者的右腋下，再沿右侧垂直到下摆，用盘扣系合 | `opening_trim`、`button_*` |
| 领 | 立领 | `collar` |
| 袖 | 长袖，袖口为马蹄形（马蹄袖），骑马时可放下护手 | `sleeve_*`、`cuff_*` |
| 腰带 | 长绸腰带，在腰间缠多圈，颜色鲜艳 | `sash`、`sash_tail_*` |
| 镶边 | 领口、衣襟、袖口、下摆镶彩色边 | `trim` 颜色区 |
| 靴 | 蒙古靴，靴尖上翘 | `boots` |

## 季节

- **夏**：单袍（terleg），轻薄、贴身（`summer` 时体形略小）。
- **春/秋**：夹袍。
- **冬**：毛皮里子的厚皮袍，领口、袖口、下摆、衣襟露出毛边（`winter` 时出现 `fur` 颜色区）。

## 地区与性别差异（待补）

蒙古袍的地区差异非常大，是以后 `region` 参数的重点：

- 喀尔喀、布里亚特、卫拉特（土尔扈特、和硕特等）、鄂尔多斯、察哈尔、巴尔虎等，在领形、肩部造型（例如布里亚特女袍的高耸泡肩）、开襟线、镶边纹样上都有区别。
- 男袍与女袍在颜色、腰带系法、配饰上也有不同；已婚女子的服饰与头饰往往更复杂。
- 帽子的样式更是一地一式，所以本版本暂不包含帽子。

以上需要考据后，再分别做成参数。

## 来源

- Wikipedia: Deel — <https://en.wikipedia.org/wiki/Deel_(clothing)>
- 维基百科：蒙古袍 — <https://zh.wikipedia.org/wiki/蒙古袍>
- 参考图片：待补

---

## English summary

The deel is the Mongolian long robe. It closes on the wearer's right side, with the front panel crossing from the collar to under the right arm and then straight down, fastened with knot buttons. It has a standing collar, long sleeves with hoof-shaped cuffs that can fold down over the hands when riding, contrasting trim, and a long silk sash wound around the waist. Summer deels are light and unlined; winter ones are lined with fur. Regional and gender variation is large and is planned as future params. The robe is shown on a display stand because rigged characters are out of MVP scope.
