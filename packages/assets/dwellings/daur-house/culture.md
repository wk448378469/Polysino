# 达斡尔族民居 · Daur farmhouse

- 本民族名称：达斡尔族有自己的语言，清代曾借用满文字母拼写（「达呼尔文」），今天没有通行的本民族文字，这里只写汉语音译：这种起脊的草正房叫「雅曾格日」（也写作「岩森格日」）
- 民族：达斡尔族
- 类别：居所

> 状态：模型 v0.2，2026-12-23 按内蒙古博物院的两张照片重做门窗；文字已经过一轮联网复核（见文末「复核来源」）。标「推定值」的条目没有文献依据。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 间数 | 两间、三间、五间不等。两间房西屋住人、东屋做厨房；三间、五间的中间是厨房，两边住人 | `bays`：两间 / 三间（五间暂未做） |
| 尺寸 | 北京中华民族园按原样复原的三间正房：高 5 米，建筑面积 92 平方米 | 三间 11.5 × 8 m，脊高约 5 m；长宽的分配和两间房的尺寸是推定值 |
| 墙 | 松木或桦木房架，土坯或土垡砌墙，里外抹几道黄泥 | `walls`、`wall_*`；门窗洞是真的开口，框嵌在墙厚里（深 18 厘米，推定值） |
| 屋顶 | 起脊，侧面像「介」字；柳条编的房笆抹黄泥，上面苫羊草等房草。草厚说法不一：20 厘米上下（中国民族文化资源库）到半米（民族园介绍） | `thatch` 0.2–0.5 m；檐下露出圆椽头 `rafters` |
| 屋脊与压草 | 屋脊用草把罩盖，再用马鞍形木架压住，两侧以长木条覆压；民族园的正房在整个草顶上用木条分块打格压实 | `ridge_roll`、`ridge_saddles`；`battens` |
| 窗 | 窗多是最鲜明的特点：两间房共七扇（西屋南墙三扇、西墙两扇、门两侧各一扇）；三间房通常十一扇，讲究的有十三扇。三间房东屋的窗有两种记载：南墙、东山墙各两扇（新华网内蒙古频道，合计 11 扇）；只在南墙开三扇（中国民族文化资源库，合计 10 扇）。北窗也有分歧：一说不设，一说南、北、西三面都可能开 | 两间房 7 扇；三间房由 `eastRoom` 选 11 扇（默认）或 10 扇；不做北窗 |
| 窗棂窗纸 | 方格、菱形、直棂；窗扇多分上下两扇，上扇可撑起，下扇可取下；博物院复原的南窗三扇并在一个大木框里，上扇直棂、下扇回纹；窗框外面糊高丽纸，刷豆油、喷盐水豆油或酥油 | `lattice`（默认 `fret`：上直棂下回纹，回纹有简化；门两侧仍是直棂）；`window_*_frame` 几扇共用一框；`*_paper` |
| 门 | 木门，门上开窗；内蒙古博物院的复原陈列里，门两侧紧挨着上下两扇的直棂窗，门和窗共用一道过梁 | `door`、`transom_*`、`window_door_*` |
| 烟囱 | 立在山墙外约 1.5 米处，下宽上窄的锥形，用草垡子垒砌，也有用木板的，以水平烟道与室内的炕连通，抽力大，也能避免引燃草顶。高度说法不一：民族园的高 3.8 米（低于 5 米的屋脊），《嫩水达斡尔》的文章说高过屋顶。近几十年新建的多改成贴着西山墙砌的砖烟囱 | `chimney_*`（高 3.8 m，中心距山墙 1.5 m），以矮烟道 `flue_*` 相连；前后位置、两间房只在西侧立一个是按炕的位置推定的 |
| 篱笆 | 红柳条编的篱笆，带各种花纹，如人字纹 | `fence`（默认不显示） |

## 容易做错的地方

- **烟囱不在屋顶上**，也不贴着墙，而是单独立在山墙外。
- **山墙有窗**，西窗尤其普遍。资料都说这在北方民居里少见。
- 墙是抹黄泥的土墙，不是砖墙、白灰墙；屋顶是厚草，不是瓦。
- 院子以正房居中。东厢一侧多是离地二尺多、用木柱架起来的板仓（俗称「鸡腿仓房」），存粮防潮防鼠；西厢多用作碾房、放农具和柴草。本模型只做正房，不含厢房和仓房。

## 用途与礼俗

