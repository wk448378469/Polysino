# 火撑子 · Hearth stand

- 本民族名称：ᠲᠤᠯᠭ᠎ᠠ（传统蒙古文）
- 民族：蒙古族
- 类别：生活器具 · 炉灶

> 状态：v0.2，2026-12-23 按实物照片重做，此前已经过一轮联网复核（见文末「复核来源」）。仍标「待核实」「待补」的条目还没有可靠结论。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 铁圈 | 水平扁铁圈，早期只有一道，后来多为三道，实物有一到六道；轮廓有上收、直筒、上部微敞等多种。照片里的铁圈铆在支腿外侧 | `rings` 1–5，直筒，每个交点一颗铆钉 |
| 支腿 | 早期多三腿，日常最常见四腿，六腿多见于富户。照片里的腿是扁铁条，下端外撇，上端高出最上一道圈，锅卡在几条腿之间 | `legs` 3–6 |
| 腿顶 | 有的是直的，有的向外卷；讲究的做成鸟首、羊头 | 日常式样为直头，镂花式样外卷；没有做鸟首、羊头 |
| 镂花与火撑台 | 讲究的饰以图案，还配有火撑台。照片里的一件筒身镂花，立在带脚的圆盘上 | `style`：`plain` / `openwork` |
| 锅 | 铁锅或铜锅，圆肚、收口、撇沿，用来熬奶茶、煮肉 | `cauldron`，内盛奶茶 `tea`，锅肩两只提环 |
| 燃料 | 晒干的牛粪（阿日嘎拉），也烧木柴 | `fire`：`argal` / `wood` / `none` |

**依据照片的部分**：扁铁圈铆在腿外、腿顶高出、外撇的脚、镂花筒身、带脚的火撑台、圆肚撇沿锅，都见于《内蒙古画报》文章的配图。这些图没有开放授权，只用来看形制，没有收进本目录。

**设计估计**：没有找到带尺寸的馆藏记录。圈径 34 厘米、腿高 44 厘米按照片里锅与旁边器物的比例推算；镂花的叶形是简化的通用纹样，没有照搬照片里那一件。

更早的时候用三块石头架锅，铁制火撑子是后来的形式。现代蒙古包里也常用铁皮炉子加烟囱代替，见蒙古包资产的 `chimney`。

## 火的礼俗

火撑子放在蒙古包正中，和火一起被视为家庭延续、香火不断的象征。祭火是重要的家庭仪式，在腊月二十三前后举行。

日常禁忌：
- 不跨过火撑子和火；
- 不用刀、剪等尖物拨火，不在火边削砍；
- 不往火里扔脏东西、不泼水；
- 不把脚伸向火，不在火边脱靴烘脚。

**给游戏/场景使用者的建议**：火撑子放在蒙古包正中。不要把它设计成可以踢翻、用来扑灭的道具或陷阱。

## 来源

