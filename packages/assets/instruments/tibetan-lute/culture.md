# 扎木聂（扎念琴） · Tibetan six-string lute

- 本民族名称：སྒྲ་སྙན（汉语称「扎木聂」「扎念琴」「六弦琴」）
- 民族：藏族
- 类别：乐器 · 弹拨乐器

> 状态：v0.2，2026-12-23 按大吉岭喜马拉雅西藏博物馆的一件近现代琴重做轮廓。尺寸数字只见于搜索摘录，但照片里音箱约占全长 27%，和 29 / 108 厘米相符。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 全长约 108 厘米，音箱长约 29 厘米；改良的低音琴全长约 126 厘米、音箱约 48 厘米。V&A 博物馆一件 19 世纪的六弦琴长 86.4 厘米、最宽 19.7 厘米 | `length`、`soundbox` |
| 音箱 | 半葫芦形，上部较小，下部较大；照片里下腔近圆形，上腔短而宽 | `body`，上小下大、中间收腰；上腔盖蓝色木面板 `upper_panel` |
| 蒙皮 | 山羊皮或獐子皮，两件参考实物的皮面都带绿色，几乎铺到下腔边缘；20 世纪 60 年代起的改良琴蒙蟒皮 | `skin`，蒙在下部 |
| 音孔 | 文字资料说是花朵形；照片里是两头卷起的云头形 | 按照片做成云头，`sound_hole` |
| 琴杆 | 细长，无品；根部很宽，用近一半的长度才慢慢收细，上面画宝珠、花瓣和彩带 | `neck`、`neck_*` |
| 琴头 | 向后弯成半弧，六个弦轴分列两侧，末端向前卷回、龙头朝下，也有无饰的 | `head_arc`、`pegs`、`dragon_*` |
| 背带 | 演奏时挎在肩上；`refs/02` 琴侧系着一条彩色织带，上端绕在琴杆的色带处，下端在音箱下侧 | `strap`（2026-12-29 补），红绿两色取大意，下端的扣钉是推定 |
| 琴弦 | 六根，两根一组，共三组 | `strings` |

## 容易做错的地方

- 六根弦分三组，不是均匀排开；琴杆上没有品。
- 琴头是向后弯再卷回来的弧，不是直的；龙头朝下垂，不是昂着头。
- 琴杆不是从头到尾一样细，根部像喇叭口一样接到音箱上。
- 弦轴左右各三个。模型中每侧三根弦从外向内，依次接到从低到高的三根弦轴上。走线和轴距为建模推定。

## 用途与礼俗

- 演奏时琴挎在肩上，左手按弦，右手用牛角拨子弹；也常席地坐弹，或边弹边舞。
- 用于歌舞和弹唱伴奏，也用于合奏和独奏。
- 「藏族扎木聂弹唱」2008 年列入第二批国家级非遗名录（Ⅱ-131，青海省海南藏族自治州）。
- 蟒皮来自受保护的动物，模型只做出花纹。

## 来源

- 中国非物质文化遗产网：藏族扎木聂弹唱 — <https://www.ihchina.cn/project_details/12733/>
- 百度百科：扎年琴 — <https://baike.baidu.com/item/%E6%89%8E%E5%B9%B4%E7%90%B4/9372816>
- V&A 博物馆：弦乐器 IM.198-1937（西藏，19 世纪；六弦、龙头，木胎包錾花黄铜，嵌绿松石和珊瑚；2026-12-26 读，已看图） — <https://collections.vam.ac.uk/item/O452335/>

默认模型的音箱宽 19.4 厘米，和这件的最宽处相近。它通体包铜，音箱占全长近一半，模型没有做这种样式。

模型依据的是通用形制，龙头和彩绘是简化造型，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-met-early-lute.jpg` | 14–16 世纪的早期琴（大都会艺术博物馆藏） | 未署名（大都会艺术博物馆） | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Sgra-Snyan_MET_DP302734.jpg) |
| `refs/02-himalayan-tibet-museum.jpg` | 大吉岭喜马拉雅西藏博物馆的彩绘六弦琴，展签写“西藏吉他”（裁切并提亮） | Amitabha Gupta | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Exhibits_on_the_ground_floor_of_Himalayan_Tibet_Museum_in_Darjeeling_26.jpg) |

第一件早期琴上下两个腔都蒙皮，是少见的古老形式，和今天通行的琴不同，这里只用来参考琴头弯弧和弦轴。第二件是模型轮廓、音孔和彩绘布局的主要依据，彩绘纹样只取大意；它收藏在印度，国内各地的琴是否同样，还缺照片对照。

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 洪啸音乐教育工作站：扎木聂（形制、蒙皮、演奏；页面上的尺寸数字缺失） — <https://2004.hongxiao.com/YQKU/146ZAMULIE.HTM>
- 维基百科（英文）：喜马拉雅六弦琴（三组双弦、花形音孔、藏文写法） — <https://en.wikipedia.org/wiki/Dramyin>

只见于搜索摘录：全长和音箱的尺寸、非遗名录编号。

---

## English summary

The six-string lute of the Tibetans accompanies song and dance. Its body resembles half a gourd, small above and large below, faced with goat or deer skin; modern instruments developed since the 1960s use python skin, shown here only as a pattern. The long neck flares into the body and has no frets. The head bows backward and curls forward again, with three pegs on each side, ending in a carved dragon or left plain. The six strings run in three pairs and are plucked with a horn pick, the lute slung from the shoulder. The traditional size is about 108 cm; a 19th-century brass-clad lute in the V&A is 86.4 cm long and 19.7 cm wide. Singing to this lute has been on China's national intangible heritage list since 2008 (Hainan Tibetan Autonomous Prefecture, Qinghai). The outline, cloud-shaped sound hole and painted neck follow a modern lute in the Himalayan Tibet Museum, Darjeeling. The dragon head and painting are simplified.
