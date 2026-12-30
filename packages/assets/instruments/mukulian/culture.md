# 木库莲 · Daur jaw harp

- 本民族名称：达斡尔族有自己的语言，清代曾借用满文字母拼写（「达呼尔文」），今天没有通行的本民族文字，这里只写汉语音译：「木库莲」（也写作「木库连」）
- 民族：达斡尔族；鄂温克、鄂伦春、蒙古等民族也有口弦，本模型只代表达斡尔族的金属口弦
- 类别：乐器 · 口弦

> 状态：已经过一轮联网复核（见文末「复核来源」）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 一般长约 10 厘米；达斡尔民族博物馆的一级品通长 11.10、通宽 3.8、通高 0.55 厘米 | `length` 9–13 cm，`bowWidth` 2.6–4.4 cm，默认取馆藏尺寸 |
| 琴架 | 弯成钳形，尾端是圆圈，前端两股平行；外形有「形似葫芦」（博物馆）、像张开的弓箭、像钥匙、像锥子几种说法。材料说法不一：钢或铜（多数资料）、铁（《内蒙古日报》、内蒙古区情网）；博物馆那件是黄铜架配钢簧 | `frame` |
| 琴簧 | 薄钢片，锻成楔形，根部宽、尖端窄；根部铆在琴架尾端 | `tongue`、`rivet` |
| 簧尖 | 伸出琴架外，弯起成弹拨用的弯头 | `tipBend`（没有直接记载，默认按馆藏通高 0.55 厘米推算） |
| 缝隙 | 琴簧与琴架之间 0.5–1 毫米，缝小声音清亮，缝大声音浑厚 | `gap` |

## 容易做错的地方

- 不是竹口弦，也不是多片的铜口弦：木库莲只有一个琴架、一片簧。
- 木库莲的造型简练。区情网提到琴身上有「钢雕」纹饰，但没有给出图样，模型没有做；网上配图里镶宝石、雕鹰兽、挂流苏的口弦，没有资料说明是传统木库莲，不宜照搬。
- 平时没有特别的包装，只有一个木质小盒，盒上有雕饰；模型暂未做。
- 簧不能碰到琴架的两股，否则发不出声。

## 用途与礼俗

- 左手握住尾端，把琴架前段含在唇齿之间，右手食指弹拨簧尖，靠口腔的形状改变音高和音色。音量很小，音域不到五度。
- 过去男子进山狩猎多日不归，妇女在家弹木库莲寄托思念；也常模仿鸟兽的叫声。
- 「木库莲」2007 年列入内蒙古自治区级非遗名录（据百度百科），「木库莲制作技艺」2022 年列入第七批自治区级名录；「达斡尔族木库莲」（齐齐哈尔市梅里斯达斡尔族区）2024 年列入黑龙江省第七批省级名录。

## 来源

- 百度百科：木库莲 — <https://baike.baidu.com/item/%E6%9C%A8%E5%BA%93%E8%8E%B2/12595418>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

下面这张是开放授权的黄铜口弦同类参考图，不是达斡尔族木库莲的实物。它只用于核对金属口弦的钳形琴架、单片琴簧和尾端圆环，尺寸、材料组合和纹饰仍以达斡尔族博物馆资料为准。

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-brass-jaw-harp.jpg` | 黄铜口弦同类照片 | Jagdishgita | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Brass_jews_harp.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 《内蒙古日报》/内蒙古新闻网：铁簧凝匠心 唇齿传清音（含博物馆藏品尺寸和制作工序） — <https://jswm.nmgnews.com.cn/system/2026/09/15/030399552.shtml>
- 梅里斯文旅/澎湃新闻：达斡尔人传统乐器木库莲 — <https://www.thepaper.cn/newsDetail_forward_8947765>
- 莫力达瓦达斡尔族自治旗达斡尔民族博物馆：近现代达斡尔族木库莲（长、宽、高） — <https://mqdwemzbwg.cn/contents/180/269.html>
- 内蒙古区情网：木库莲制作技艺（外环材料、木盒、2022 年名录） — <https://nmgqq.com.cn/quqinggailan/neimengguyinxiang/qita/2024-07-23/31699.html>
- 黑龙江省人民政府：第七批省级非遗名录 — <https://www.hlj.gov.cn/hlj/c108376/202401/c00_31702836.shtml>

复核用联网模型逐条检查，再打开上列网页核对原文，原文里找不到依据的说法没有采用。

---

## English summary

The jaw harp of the Daur. A bar of steel, iron or brass is bent into a tongs-shaped frame with a rounded closed end, usually about 10 cm long (a first-grade piece in the Daur museum, with a brass frame and steel tongue, measures 11.1 × 3.8 × 0.55 cm). A thin, wedge-shaped steel tongue is riveted at the closed end, runs between the two arms with a gap of only 0.5–1 mm, and ends in a bent plucking tip. The player holds the closed end in the left hand, places the arms between lips and teeth and plucks with the right forefinger, shaping the sound with the mouth. Women played it to express longing while men were away hunting. The form is simple, and the instrument is kept in a small carved wooden case (not modeled).
