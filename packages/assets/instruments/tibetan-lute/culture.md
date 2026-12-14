# 扎木聂（扎念琴） · Tibetan six-string lute

- 本民族名称：སྒྲ་སྙན（汉语称「扎木聂」「扎念琴」「六弦琴」）
- 民族：藏族
- 类别：乐器 · 弹拨乐器

> 状态：v0.1，形制读过原文；尺寸数字只见于搜索摘录，音箱轮廓细节是推定的（见文末）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 全长约 108 厘米，音箱长约 29 厘米；改良的低音琴全长约 126 厘米、音箱约 48 厘米 | `length`、`soundbox` |
| 音箱 | 半葫芦形，上部较小呈棱形，下部较大呈椭圆形 | `body`，上小下大、中间收腰 |
| 蒙皮 | 山羊皮或獐子皮；20 世纪 60 年代起的改良琴蒙蟒皮 | `skin`，蒙在下部 |
| 音孔 | 花朵形，不是单个大圆孔 | `sound_hole`、`rosette` |
| 琴杆 | 细长，无品 | `neck` |
| 琴头 | 向后弯成半弧，六个弦轴分列两侧，顶端雕龙头或无饰 | `head_arc`、`pegs`、`dragon_*` |
| 琴弦 | 六根，两根一组，共三组 | `strings` |

## 容易做错的地方

- 六根弦分三组，不是均匀排开；琴杆上没有品。
- 琴头是向后弯的弧，不是直的。
- 弦轴左右各三个。

## 用途与礼俗

- 演奏时琴挎在肩上，左手按弦，右手用牛角拨子弹；也常席地坐弹，或边弹边舞。
- 用于歌舞和弹唱伴奏，也用于合奏和独奏。
- 「藏族扎木聂弹唱」2008 年列入第二批国家级非遗名录（Ⅱ-131，青海省海南藏族自治州）。
- 蟒皮来自受保护的动物，模型只做出花纹。

## 来源

- 中国非物质文化遗产网：藏族扎木聂弹唱 — <https://www.ihchina.cn/project_details/12733/>
- 百度百科：扎年琴 — <https://baike.baidu.com/item/%E6%89%8E%E5%B9%B4%E7%90%B4/9372816>

模型依据的是通用形制，龙头和饰边是自拟的简化造型，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-met-early-lute.jpg` | 14–16 世纪的早期琴（大都会艺术博物馆藏） | 未署名（大都会艺术博物馆） | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Sgra-Snyan_MET_DP302734.jpg) |

这件早期琴上下两个腔都蒙皮，是少见的古老形式，和今天通行的琴不同，这里只用来参考琴头弯弧和弦轴。没有找到近现代扎木聂的开放授权照片。

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 洪啸音乐教育工作站：扎木聂（形制、蒙皮、演奏；页面上的尺寸数字缺失） — <https://2004.hongxiao.com/YQKU/146ZAMULIE.HTM>
- 维基百科（英文）：喜马拉雅六弦琴（三组双弦、花形音孔、藏文写法） — <https://en.wikipedia.org/wiki/Dramyin>

只见于搜索摘录：全长和音箱的尺寸、非遗名录编号。

---

## English summary

The six-string lute of the Tibetans accompanies song and dance. Its body resembles half a gourd, small above and large below, faced with goat or deer skin; modern instruments developed since the 1960s use python skin, shown here only as a pattern. The long neck has no frets, and the head bows backward in a half arc with three pegs on each side, ending in a carved dragon or left plain. The six strings run in three pairs and are plucked with a horn pick, the lute slung from the shoulder. The traditional size is about 108 cm. Singing to this lute has been on China's national intangible heritage list since 2008 (Hainan Tibetan Autonomous Prefecture, Qinghai). The exact outline of the body, the rosette and the dragon head are our simplifications.
