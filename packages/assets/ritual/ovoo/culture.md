# 敖包 · Ovoo

- 本民族名称：ᠣᠪᠤᠭ᠎ᠠ（传统蒙古文），意为「堆、堆子」
- 民族：蒙古族；达斡尔族、鄂温克族本身也建敖包、祭敖包；藏族的「拉则」（插箭祭山神的石堆）与敖包最接近，但它和刻经文的「玛尼堆」是两回事；布里亚特、图瓦、裕固族、土族也有相近的传统，形制、名称和祭法各有不同
- 类别：宗教礼俗 · **神圣之物**

> 状态：v0.3（2026-12-22 对照照片和下面两篇原文重做石堆与顶部），已经过一轮联网复核（见文末「复核记录」）。仍标「待核实」「待补」的条目还没有可靠结论。

## 形制要点（建模依据）

- 用大小石块堆成，形状多为圆锥形的实心堆，高低不等。最常见的是一层，也有在石台基上再垒两三层的（`tiers`，默认一层）。
- 顶端立旗杆，周围插满树枝（常用柳枝），树枝上挂满布条和哈达；也有只立一根木杆、从头缠到脚的（`center`、`khadags`）。
- 从旗杆向四周拉出经幡绳，挂五色小旗（蓝、白、红、绿、黄）（`flags`）。
- **尺寸**：没有找到实测数据。模型石堆直径约 4.4 米、高约 1.5 米，高宽比照 `refs/01`、`refs/02` 两张照片取约 1 比 3；石块大小为估计。
- 多建在山顶、山口、湖边、路旁等地势高、显眼的地方。
- 有的地方会成组修建，例如一座主敖包两侧各排列六座小敖包，共「十三敖包」；也有七座一组的。以后可作为一组资产或一个变体参数。

## 祭祀与礼俗

- 路过敖包时，按顺时针方向绕行三圈，可以往石堆上添一块石头，祈求平安。
- 每年夏季（常在农历五月到七月之间）举行祭敖包仪式，献上哈达、奶食、酒等，之后常举行赛马、摔跤、射箭（那达慕）。「祭敖包」2006 年列入第一批国家级非遗名录；蒙古国「圣山祭祀习俗」2017 年列入联合国教科文组织急需保护的非遗名录。
- **不可取走敖包上的石头**，不可攀爬，不可在附近便溺或喧闹。

**给游戏/场景使用者的要求**：敖包是神圣的祭祀场所，不要把它设计成可破坏的物体、可攀爬的地形、藏宝点、战斗掩体或可拾取石块的资源点。放在场景里时，请放在高处，与住处保持距离。

## 哈达颜色

蒙古族最常用蓝色哈达，象征长生天（蓝天）；白色也很常见。藏传佛教影响下的地区多用白色哈达（预设 `whiteKhadag`）。

## 来源

- Wikipedia: Ovoo — <https://en.wikipedia.org/wiki/Ovoo>
- 维基百科：敖包 — <https://zh.wikipedia.org/wiki/敖包>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一座具体的敖包。


## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-stone.jpg` | 石堆敖包与蓝色哈达 | Bouette. | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ovoo.JPG) |
| `refs/02-khovsgol.jpg` | 库苏古尔省的敖包 | Bernard Gagnon | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Ovoo_in_Kh%C3%B6vsg%C3%B6l.jpg) |
| `refs/03-terelj.jpg` | 特勒吉国家公园的敖包 | Pierre André Leclercq | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ovoos_in_Gorkhi-Terelj_National_Park_(5).jpg) |
| `refs/04-darkhad-wooden.jpg` | 达尔哈德地区的木杆敖包（地区变体） | FormerlyChuck | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Traditional_Darkhad_Ovoo.png) |

## 复核来源

2026-12-08 对本文做过一轮联网复核，并与百度百科对照：原标「待核实」的条目，证实的去掉了标记，有出入的按来源改正，说法不一的并列写出。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- Nationalizing Civilizational Resources: Sacred Mountains and Cosmopoli — <https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/84970EB61D774209CCFC4EBA488D2ED1/9789048542130c9_p175-192_CBO.pdf/nationalizing-civilizational-resources-sacred-mountains-and-cosmopolitical-ritual-in-mongolia.pdf>
- 维基百科：敖包 / Wikipédia: Ovoo — <https://zh.wikipedia.org/zh-cn/%E6%95%96%E5%8C%85>
- 维基百科：拉则 — <https://zh.wikipedia.org/zh-cn/%E6%8B%89%E5%88%99>
- 蒙古族与藏族的天体神话与天神信仰的比较研究 - 中国西藏新闻网 — <https://www.xzxw.com/lyrw/2015-03/21/content_1286761.html>
- 祭敖包（达斡尔族沃其贝） - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14998.html>
- 民风民俗（鄂温克族敖包会） - 黑河市人民政府 — <https://www.heihe.gov.cn/hhs/c102672/tt.shtml>
- Sacred Cairns (Ovoo, Oboo) in the Mongolian Cultural World - Oxford Re — <https://hal.science/hal-04795368v1/file/acrefore-9780190277727-e-829.pdf>
- 祭敖包 - 中国非物质文化遗产网（2026-12-22 读过原文） — <https://www.ihchina.cn/Article/Index/detail?id=14997>
- 不朽的丰碑——敖包 - 杭锦旗人民政府门户网站（2026-12-22 读过原文；层数和顶部做法据此） — <http://hjq.gov.cn/zjhj/ly_153137/xl_153140/202309/t20230907_1851946.html>
- 祭敖包 - 中国民族文化资源库（引《国家级少数民族非物质文化遗产集解》） — <http://www.minwang.com.cn/mzwhzyk/674771/682705/682707/717096/646966/index.html>
- Ovoo - Wikipedia — <https://en.wikipedia.org/wiki/Ovoo>
- mn.wikipedia.org — <https://mn.wikipedia.org/wiki/%D0%9E%D0%B2%D0%BE%D0%BE>
- 论「五色四藩」的来源及其内涵 - 孔令伟（学术论文，2016） — <https://lingweikung.com/storage/twasihpkung616481/2026/10/kung-2016-five-colors-four-vassals.pdf>
- 祭敖包：草原千年信仰与文明的活态传承 - 锡林郭勒职业学院 — <https://www.xlglvc.edu.cn/xlglvc/jxky/bjlswhkpx/kpzs/2026061817213854407/index.html>
- 百度百科：敖包 — <https://baike.baidu.com/item/%E6%95%96%E5%8C%85/353401>

---

## English summary

An ovoo is a sacred cairn of stones, usually a single cone and sometimes two or three tiers on a stone base, crowned with a pole and branches (often willow) hung with ceremonial silk scarves, with lines of five-colored flags strung to the ground. Ovoos stand on hilltops, passes and lakeshores. Passers-by walk around it clockwise three times and may add a stone; stones must never be taken away. Annual summer ceremonies offer scarves and dairy foods.

**For games and scenes:** never make an ovoo destructible, climbable, a loot spot, combat cover or a source of pickable stones. Place it on high ground, away from dwellings.
