# 蒙古刀 · Mongolian knife set

- 本民族名称：ᠬᠢᠲᠤᠭ᠎ᠠ（传统蒙古文），意为「刀」
- 民族：蒙古族
- 类别：工具 · 佩饰

> 状态：v0.3，2026-12-23 按三套馆藏实物的照片和尺寸重做：刀鞘改为细长直筒、平底，刀柄与鞘等宽，挂牌和火镰也重做。资料另经过一轮联网复核（见文末「复核来源」）。仍标「待核实」「待补」的条目还没有可靠结论。

## 为什么做成「整套」

只看刀身，很多民族的刀都差不多；刀筷同鞘的刀套，在满族、汉族、藏族里也有。蒙古刀最有辨识度的是**刀筷鞘和火镰配成的整套佩饰**：

1. 刀和一双筷子插在**同一个刀鞘**里；
2. 配一个**火镰**（皮夹子底边镶钢条，用来打火石取火）；刀鞘和火镰**各有一块腰带挂牌，各用一条长链**垂下来，不是火镰挂在刀鞘上；
3. 鞘口、鞘箍、鞘尖等处用银饰装点；
4. 佩挂位置各地不同：内蒙古多见同挂在腰带右侧，或左刀右火镰；蒙古国常见骑马时别在腰带里或背后，进屋后挂在身侧。

所以模型以佩挂状态（刀尖朝下）建模：顶上两块挂牌，皮襻套在腰带上，下面两条长链（或丝绳）分别垂着刀鞘和火镰。

## 与其他民族刀具的区分

以后加入其他民族的刀时，**每个传统各做一个独立资产**，共用 `@polysino/core` 里的 `bladeOutline()` 刀身轮廓工具，但刀鞘、配件、佩挂方式各自建模：

| 资产（计划） | 主要区别（初步资料，做这些资产时再深入考据） |
|---|---|
| `mongolian-knife` | 刀、筷同鞘，配火镰，银饰，佩在腰侧 |
| `tibetan-knife` | 有长刀（近 1 米）、短刀（约 40 厘米）、小刀（十几厘米），日常多用短刀小刀；康区、安多常在金属鞘上镶珊瑚、绿松石，拉孜一带偏素面全金属鞘；多横插或斜插在腰带上 |
| `yengisar-knife`（英吉沙小刀，维吾尔族） | 刀柄镶嵌彩色材料，刀尖锐利，多为单刀 |
| `baoan-knife`（保安腰刀） | 刀柄用钢、铜、牛角层叠铆嵌（「什样锦」），刀鞘多为包铜木鞘；刀身折叠锻打出花纹，常刻「一把手」图案；名品有「波日季」「什样锦」「折花刀」「一刀线」等 |

不做成一个刀、再加一个「民族」下拉框的形式，避免把不同文化压成同一样东西的换皮。

## 形制要点（建模依据）

| 部位 | 模型里的处理 |
|---|---|
| 尺寸：大都会一套连鞘全长 29.8 厘米，刀不连鞘 25.7 厘米，筷子 26 厘米；蒙古国历史博物馆一套连挂件高 52.3 厘米 | `length` 默认 0.30 米；连挂牌高约 0.53 米 |
| 刀鞘：细长直筒，从口到底几乎一样宽，鞘底是平的，不是尖的；鞘口敞开，刀和筷子并排插进去 | `sheath`（真正中空） |
| 银饰件：鞘的下部近一半包錾花银皮，鞘口一截银箍，中间两道细箍，侧面有挂环 | `sheath_chape`、`sheath_mouth`、`sheath_bands`、`sheath_ring`；`fittings`：`silver` / `plain` |
| 刀柄：直而细，和鞘差不多齐平，下端插进鞘口；木、角、骨质，柄头包银 | `handle`、`ferrule`、`pommel` |
| 刀身：窄长，单刃，背直，近刀尖处收 | 仅在 `knife: halfDrawn` 时显示 |
| 筷子：骨、木或象牙，比刀柄略低 | `chopsticks` |
| 腰带挂牌：皮襻、心形小牌、合页、带长孔的椭圆牌，嵌珊瑚 | `knife_hanger_*`、`pouch_hanger_*` |
| 挂法：长银链；或丝绳，打结、穿绿珠、坠一对长流苏 | `hanging`：`chain` / `cord` |
| 火镰：扁皮夹，底边镶一条弧形钢，正面嵌珊瑚和绿松石；里面装火石和火绒 | `flintSteel` |

