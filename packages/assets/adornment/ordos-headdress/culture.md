# 鄂尔多斯头饰 · Ordos headdress

- 本民族名称：待考。整套头饰的蒙古语通称各来源写法不一；胸前发套「希布阁」写作 ᠰᠢᠪᠡᠭ（传统蒙古文），目前只找到一处传统蒙古文出处
- 民族：蒙古族鄂尔多斯部（内蒙古鄂尔多斯市七旗：伊金霍洛、乌审、鄂托克、鄂托克前、杭锦、达拉特、准格尔）
- 类别：饰品 · 头饰

> 状态：2026-12-22 按两家博物馆的原文和图片重做；资料经过联网检索并与百度百科对照（见文末「复核来源」）。下面的部件名称是中文资料里的音译和意译。

## 形制要点（建模依据）

整套头饰由戴在头上的「头戴」和垂在胸前的「希布阁」（连垂）两部分组成。底座不是整块银板，而是多层布粘成的硬布板，银托、珊瑚、松石缝缀在上面。

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 额箍 | 布底套圈，环绕头部一周，银箍上下各压两道珊瑚珠，均匀排列 9–10 个镶半球形珊瑚或松石的银托，左右对称 | `headband` 与上下两道 `headband_beads_*`；`mounts` 10 个，珊瑚、松石相间 |
| 额前珠帘 | 银珠、珊瑚、玛瑙穿成的网状珠帘，中间长、两边短，呈鹰翅状，中间约一寸多，最下面一颗大松石或珊瑚落在眉心 | `fringe`：`fringe_net`、`fringe_drops` |
| 两鬓垂串 | 从额箍两鬓垂到肩头、胸前，长约 40 厘米：上段是珊瑚、松石、青金石珠链，中段接 3 个镶珊瑚的银花环，花环下接流苏，末端是银蝙蝠和小银铃 | `pendantLength`；`pendant_*`（每侧实物 6 串珠链，模型合并为 3 串；3 个银花环；每个花环下实物 3 串，模型 2 串；蝙蝠未做） |
| 耳后小片 | 两耳后方的舌形珊瑚饰片，各嵌一个银托 | `ear_plate_*` |
| 后帘 | 脑后上窄下宽的「凸」字形珊瑚帘，上半竖串、下半横串，嵌 3–4 个镶松石的银托（模型 3 个）。各旗不同：没有后帘的、垂到肩上的小后帘、披满后背的大后帘 | `backPanel`：`none` / `small` / `large` |
| 希布阁 | 出嫁「分发」后，左右两束发辫缠在约 16 厘米长、裹黑布的木棒上（传统要取自蒙古包的椽子），插进绣花的锥形布套；上段是缀满珊瑚的厚布垫，下沿垂银珠网和小铃，末端接一片尖头银饰。也有在裹布发辫外面套镂空银筒的（`refs/03`）。垂在胸前左右两侧 | `shibeg`：`shibeg_pad_*`、`shibeg_net_*`、`shibeg_sleeve_*`、`shibeg_tip_*`；`sleeve: silver` 加银筒 `shibeg_tube_*`，银牌改成下宽的五边形，花纹不做镂空 |
| 帽子 | 盛装时头顶不能露着，要在额箍上加戴圆顶立檐帽，或用头巾严密包头 | `cap`（默认不戴，和博物馆陈列一致） |
| 坠饰 | 额箍两鬓还挂着问号形的大坠饰（珊瑚、珍珠） | 暂未做 |

**材料**：红珊瑚是主色，覆盖大部分面积；白银（或鎏金银）做所有托座、花环、蝙蝠和铃铛；绿松石、青金石点缀，和珊瑚形成红绿对比；也用玛瑙、珍珠。整套重 2–4 公斤，王公贵族的可达 7.5 公斤。

**尺寸**：内蒙古博物院藏伊金霍洛旗一套（1962 年征集，国家一级文物）通长 45–50 厘米、宽 36.5–40 厘米、重 7.5 公斤；民族文化宫博物馆藏乌审旗一套重 3715 克。模型垂串默认 40 厘米，展开宽约 23 厘米，按贴着头部佩戴的状态取值，银托、珠子的大小为估计。

## 容易做错的地方

- 两鬓的垂串和坠饰挂在额箍上，由额箍承重，**不挂在耳垂上**。
- 希布阁垂在**胸前左右两侧**，不是脑后的金属发筒。
- 底座是硬布板，背面和边缘是布的质感，不是银板。
- 珠串和饰件的数目偏好奇数和「九」（9 个银托、3 个花环等）。

## 礼俗

- 只有已婚妇女戴。未婚姑娘梳一条辫子垂在脑后。婚礼上由两位长者为新娘「分发」，把辫子从头顶正中分成左右两束，装进希布阁，戴上全套头饰。「鄂尔多斯婚礼」2006 年列入第一批国家级非遗名录，「蒙古族服饰」2008 年列入。
- 头饰多是娘家准备的嫁妆，是家族财富的标志，也作为传家宝代代相传。上海博物馆的说明写，历史上一套头饰往往值好几群马或几百头骆驼。远嫁的女儿把它看作「娘家人」。
- 已婚妇女白天戴着头饰，当众随意摘下被视为不敬；不露着头顶出门。
- 有资料说妇女 30 岁后取下眉心珠、40 岁后取下垂穗，丈夫去世后不再佩戴。这只见于游记和科普文章，待核实。

