# 蒙古刀 · Mongolian knife set

- 本民族名称：ᠬᠤᠲᠤᠭ᠎ᠠ（拼写待核实） / хутга / khutga（刀）；筷子 савх；火镰 хэт / khet
- 民族：蒙古族
- 类别：工具 · 佩饰

> 状态：v0.1 初稿。下面标注「待核实」的条目，在 1.0 之前要找到可靠出处。

## 为什么做成「整套」

只看刀身，很多民族的刀都差不多。蒙古刀最有辨识度的是**整套佩挂方式**：

1. 刀和一双筷子插在**同一个刀鞘**里；
2. 刀鞘旁边用链子挂着**火镰**（皮夹子底边镶钢条，用来打火石取火）；
3. 鞘口、鞘箍、鞘尖等处用银饰装点；
4. 整套用绸带或链子挂在腰带上，佩在身侧。

所以模型以佩挂状态（刀尖朝下）建模，三样东西是一个资产。

## 与其他民族刀具的区分

以后加入其他民族的刀时，**每个传统各做一个独立资产**，共用 `@polysino/core` 里的 `bladeOutline()` 刀身轮廓工具，但刀鞘、配件、佩挂方式各自建模：

| 资产（计划） | 主要区别（待考据） |
|---|---|
| `mongolian-knife` | 刀、筷同鞘，配火镰，银饰，佩在腰侧 |
| `tibetan-knife` | 刀身多较长，鞘上镶珊瑚、绿松石，横插或斜插在腰带上 |
| `yengisar-knife`（英吉沙小刀，维吾尔族） | 刀柄镶嵌彩色材料，刀尖锐利，多为单刀 |
| `baoan-knife`（保安腰刀） | 刀柄、刀鞘形制独特，刀身常有纹饰（「一道清」等，待核实） |

不做成一个刀、再加一个「民族」下拉框的形式，避免把不同文化压成同一样东西的换皮。

## 形制要点（建模依据）

| 部位 | 模型里的处理 |
|---|---|
| 刀鞘（木或皮，扁椭圆截面，宽到能并排放下刀和筷子） | `sheath` |
| 银饰件：鞘口、鞘箍、鞘尖、正面饰牌 | `fittings`：`silver` / `plain` |
| 刀柄（木、角、骨）与银护手、柄头 | `handle`、`bolster`、`pommel` |
| 刀身（单刃，背直，近刀尖处收） | 仅在 `knife: halfDrawn` 时显示 |
| 筷子（骨、木、象牙，顶端包银） | `chopsticks` |
| 火镰：皮夹子、钢条、银饰片、挂链 | `flintSteel` |

刀身长度、鞘的装饰纹样，各地差异很大（例如阿巴嘎旗、蒙古国制作的刀，待考据）。

## 礼俗

- 吃手把肉时用蒙古刀割肉；用刀时刀刃朝向自己，不朝向别人（待核实）。
- 递刀时刀柄朝向对方。
- 不用刀拨火，不在火边削砍（敬火禁忌，见火撑子资产）。
- 蒙古刀也是常见的礼物和成年男子的佩饰。

## 来源

- 维基百科：蒙古刀 — 待补
- 参考图片：待补

---

## English summary

What makes the Mongolian knife distinctive is the whole set as it is worn: the knife and a pair of chopsticks share one sheath, a fire steel (khet, a leather pouch with a steel striker) hangs beside it on a chain, everything is decorated with silver, and the set hangs from the belt. The asset therefore models the ensemble, hanging tip down. Other groups' knives (Tibetan, Yengisar, Bao'an and more) will each be their own asset sharing only the `bladeOutline()` helper, never one knife with an "ethnic group" dropdown. Hand a knife over handle first, never point the blade at anyone, and never poke the fire with it.
