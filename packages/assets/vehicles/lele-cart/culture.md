# 勒勒车 · Lele cart

- 本民族名称：ᠬᠠᠰᠠᠭ ᠲᠡᠷᠭᠡ（传统蒙古文）。汉语又作「辘轳车」「罗罗车」「牛牛车」。得名有两说：非遗资料多说来自赶车时吆喝牲口的声音「勒勒」；也有学者考证认为是车轮与轴摩擦的声音，「勒勒」「辘轳」「罗罗」是同一个口语词的不同写法
- 民族：蒙古族；达斡尔族也有相近的高轮木车（「达斡尔车」），以后可单独做或作为地区变体
- 类别：交通工具

> 状态：v0.2，已经过一轮联网复核（见文末「复核记录」）。仍标「待核实」「待补」的条目还没有可靠结论。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 车轮 | 很高，直径多在 1.4–1.6 米（约 1.5 米最常见），用桦木、榆木、柞木等硬木；牧区传统做法不用铁件，靠榫卯、木楔和皮绳连接，但达斡尔大轮车和一些轿车会在轴孔、轮辋上加铁件 | `wheelSize` 1.2–1.6 m |
| 辐条 | 传统做法是「六辋十八辐」：每个车轮六段车辋、十八根辐条（整车两轮共 36 根）；呼伦贝尔一带也有每轮 17–21 根的 | `spokes` 16–22，默认 18 |
| 车辕 | 两根长约 4 米的长木从车身一直伸向前方，中间用车撑固定，前端套牛或骆驼；整车自重约 50 公斤，可载货 300–500 多公斤 | `rail_*` 与 `shaft_*` 连为一体 |
| 车身 | 简单的木框和车板 | `deck_*`、`crossbar_*` |
| 类型 | 敞车（运家什）、篷车（带拱形毡篷，可坐人或放贵重物品）、水车（载木水桶） | `type` |

迁徙时，多辆勒勒车首尾相连，组成车队，由一个人赶车。

## 使用说明

- 卸套停放时，车辕前端常直接放在地上，车身前倾（默认，`shafts: ground`）；也有临时用木棍支平的（`shafts: propped`），但没有找到文献说明这是固定做法。
- 本模型车辕指向 +Z。

## 来源

- 维基百科：英文维基百科暂无勒勒车条目（相近的 Yurt wagon 条目说的是驮整座毡帐的大车，不是两轮勒勒车）；英文资料一般称 lele cart
- 维基百科：勒勒车 — <https://zh.wikipedia.org/wiki/勒勒车>
- 参考图片：见下方「参考图片」一节


## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-museum.jpg` | 蒙古国国家博物馆藏木车 | Gary Todd from Xinzheng, China | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongolian_Traditional_Life_Cart_(34865123714).jpg) |
| `refs/02-steppe.jpg` | 杭爱地区草原上的木车 | Alexandr frolov | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Horse_cart_mongolia.jpg) |
| `refs/03-hooded.jpg` | 带车厢（篷）的木车 | Gyula Péter | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Kocsi_(Cart)_-_panoramio.jpg) |
| `refs/04-wooden-cart.jpg` | 蒙古木车 | Unknown authorUnknown author | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongolian_wooden_cart.jpg) |
| `refs/05-wheel.jpg` | 木车轮特写 | Erkht | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%D0%A2%D1%8D%D1%80%D1%8D%D0%B3%D0%BD%D0%B8%D0%B9_%D0%B4%D1%83%D0%B3%D1%83%D0%B9.jpg) |

## 复核来源

2026-12-08 对本文做过一轮联网复核，并与百度百科对照：原标「待核实」的条目，证实的去掉了标记，有出入的按来源改正，说法不一的并列写出。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- 西乌珠穆沁旗蒙古文政务门户网站 — <https://mgl.xwq.gov.cn/1B234/1B2343/2023/12/26/b8e332933a19e7902bbef45fa4669bab.html>
- 鄂伦春自治旗政府门户网站（蒙古文版） — <http://mgl.elc.gov.cn/1464/14643/2025/12/2/7c67629d009581128e4e8f82952a1154.html>
- 勒勒车 - 维基百科 — <https://zh.wikipedia.org/zh-cn/%E5%8B%92%E5%8B%92%E8%BD%A6>
- 一木一艺承游牧一轮一辙续风华 - 内蒙古新闻网 — <https://jswm.nmgnews.com.cn/system/2026/09/01/030393449.shtml>
- 蒙古族勒勒车制作技艺（东乌珠穆沁旗）- 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14352.html>
- 草原上的勒勒车 - 内蒙古新闻网 — <https://jswm.nmgnews.com.cn/system/2021/05/20/013127508.shtml>
- 蒙古族勒勒车制作技艺（阿鲁科尔沁旗）- 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14353.html>
- 《共和国少数民族非物质文化遗产传承人传（下）》：白音查干——50多年制作300多辆勒勒车 — <https://www.yuncunzhai.com/book/215125.jhtml>
- 蒙古族的交通必需——勒勒车 - 央广网内蒙古频道 — <http://nm.cnr.cn/lywh/cywh/200612/t20061212_504349878.html>
- Yurt wagon - English Wikipedia — <https://en.wikipedia.org/wiki/Yurt_wagon>
- The Mongolian-style Lele cart - Chinaculture.org — <http://en.chinaculture.org/chineseway/2013-01/11/content_450153.htm>
- 北疆行｜内蒙古：寻觅勒勒车的前世今生…… - 人民网内蒙古频道 — <http://nm.people.com.cn/n2/2026/0111/c192247-41469388.html>
- Technological advances bring sweeping changes to China's Inner Mongoli — <https://www.chinaservicesinfo.com/s/201812/10/WS5c0dc0a8498eefb3fe46e774/technological-advances-bring-sweeping-changes-to-chinas-inner-mongolia-over-past-40-years_8.html>
- 达斡尔族 - 黑龙江省人民政府 — <https://www.hlj.gov.cn/hlj/c108504/202503/c00_31820375.shtml>
- 百度百科：勒勒车 — <https://baike.baidu.com/item/%E5%8B%92%E5%8B%92%E8%BD%A6/2260922>（词条说「车辐条一般有 36 根左右」，指整车两个轮子合计；信息栏「轮高 4 米多」明显有误）

---

## English summary

The lele cart is the tall-wheeled wooden cart of the Mongolian steppe, traditionally all wood (birch, elm or oak, joined with tenons, wedges and rawhide) and drawn by oxen or camels. The traditional wheel has six felloes and eighteen spokes, and is about 1.5 m across. Unhitched, the shafts usually rest on the ground. The tall wheels roll over grass, marsh and snow. Long rails form both the bed frame and the shafts. Open carts carry goods; hooded carts carry people or valuables; water carts carry a wooden barrel. During a migration, several carts are tied into a train that one person drives.
