# 达斡尔族民居 · Daur farmhouse

- 本民族名称：达斡尔族有语言、没有通行的传统文字，这里只写汉语音译：这种起脊的草正房叫「雅曾格日」
- 民族：达斡尔族
- 类别：居所

> 状态：v0.1，资料经过联网检索并与百度百科对照（见文末「复核来源」）。标「推定值」的条目没有文献依据。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 间数 | 两间、三间、五间不等。两间房西屋住人、东屋做厨房；三间、五间的中间是厨房，两边住人 | `bays`：两间 / 三间（五间暂未做） |
| 尺寸 | 北京中华民族园按原样复原的三间正房：高 5 米，建筑面积 92 平方米 | 三间 11.5 × 8 m，脊高约 5 m；长宽的分配和两间房的尺寸是推定值 |
| 墙 | 松木或桦木房架，土坯或土垡砌墙，里外抹几道黄泥 | `walls` |
| 屋顶 | 起脊，侧面像「介」字；柳条编的房笆抹黄泥，上面苫草。草厚说法不一：20 厘米（百度百科）到半米（民族园介绍） | `thatch` 0.2–0.5 m；檐下露出圆椽头 `rafters` |
| 压草 | 在草顶上用木条分块打格压实，防风雪 | `battens` |
| 窗 | 窗多是最鲜明的特点：两间房共七扇（西屋南墙三扇、西墙两扇、门两侧各一扇）；三间房可达十一扇，讲究的有十三扇 | 两间房 7 扇；三间房 10 扇（另加东屋南墙三扇；第十一扇的位置没有查到，没有做） |
| 窗棂窗纸 | 方格、菱形、直棂；糊刷过豆油的高丽纸 | `lattice`；`*_paper` |
| 门 | 木门，门上开窗；内蒙古博物院的复原陈列里，门两侧紧挨着上下两扇的直棂窗 | `door`、`transom_*`、`window_door_*` |
| 烟囱 | 立在山墙外，下宽上窄的锥形，高 3.8 米，与室内的炕连通；两间房在西侧，三间房东西两侧都有，离房子约 1.5 米（也有记作两三米的） | `chimney_*`，以矮烟道 `flue_*` 相连；前后位置是推定值 |
| 篱笆 | 红柳条编的篱笆，带各种花纹，如人字纹 | `fence`（默认不显示） |

## 容易做错的地方

- **烟囱不在屋顶上**，也不贴着墙，而是单独立在山墙外。
- **西山墙有窗**。汉族民居的山墙一般不开窗。
- 墙是抹黄泥的土墙，不是砖墙、白灰墙；屋顶是厚草，不是瓦。
- 院子是正房居中，东西两侧是仓房。东侧仓房常离地二三尺，用木柱架起来。本模型只做正房，不含仓房。

## 用途与礼俗

- 村落多选在依山傍水的向阳坡地；房子坐北朝南。
- 居室以西屋为贵。屋里南、西、北三面的炕连成「凹」字形：南炕由长辈居住，西炕专供客人起居，晚辈住北炕或东屋。
- 「达斡尔民居营造技艺」2007 年列入第一批内蒙古自治区级非遗名录。

## 来源

- 百度百科：达斡尔族民居 — <https://baike.baidu.com/item/%E8%BE%BE%E6%96%A1%E5%B0%94%E6%97%8F%E6%B0%91%E5%B1%85/12618214>

模型依据的是通用形制，不复刻任何一栋具体的房子或任何一位匠人的作品。

## 参考图片

参考图片在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留原来的许可证**（不适用本项目的 CC BY 4.0）。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-inner-mongolia-museum-front.jpg` | 内蒙古博物院复原陈列的达斡尔族民居正面：门、门头窗、两侧直棂窗和檐下椽头 | Gary Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Daur_House_(19172316053).jpg) |

还缺整栋房子和烟囱的开放授权照片。

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 脉源网：达斡尔族（中华民族园达斡尔族博物馆的复原尺寸） — <https://www.maiyuan.cc/search?eid=8>
- 新浪新闻转载：草木民居越千年（窗数、窗棂、院落，采访非遗传承人） — <https://k.sina.cn/article_5953189932_162d6782c067054c6u.html>
- 中国非物质文化遗产网：巴彦塔拉达斡尔族民俗调研侧记（墙体、炕的座次） — <https://www.ihchina.cn/news_1_details/9888.html>
- 大众网：达斡尔族民居建筑 — <https://www.dzwww.com/2011/dqmjzgh/cfzz/nmgdwe/gk/201108/t20110803_6517976.htm>

下面这篇打不开原文，只看到搜索结果里的摘要（烟囱离房子约 1.5 米、两间房只在西侧立烟囱）：

- 达斡尔族传统民居建筑演变及形式研究 — <https://m.fx361.com/news/2022/0817/14363085.html>

---

## English summary

The traditional farmhouse of the Daur faces south, with a pine or birch frame, adobe or sod walls plastered with yellow mud, and a ridged roof thatched 20–50 cm thick and pressed down by a grid of wooden strips. In a two-room house the west room is for living and the east one is the kitchen; with three rooms the kitchen is in the middle. Its best-known feature is its many windows: seven in a two-room house, including two in the west gable, and up to eleven in a three-room one, with bar, grid or diamond lattices and oiled paper. Tapering chimneys about 3.8 m tall stand apart from the house beyond the gables, joined to the heated beds by a low flue. The west room is the honored one; heated beds line three of its sides, the south one for elders and the west one for guests. Yards are fenced with woven red willow. The building craft has been on the Inner Mongolia heritage list since 2007.
