# 木库莲 · Daur jaw harp

- 本民族名称：达斡尔族有语言、没有通行的传统文字，这里只写汉语音译：「木库莲」（也写作「木库连」）
- 民族：达斡尔族；鄂温克、鄂伦春、蒙古等民族也有口弦，本模型只代表达斡尔族的金属口弦
- 类别：乐器 · 口弦

> 状态：v0.1，资料经过联网检索并与百度百科对照（见文末「复核来源」）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 一般长约 10 厘米；达斡尔民族博物馆的一级品通长 11.1 厘米 | `length` 9–13 cm，默认 11 cm |
| 琴架 | 弯成钳形，尾端是圆圈，前端两股平行；外形像张开的弓箭，也有人说像一把钥匙。材料说法不一：钢或铜（多数资料）、铁（《内蒙古日报》）；博物馆那件是黄铜架配钢簧 | `frame`；`bowWidth`（文献没有给出圈宽，按照片比例推定） |
| 琴簧 | 薄钢片，锻成楔形，根部宽、尖端窄；根部铆在琴架尾端 | `tongue`、`rivet` |
| 簧尖 | 伸出琴架外，弯起成弹拨用的弯头 | `tipBend`（弯头高度是推定值） |
| 缝隙 | 琴簧与琴架之间 0.5–1 毫米，缝小声音清亮，缝大声音浑厚 | `gap` |

## 容易做错的地方

- 不是竹口弦，也不是多片的铜口弦：木库莲只有一个琴架、一片簧。
- 传统木库莲很朴素。镶宝石、雕鹰兽、挂流苏的口弦多是其他地区或当代的工艺品，网上常和木库莲的照片混在一起。
- 簧不能碰到琴架的两股，否则发不出声。

## 用途与礼俗

- 左手握住尾端，把琴架前段含在唇齿之间，右手食指弹拨簧尖，靠口腔的形状改变音高和音色。音量很小，音域不到五度。
- 过去男子进山狩猎多日不归，妇女在家弹木库莲寄托思念；也常模仿鸟兽的叫声。
- 2007 年列入内蒙古自治区级非遗名录，2024 年列入黑龙江省级非遗名录（据百度百科）。

## 来源

- 百度百科：木库莲 — <https://baike.baidu.com/item/%E6%9C%A8%E5%BA%93%E8%8E%B2/12595418>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

Wikimedia Commons 上没有找到木库莲的开放授权照片，待补。

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 《内蒙古日报》/内蒙古新闻网：铁簧凝匠心 唇齿传清音（含博物馆藏品尺寸和制作工序） — <https://jswm.nmgnews.com.cn/system/2026/09/15/030399552.shtml>
- 梅里斯文旅/澎湃新闻：达斡尔人传统乐器木库莲 — <https://www.thepaper.cn/newsDetail_forward_8947765>

---

## English summary

The jaw harp of the Daur. A bar of steel, iron or brass is bent into a tongs-shaped frame with a rounded closed end, usually about 10 cm long (a first-grade piece in the Daur museum, with a brass frame and steel tongue, measures 11.1 cm). A thin, wedge-shaped steel tongue is riveted at the closed end, runs between the two arms with a gap of only 0.5–1 mm, and ends in a bent plucking tip. The player holds the closed end in the left hand, places the arms between lips and teeth and plucks with the right forefinger, shaping the sound with the mouth. Women played it to express longing while men were away hunting. Traditional pieces are plain; heavily ornamented jaw harps are usually from elsewhere or modern.
