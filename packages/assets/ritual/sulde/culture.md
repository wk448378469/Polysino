# 苏力德 · Sülde

- 本民族名称：ᠰᠦᠯᠳᠡ（传统蒙古文），含义与「灵魂、精神、威力」有关
- 民族：蒙古族
- 类别：宗教礼俗 · **神圣之物**

> 状态：模型 v0.2，2026-12-23 按乌兰巴托供奉处和国家仪式的两张照片、国家非遗网和制作者的说明重做；文字已经过一轮联网复核（见文末「复核记录」）。仍标「待核实」「待补」的条目还没有可靠结论。

## 形制要点（建模依据）

- 国家非遗网列出四个部分：矛（顶尖）、托盘、马鬃缨子和旗杆。
- 顶尖（`tip`）：黑苏力德多为细长的单矛；三叉、叉尖作火焰形的，见于白缨的苏力德照片。呼和浩特一位制作者的小苏力德，矛尖长 39 厘米、宽 3.9 厘米，模型的单矛用这个尺寸。
- 托盘（`disc`）：矛头下面的金属圆盖，边上有鎏金花饰，马鬃从盖下垂出。
- 缨子（`horsehair`）：必须用公马的顶鬃，浓密直垂，末端参差，不向外撑开。
- 皮条（`straps`）：成吉思汗陵添缨时用山羊皮条固定马鬃；照片里是一圈横带加若干竖条。
- 旗杆高三米多，插在石墩底座里（`base` 的 `pier`，默认）。`height` 是连底座的总高。
- **黑苏力德**：黑马鬃，象征战争、威力与守护（预设 `black`）。
- **白苏力德**（察干苏力德）：白马鬃，是和平时期的象征，历史上更是大蒙古国国家与汗权的最高象征（预设 `white`）。
- 另有黑白鬃相间的**花苏力德**（阿拉格苏力德）。本模型的缨子只有一种颜色，暂未表现。
- 缨子用了多少匹马的鬃，说法不一：成吉思汗陵官网的景点介绍写九十九匹，同页的传说写八十一匹，百科也写八十一匹；每年农历七月十四的大祭，用九匹枣骝公马的鬃添缨。
- 三种用途不同：白苏力德立在可汗宫帐前，黑苏力德用于出征，花苏力德作为部落标识。
- 汉语又写作「苏鲁锭」「苏勒德」，蒙古语原意为「长矛」或「旗帜」。成吉思汗陵每年农历三月十七日举行苏力德祭祀。
- 也立在石台或祭台上（`base` 的 `platform`）。
- 圆盖直径 26 厘米、缨子长约 54 厘米、石墩和三叉的大小按照片比例估计。
- 鄂尔多斯成吉思汗陵（伊金霍洛）供奉苏力德，并有专门的祭祀；主苏力德周围还立有四根较小的苏力德。本模型只做单根，不复刻任何具体的祭祀场所。

## 礼俗

- 苏力德被视为成吉思汗和蒙古民族精神的象征，备受尊崇。
- 祭祀时，人们献上哈达、奶食、酒等。
- 民间家庭在包外也会立苏力德或类似的旗徽（禄马风旗等，两者的区别待补）。立在什么方位，各地说法不同。

**给游戏/场景使用者的要求**：不要把苏力德设计成可拾取的武器、战利品、敌方旗帜、可破坏的道具，也不要用于嘲讽的情境。

## 来源

- Wikipedia: Tug (banner) — <https://en.wikipedia.org/wiki/Tug_(banner)>
- 维基百科：中文维基百科暂无苏力德条目，相关条目为「九斿白纛」「秃克」
- 参考图片：见下方「参考图片」一节


## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-black-sulde-ger.jpg` | 乌兰巴托黑苏力德供奉处内景 | Feickus | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongolian_Black_Sulde_Spirit_Banners_interior_Ulaanbaatar.jpg) |
| `refs/02-state-ceremony.jpg` | 苏赫巴托广场仪式上的白色旗徽 | Chinneeb | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongol_tug.jpg) |

Commons 上能找到的合适图片很少，建议补充自己拍摄或其他开放授权的照片。

## 复核来源

2026-12-08 对本文做过一轮联网复核，并与百度百科对照：原标「待核实」的条目，证实的去掉了标记，有出入的按来源改正，说法不一的并列写出。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- en.wiktionary.org — <https://en.wiktionary.org/wiki/%D1%81%D2%AF%D0%BB%D0%B4>
- Süld - Wikipédia — <https://fr.wikipedia.org/wiki/S%C3%BCld>
- Sülde-degen daγudalγa “Invocation Song to the Ancestors' Spiritual For — <https://brill.com/downloadpdf/display/book/9783657760527/BP000024.pdf>
- 九斿白纛 - 维基百科 — <https://zh.wikipedia.org/zh-cn/%E4%B9%9D%E6%96%BF%E7%99%BD%E7%BA%9B>
- 察干苏力德祭 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/15317.html>
- Tug (banner) - Wikipedia — <https://en.wikipedia.org/wiki/Tug_(banner)>
- The flags of Genghis Khan - Flag Institute (ICV27) — <https://www.flaginstitute.org/wp/wp-content/uploads/2022/11/ICV27-E7-Zhao.pdf>
- 哈日苏勒德大祭 - 成吉思汗陵官网 — <http://www.cjshl.com/contents/25/184.html>
- 苏勒德祭坛 - 成吉思汗陵官网 — <http://www.cjshl.com/contents/48/65.html>
- 苏力德和拖拉嘎是这样制成的 - 内蒙古全民健身公共服务平台 — <https://www.nmgesports.com/content/detail/34/4456.shtml>
- 成吉思汗哈日苏勒德祭祀 - 内蒙古非物质文化遗产公共服务平台 — <https://www.ichnmg.cn/nmfyjc/detail.shtml?nrpjId=175&classType=FYJC_SECOND_MS>
- 成吉思汗祭典 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14981.html>
- 成吉思汗陵 - 维基百科 — <https://zh.wikipedia.org/zh-cn/%E6%88%90%E5%90%89%E6%80%9D%E6%B1%97%E9%99%B5>
- 当代乡土社会神圣空间历史记忆的重构与族群关系的再生产（邢莉） - 中国民俗学网 — <https://www.chinesefolklore.org.cn/web/?NewsID=20377>
- 百度百科：苏鲁锭 — <https://baike.baidu.com/item/%E8%8B%8F%E9%B2%81%E9%94%AD/891756>

---

## English summary

The sülde is the sacred Mongolian spirit banner: a pole over three meters tall, set in a stone pier and topped with a metal spearhead above a round cap. A dense fall of stallion’s mane hangs from the cap, held by hide straps. The black sülde usually carries a slim single spear; the white one often has three flame-tipped prongs. The black sülde (black hair) stands for war, power and protection; the white sülde (white hair) for peace, and historically was the supreme emblem of the Mongol state and the khan's authority. It is deeply revered as a symbol of Chinggis Khaan and the Mongolian spirit, and receives offerings of ceremonial scarves and dairy foods.

**For games and scenes:** never make it a pickup weapon, a trophy, an enemy flag or a breakable prop, and never use it mockingly.