以下是估计：鞘的厚度、挂牌厚度、链环大小、火镰尺寸（按冬宫照片里和刀的比例推算，约宽 7 厘米），以及錾花的具体纹样。冬宫那件弧边是白色的，材质没有说明，模型统一按钢条处理。

刀身长度、鞘的装饰纹样各地差异很大：蒙古国苏赫巴托省的「达里冈嘎」银工以镂空卷草、游龙著称；内蒙古巴彦淖尔的乌拉特铜银器工艺讲究錾花点蓝；阿拉善有驼骨彩绘、浮雕刀鞘。（原稿举的「阿巴嘎旗」没有找到独立成派的文献，已删去。）

## 礼俗

- 吃手把肉时用蒙古刀割肉；用刀时刀刃朝向自己，不朝向别人。
- 递刀时刀柄朝向对方。
- 不用刀拨火，不在火边削砍（敬火禁忌，见火撑子资产）。
- 蒙古刀也是常见的礼物和成年男子的佩饰。

## 来源

- [中国民族博物馆 · 鄂尔多斯部蒙古族服饰考析](https://www.cnmuseum.com/cn/category/2509/0258-1.htm)，文中记述鄂尔多斯男子腰带右挂刀、左挂火镰的佩法。模型采用另一种并挂构图。
- [大都会艺术博物馆 · 刀、鞘、筷子与腰带挂环](https://www.metmuseum.org/art/collection/search/31578)，馆方将藏品 36.25.988a–d 的文化归属列为中国满洲地区或蒙古，年代约 1750–1900 年，材质有钢、木、乌木、象牙、银、铜、皮革和珊瑚。尺寸取自馆方开放数据。
- [蒙古国历史博物馆展品 · 蒙古展网上图录](https://www.asianart.com/mongolia/3.html)，说明两块挂牌各垂一条长银链；餐具不用时插在腰带褶里，火镰戴在背后；鞘口有一道银环锁住刀筷，骑马时不会掉出来（模型没有做这道锁环）。


## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-set-met.jpg` | 刀、鞘、筷子与腰带挂环（大都会艺术博物馆藏） | 见来源页 | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Knife_with_Sheath,_Chopsticks_and_Belt_Loop_MET_36.25.988a-d_002july2014.jpg) |
| `refs/02-set-met-drawn.jpg` | 同一套，刀出鞘 | 见来源页 | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Knife_with_Sheath,_Chopsticks_and_Belt_Loop_MET_36.25.988a-d_003july2014.jpg) |
| `refs/03-set-helsinki.jpg` | 刀与筷子（赫尔辛基文化博物馆藏） | Daderot | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Knife_and_chopsticks,_Mongolia_-_Museum_of_Cultures_(Helsinki)_-_DSC05027.JPG) |
| `refs/04-belt-hermitage.jpg` | 腰带上的火镰、刀和筷子（冬宫博物馆藏） | Netelo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Hermitage_hall_365_-_13.jpg) |
| `refs/05-abaga-1930s.jpg` | 阿巴嘎旗牧民用蒙古刀割羊肉（旧照） | 亜東印画協会 | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:%E4%BA%9C%E6%9D%B1%E5%8D%B0%E7%94%BB%E8%BC%AF_06_083_%22%E7%BE%8A%E3%81%AE%E6%96%99%E7%90%86%EF%BC%88%E9%98%BF%E5%B7%B4%E5%98%8E%E7%8E%8B%E5%BA%9C%EF%BC%89%22.jpg) |

## 复核来源