- [内蒙古画报 · 蒙古民族守护的“图拉嘎”](https://www.sohu.com/a/435911861_508040)，讲支柱三、四、六根，圈两、三、五道，旅行用的简单、家用的精美，富贵人家的带图案并配火撑台；祭火时祭品挂在四根撑手上。配图是本模型的主要形制依据。
- [锡林郭勒盟行政公署 · 民族商品](https://www.xlgl.gov.cn/xlgl/mq/cyxm/gw/2022071116304396940/index.html)，文中提到火撑子的生铁支腿。
- [内蒙古全民健身公共服务平台 · 苏力德和拖拉嘎是这样制成的](https://www.nmgesports.com/content/detail/34/4456.shtml)，该文介绍手工艺人制作的大型祭火器具：高 2 米、直径 3 米，三层腰箍，顶端羊头，底部云花。模型展示家用锅架，尺寸另作推定。
- [鄂尔多斯文化资源大数据 · 蒙古族祭火节的来历](https://www.ordoswh.cn/resource/Res/info/id-102)，参照祭火习俗。


## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-cooking-in-ger.jpg` | 蒙古包里用铁皮炉子架锅做饭。**这是现代炉子，不是火撑子**，只用来看锅和炉灶在包里的位置 | Al Jazeera English | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Life_in_a_Ger.jpg) |

Commons 上没有找到火撑子本身的开放授权照片，建议补充自己拍摄或其他开放授权的照片。

## 复核来源

2026-12-08 对本文做过一轮联网复核，并与百度百科对照：原标「待核实」的条目，证实的去掉了标记，有出入的按来源改正，说法不一的并列写出。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- E-Mongolia 蒙古国电子政务门户（传统蒙古文版新闻） — <https://e-mongolia.mn/mng/news/n/3294>
- mn.wiktionary.org — <https://mn.wiktionary.org/wiki/%D1%82%D1%83%D0%BB%D0%B3%D0%B0>
- Hans Nugteren, Mongolic Phonology and the Qinghai-Gansu Languages (201 — <https://www.lotpublications.nl/Documents/289_fulltext.pdf>
- mn.wikipedia.org — <https://mn.wikipedia.org/wiki/%D0%A2%D1%83%D0%BB%D0%B3%D0%B0>
- 中广网《蒙古民族的古老传统：祭火神》 — <https://nm.cnr.cn/lywh/cywh/200612/t20061212_504349885.html>
- 伊金霍洛旗地方志《第四编 民族》 — <https://dtwbsf.com/images/skindefaultpdf%E4%BC%8A%E9%87%91%E9%9C%8D%E6%B4%9B%E6%97%97%E7%AC%AC%E5%9B%9B%E7%BC%96%E6%B0%91%E6%97%8F.pdf>
- V. N. Tkachev《中亚游牧民建筑中护卫象征的演变》（苏联民族学，1985） — <https://nomadica.ru/biblioteka/se_85_1_tkachev.html>
- 内蒙古全民健身公共服务平台《苏力德和拖拉嘎是这样制成的》 — <https://www.nmgesports.com/content/detail/34/4456.shtml>
- 蒙古国立大学 MJAAE 期刊《古代游牧民铜锅的起源、演变与铸造传统》 — <https://journal.num.edu.mn/MJAAE/article/download/1655/1549/5068>
- Rachel Mikos（查理大学博士论文）：蒙古谜语中的火塘与锅具 — <https://dspace.cuni.cz/bitstream/20.500.11956/123661/1/140084571.pdf>
- 贝加尔布里亚特民族志：《布里亚特人的经济与日常生活》 — <http://www.baikal.ru/ru/peoples/buryats/life/hoz.html>
- 锡林郭勒盟行政公署《民族商品》 — <https://www.xlgl.gov.cn/xlgl/mq/cyxm/gw/2022071116304396940/index.html>
- 蒙古国能源监管委员会（ERC）教学指导文件 — <https://ecc.erc.gov.mn/uploads/%D0%A5%D2%AF%D2%AF%D1%85%D1%8D%D0%B4/EX-nii%20hemnelt%20hereglee%20ZUVLUMJ.pdf>
- Ágnes Birtalan 等《蒙古神话与民俗中的大汗》（ResearchGate 收录论文） — <https://www.researchgate.net/publication/250979736_The_Mongolian_Great_Khans_in_Mongolian_Mythology_and_Folklore>
- 百度百科：暂无「火撑子」词条

---

## English summary

The hearth stand is the iron frame at the center of the ger: flat iron hoops riveted around upright bars, whose tops stand clear of the hoops to hold a cauldron of milk tea or meat. Finer stands have a pierced drum and sit in a footed tray. The fire below traditionally burns dried cow dung, or wood. The hearth and its fire stand for the continuity of the family and are honored in the fire-offering ritual. Never step over the hearth, poke the fire with a blade, throw rubbish or pour water into it, or point your feet at it.