- 村落多选在依山傍水的向阳坡地；房子坐北朝南。
- 居室以西屋为贵。屋里南、西、北三面的炕连成「凹」字形：南炕由长辈居住，西炕专供客人起居，晚辈住北炕或东屋。西屋是供神的地方，外来女子和孕妇不能随意坐西炕。
- 厨房北墙处常盘一个池式火炕「额鲁格」，用来烘干粮食。天棚和墙上常贴狩猎题材的剪纸、雉羽和带花纹的兽皮。
- 「达斡尔民居营造技艺」2007 年列入第一批内蒙古自治区级非遗名录。

## 来源

- 百度百科：达斡尔族民居 — <https://baike.baidu.com/item/%E8%BE%BE%E6%96%A1%E5%B0%94%E6%97%8F%E6%B0%91%E5%B1%85/12618214>

模型依据的是通用形制，不复刻任何一栋具体的房子或任何一位匠人的作品。

## 参考图片

参考图片在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留原来的许可证**（不适用本项目的 CC BY 4.0）。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/02-inner-mongolia-museum-south-windows.jpg` | 同一陈列的南窗：三扇一组、每扇分上下两扇，上扇直棂、下扇回纹 | Gary Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Daur_House_(19793240655).jpg) |
| `refs/01-inner-mongolia-museum-front.jpg` | 内蒙古博物院复原陈列的达斡尔族民居正面：门、门头窗、两侧直棂窗和檐下椽头 | Gary Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Daur_House_(19172316053).jpg) |

还缺整栋房子和烟囱的开放授权照片。

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 脉源网：达斡尔族（中华民族园达斡尔族博物馆的复原尺寸） — <https://www.maiyuan.cc/search?eid=8>
- 新浪新闻转载：草木民居越千年（窗数、窗棂、院落，采访非遗传承人） — <https://k.sina.cn/article_5953189932_162d6782c067054c6u.html>
- 中国非物质文化遗产网：巴彦塔拉达斡尔族民俗调研侧记（墙体、炕的座次） — <https://www.ihchina.cn/news_1_details/9888.html>
- 大众网：达斡尔族民居建筑 — <https://www.dzwww.com/2011/dqmjzgh/cfzz/nmgdwe/gk/201108/t20110803_6517976.htm>

- 新华网内蒙古频道：达斡尔族（三间房十一扇窗的分布） — <http://www.nmg.xinhuanet.com/lanmudh/mzfc/mzfc3.htm>
- 中国民族文化资源库：得天独厚的达斡尔族民居（东屋南三窗、草厚、屋脊、烟囱） — <https://www.minzunet.cn/eportal/ui?pageId=663068&articleKey=674043&columnId=682345>
- 达斡尔族「风土」民宅营造与传承（转载《嫩水达斡尔》2017 年第 4 期；烟囱距离、马鞍形木架、厢房和板仓、西炕禁忌） — <http://mgl9.com/post/6353.html>
- 国家民族事务委员会：达斡尔族风俗习惯（窗数、额鲁格、室内装饰） — <https://www.neac.gov.cn/seac/ztzl/dwz/fsxg.shtml>
- 《内蒙古日报》/中央统战部网站：「一扇窗户」映射的生活智慧与文化胸襟（上下窗扇、三面开窗） — <https://www.zytzb.gov.cn/zytzb/2026-11/17/article_16546.shtml>

下面这篇打不开原文，只看到搜索结果里的摘要（两间房的烟囱一般在西侧）：

- 达斡尔族传统民居建筑演变及形式研究 — <https://m.fx361.com/news/2022/0817/14363085.html>

复核用联网模型逐条检查，再打开上列网页核对原文，原文里找不到依据的说法没有采用。

---

## English summary

The traditional farmhouse of the Daur faces south, with a pine or birch frame, adobe or sod walls plastered with yellow mud, and a ridged roof thatched 20–50 cm thick and held down by saddle-shaped wooden pieces along the ridge and wooden strips. In a two-room house the west room is for living and the east one is the kitchen; with three rooms the kitchen is in the middle. Its best-known feature is its many windows: seven in a two-room house, including two in the west gable, and usually eleven in a three-room one, set side by side in shared timber frames within the thick walls, with bar, fret, grid or diamond lattices and oiled paper. Tapering sod chimneys stand about 1.5 m beyond the gables, joined to the heated beds by a low flue. The west room is the honored one; heated beds line three of its sides, the south one for elders and the west one for guests. Yards are fenced with woven red willow. The building craft has been on the Inner Mongolia heritage list since 2007.