2026-12-08 对本文做过一轮联网复核，并与百度百科对照：原标「待核实」的条目，证实的去掉了标记，有出入的按来源改正，说法不一的并列写出。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- en.wiktionary.org — <https://en.wiktionary.org/wiki/%D1%85%D1%83%D1%82%D0%B3%D0%B0>
- mn.wiktionary.org — <https://mn.wiktionary.org/wiki/%D1%85%D1%83%D1%82%D0%B3%D0%B0>
- A shepherd's set from Mongolia - Muzeum Azji i Pacyfiku (Warsaw, MAiP  — <https://muzeumazji.pl/en/obiekt-miesiaca/a-shepherds-set-from-mongolia/>
- ORNAMENTS FOR A GIANT - Museum of Mongolian History, Ulaanbaatar (via  — <https://www.asianart.com/mongolia/3.html>
- mn.wikipedia.org — <https://mn.wikipedia.org/wiki/%D0%AD%D1%80_%D1%85%D2%AF%D0%BD%D0%B8%D0%B9_%D0%B3%D0%BE%D1%91%D0%BB>
- 藏族金属锻造技艺（藏刀锻制技艺） - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14522/>
- 藏刀 - 维基百科 — <https://zh.wikipedia.org/zh-cn/%E8%97%8F%E5%88%80>
- 康巴藏族服饰文化 - 中国西藏新闻网 — <https://www.xzxw.com/fy/2015-05/14/content_1551660.html>
- 维吾尔族传统小刀制作技艺 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14526.html>
- 维吾尔族传统小刀制作技艺 - 维基百科 — <https://zh.wikipedia.org/zh-cn/%E7%BB%B4%E5%90%BE%E5%B0%94%E6%97%8F%E4%BC%A0%E7%BB%9F%E5%B0%8F%E5%88%80%E5%88%B6%E4%BD%9C%E6%8A%80%E8%89%BA>
- 英吉沙小刀制作技术规范 - 英吉沙县人民政府 — <http://www.yjs.gov.cn/yjs/c106930/202409/0e3d0fd3d6ff493186001ec40637a4a9/files/%E8%8B%B1%E5%90%89%E6%B2%99%E5%B0%8F%E5%88%80%E5%88%B6%E4%BD%9C%E6%8A%80%E6%9C%AF%E8%A7%84%E8%8C%83%EF%BC%88%E7%A1%AE%E5%AE%9A%E7%A8%BF%EF%BC%89.pdf>
- 保安族腰刀锻制技艺 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14340/>
- 刀锋上的传承：甘肃保安族神秘的腰刀文化 - 中国非物质文化遗产网 — <https://www.ihchina.cn/news_1_details/10332.html>
- “穿越古今·文物亦生动”⑧：《保安族腰刀》 - 布鲁塞尔中国文化中心 / 上海博物馆 — <https://www.cccbrussels.be/zh-hans/%E6%96%B0%E9%97%BB/%E7%A9%BF%E8%B6%8A%E5%8F%A4%E4%BB%8A%C2%B7%E6%96%87%E7%89%A9%E4%BA%A6%E7%94%9F%E5%8A%A8%E2%91%A7%EF%BC%9A%E3%80%8A%E4%BF%9D%E5%AE%89%E6%97%8F%E8%85%B0%E5%88%80%E3%80%8B.html>
- 百度百科：蒙古刀 — <https://baike.baidu.com/item/%E8%92%99%E5%8F%A4%E5%88%80/3700761>

---

## English summary

Knife-and-chopstick sheaths also exist among the Manchu, Han and Tibetans. What makes the Mongolian set distinctive is the ensemble: the knife-and-chopstick sheath together with a fire steel (a leather pouch with a steel striker), each hanging from its own silver mount on the sash by a long chain or a silk cord. The asset models that ensemble, hanging tip down. Proportions follow museum sets: a slim, straight, flat-footed sheath and a knife 29.8 cm long when sheathed. Other groups' knives (Tibetan, Yengisar, Bao'an and more) will each be their own asset sharing only the `bladeOutline()` helper, never one knife with an "ethnic group" dropdown. Hand a knife over handle first, never point the blade at anyone, and never poke the fire with it.
