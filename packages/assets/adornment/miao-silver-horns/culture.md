# 苗族银角 · Miao silver horns

- 民族：苗族（贵州雷山西江、郎德一带）
- 类别：饰品 · 银头饰

> 状态：v0.2，2026-12-23 按民族文化宫的雷山银角和一套郎德银帽银角的馆藏照片重做。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 银角 | 薄银片制成，两角分叉，形似牛角，中段最宽，往上仍保持宽阔，到末段才收成尖；西江式宽约 85 厘米、高约 80 厘米。下沿两根插针，插在银帽上方，与银花之间留有空隙 | `horns`、`horn_pins`、`width`、`height` |
| 主纹 | 二龙戏珠，凸花高出底面约 1 厘米。珠子在正中，周围一圈连珠，上沿起一个小尖；花纹到角尖前收成三角，角尖留素面 | `dragon_*`、`pearl`、`horn_borders`；龙形简化 |
| 角尖 | 佩戴时插白鸡羽 | `feathers` |
| 银扇片 | 一把单独的银扇，有自己的插针，插在两角之间。民族文化宫的一件由 12 片宽约 3 厘米的银片组成，扇柄錾凤戏牡丹 | `fan`：`fan_plate`、`fan_blades` 12 片、`fan_pin`；扇柄花纹没有做 |
| 银帽 | 高银帽，上口敞开，露出衬布，口沿堆满尖瓣银花；帽身有人骑马等成排的錾花和立体花朵；下沿密垂一排银坠 | `crown`、`crown_flowers`、`crown_rosettes`、`crown_fringe`；银花数量大大减少，成排的骑马人没有做 |

## 容易做错的地方

- 银角是薄片，不是立体的牛角。
- 银角不是直接立在帽顶上，而是用细针架高，走动时会颤动。
- 各地银角式样不同，资料分为西江、施洞、排调等型：台江施洞一带有另一种带银片和凤鸟的式样，这里没有做。
- 银角配银帽、项圈、压领成套穿戴；这里只做头饰。

## 用途与礼俗

- 盛装时佩戴，用于节日、婚嫁和迎宾，不是日常头饰。
- 「苗族银饰锻制技艺」2006 年列入第一批国家级非遗名录（Ⅷ-40，贵州省雷山县）。

## 尺寸依据

- 西江式：宽约 85 厘米，高约 80 厘米（中国网图片库）。民族文化宫的介绍说，最高的银角高、宽可达一米。
- 民族文化宫藏都匀「龙凤戏珠」银角：高 34、宽 46 厘米，重 240 克。它的角片和银扇与雷山式不同，只作小号银角的尺寸参考。
- 明尼阿波利斯美术馆藏苗族银角（28786）：著录 66 × 73.7 厘米，没有写产地。按照片比例，这个高度含羽毛和露出的插针，角片本身约高 51 厘米。当中宽约为总宽的 16%，靠近角尖处仍有约 8%。模型的收分照这件和郎德照片定，角尖到底多尖是估计。
- 民族文化宫藏雷山银角：馆方写宽 13.5 厘米，与照片和「银片宽约 3 厘米」都对不上，疑为笔误，没有采用。
- 银帽高约 13.5 厘米、口径约 20 厘米，按照片里与头模的比例估计。郎德式预设的 45 厘米也是估计。

## 来源

- [民族文化宫 · 苗族压花牛角形银头饰](https://www.cpon.cn/cms/a/7090.html)，两件馆藏的征集地、尺寸、银扇片数和纹样。

- [明尼阿波利斯美术馆 · Decorative Horns](https://collections.artsmia.org/art/28786)，2026-12-28 读过著录并看过照片，尺寸、角臂宽度、二龙戏珠与十二片银扇。
- 中国非物质文化遗产网：苗族银饰锻制技艺 — <https://www.ihchina.cn/project_details/14331/>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位银匠的作品。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-langde-crown.jpg` | 郎德寨的银帽和银角 | Anja Disseldorp | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:China_Langde_-_Miao_ceremony_(2006)_(2).jpg) |
| `refs/02-langde-horns.jpg` | 郎德寨几位女子的银角和银扇片 | Tianjin24 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Miao_women_in_Langde_village_(2006).jpg) |
| `refs/03-langde-full-set.jpg` | 郎德的银帽、银角和银扇，馆方标为 1960 年代，藏俄罗斯叶卡捷琳堡波克列夫斯基-科泽尔故居博物馆 | Commons 用户（署名见来源页） | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Miao_female_headgear_-_China,_1960s_-_Poklevsky-Kozell_House.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 中国网图片库：苗族银饰（西江式银角的尺寸、纹样、鸡羽） — <http://cn.chinagate.cn/photonews/2015-03/27/content_35172351_16.htm>

只见于搜索摘录：非遗名录编号。分歧：西江式银角的高度，一说约 80 厘米，一说 70 厘米。

---

## English summary

In full dress, Miao girls around Xijiang in Leishan, Guizhou, wear a pair of great silver horns, about 85 cm wide and 80 cm high. They are cut from thin sheet silver, with two dragons and a pearl raised about 1 cm in relief, and white chicken feathers are set on the tips. A separate fan of twelve silver blades is often pinned between them, and in nearby Langde the horns are smaller. Thin pins hold both clear of a tall, open-topped silver cap massed with flowers and fringed along the brow. Miao silversmithing has been on China's national intangible heritage list since 2006. The dragons and flowers are simplified here, and other regional styles, such as that of Shidong, are not covered.