**给游戏/场景使用者的建议**：只给已婚妇女角色佩戴，不要用在未婚少女身上；不要做成可拾取的战利品或拆开售卖的宝物。

## 地区差异

蒙古族各部的头饰差别很大，以后可以各做一个资产：察哈尔头饰较轻（约 1 公斤），以大块珠网和细密短穗为主；科尔沁受满族影响，梳髻插簪钗，不挂沉重的垂饰；巴尔虎和喀尔喀把头发装进向两侧上方展开的盘羊角形银架或发片里。鄂尔多斯七旗内部也有十几种细部款式，伊金霍洛旗、乌审旗的希布阁尤其硕大。

## 来源

- 百度百科：蒙古族服饰（「鄂尔多斯以珠宝头饰著称」） — <https://baike.baidu.com/item/%E8%92%99%E5%8F%A4%E6%97%8F%E6%9C%8D%E9%A5%B0/3498368>
- 百度百科：鄂尔多斯婚礼 — <https://baike.baidu.com/item/%E9%84%82%E5%B0%94%E5%A4%9A%E6%96%AF%E5%A9%9A%E7%A4%BC/5026957>
- 上海博物馆 · 蒙古族镶银嵌珊瑚珠头面（2026-12-30 读过原文）：产地鄂尔多斯，体积大、分量重、装饰繁密，“为各盟之最”；旧时一套头饰值好几群马或几百头骆驼 — <https://www.shanghaimuseum.net/mu/frontend/pg/m/article/id/CI00000401>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一件具体的馆藏头饰。

## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-inner-mongolia-museum.jpg` | **察哈尔**妇女头饰（展签写明“察哈尔”），不是鄂尔多斯的，只用来对比：没有后帘和希布阁，两鬓是半圆银牌接细长垂穗 | Gary Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongolian_Silver_Headdress_(19170949713).jpg) |
| `refs/02-inner-mongolia-museum-display.jpg` | 内蒙古博物院陈列的整套头饰，胸前有缀珊瑚的扁垫和长布套，与希布阁形制相近（照片未注明部落） | Gary Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongol_Headdress_(19794535105).jpg) |
| `refs/03-silver-sheaths.jpg` | 上海博物馆少数民族工艺馆陈列的一整套：额箍、额前珠帘、两鬓垂串、耳后小片、后帘和带银筒的希布阁都在，馆方著录为“蒙古族镶银嵌珊瑚珠头面”，产地鄂尔多斯，“属鄂尔多斯类型”。照片里没有展签，是按陈列位置和形制与著录对上的 | Gary Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:China_Minority_Culture_%2810182729346%29.jpg) |

`refs/03` 的整套头饰最适合拿来对照模型：额箍、珠帘、垂串、耳后小片、后帘和希布阁平铺着，都看得见。它的十来个银托全嵌珊瑚，后帘是一块上窄下宽的珊瑚片，嵌两块方形松石，下沿缀一排松石和珊瑚珠；耳后小片各嵌两块松石。模型的银托珊瑚、松石相间，后帘嵌三块，耳后小片各嵌一块，照的是另外两家博物馆的资料和面数限制。

## 复核来源

2026-12-09 编写时做过联网检索，并与百度百科对照。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- 鄂尔多斯蒙古族妇女盛装头饰 - 民族文化宫博物馆（2026-12-22 读过原文并对照图片） — <https://www.cpon.cn/cms/a/7013.html>
- 【民族瑰宝·每日一宝】鄂尔多斯头饰 - 国家民族事务委员会 — <https://www.neac.gov.cn/seac/c103108/202103/1144680.shtml>
- 鄂尔多斯婚礼 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/15028.html>
- 蒙古族服饰 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/23895.html>
- 少数民族头饰 - 中央民族大学民族博物馆 — <https://bwg.muc.edu.cn/info/1021/1159.htm>
- 鄂尔多斯妇女头饰：独特的文化符号 - 暖新闻 — <https://nxw.org.cn/webnews/a/p/content_172105.shtml>
- 邱先鹏：鄂尔多斯部蒙古族服饰考析 - 中国民族博物馆（2026-12-22 读过原文，部件、尺寸和图片都对照过） — <https://www.cnmuseum.com/cn/category/2509/0258-1.htm>

---

## English summary

The Ordos headdress is worn by married women of the Ordos Mongols and is called the crown of Mongolian headdresses. On a stiff base of layered cloth, a silver headband edged with coral beads carries nine or ten mounts set with hemispherical coral or turquoise; a fringe of beads hangs over the brow, ending in a large bead between the eyes; from the temples, 40 cm pendants of coral, turquoise and lapis beads lead to three silver discs and tassels ending in silver bats and bells; a coral panel hangs behind the head. On the chest hang the two braid sheaths: after the wedding rite of parting the bride’s hair into two, each braid is wound on a cloth-wrapped rod (traditionally cut from a ger roof pole) inside an embroidered conical sleeve below a coral-covered pad. An Ordos set in the Shanghai Museum has openwork silver tubes over the wrapped braids instead, each ending in a pointed five-sided plaque; the model offers this form without the piercing. A full set weighs 2–4 kg, up to 7.5 kg for nobility. It is part of the dowry and an heirloom; married women wear it by day and never go out with the crown of the head bare.

**For games and scenes:** put it only on married women, never on unmarried girls, and do not make it loot or treasure to be broken up and sold.
