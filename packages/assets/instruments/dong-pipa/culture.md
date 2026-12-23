# 侗族琵琶 · Dong pipa

- 民族：侗族（贵州榕江、从江、黎平，广西三江、融水，湖南通道等地）
- 类别：乐器 · 弹拨乐器

> 状态：v0.2，形制和尺寸读过原文。2026-12-23 对照上海音乐学院东方乐器博物馆的藏品照片重做了琴头、琴杆、琴箱和绸花。没有找到开放授权的照片，外形依据文字和一张不能转载的馆藏照片。侗族没有传统文字，所以不写民族文字名称。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 分大、中、小三种。大琵琶全长 100–110 厘米，音箱长 20–26 厘米、宽 16–20 厘米、厚 6–8 厘米 | `size`：105、76、58 厘米 |
| 馆藏对照 | 中国艺术研究院藏大琵琶全长 101 厘米，琴箱长 21、宽 16、厚 6 厘米，琴头长 24 厘米；藏小琵琶全长 58 厘米，面宽 10.5、箱厚 3 厘米。上海音乐学院藏一件长 119 厘米，琴箱长 33、宽 25.8、厚 9 厘米 | 大琵琶琴箱取 25 × 19 × 7.5 厘米，琴头长 25 厘米；小琵琶取一般记载的 18 × 12 × 4.5 厘米 |
| 音箱 | 一整块木料挖出腹腔，粘桐木或杉木面板，板厚约 0.5 厘米；形状有倒桃形、椭圆、倒梯形、长方等 | `box`、`soundboard`；`body`：倒桃形（上宽下窄）、椭圆、倒梯形 |
| 音孔 | 面板中部开几个小圆孔，有的呈「品」字形排列 | `sound_holes` |
| 琴杆 | 窄而薄，正面平，背面半圆，无品；在几个音位钉低矮的金属标记 | `neck`、`markers` |
| 琴头 | 扁而宽，多呈扁铲形，长约 20 厘米，顶端朝上或向后弯；中开长方形穿底弦槽，两侧三到五个弦轴，轴长 8–12 厘米 | `head`（弦槽是通的，弦绕在槽里的轴上）、`pegs` |
| 弦 | 三到五根，丝弦、钢丝弦或牛筋弦；四弦者中间两根同音 | `strings` |
| 绸花 | 馆藏照片里弦轴处扎一朵红绸花，没有长飘带 | `ribbon`（推定为常见装饰，来源只有这一张照片） |

## 容易做错的地方

- 和汉族琵琶完全不同：没有梨形大音箱，也没有相品。外形更像三弦或蒙古族四弦。
- 坐着演奏，琴箱放在右腿上，琴头斜向左上方。

## 用途与礼俗

- 大琵琶为侗族大歌和叙事长歌伴奏，常由中老年男子夜里自弹自唱；小琵琶多用于自弹自唱的琵琶歌。侗琵琶也用于侗戏、节庆歌会和青年对歌。
- 明代《贵州图经新志》已记载侗族男子「弹琵琶」。
- 「侗族琵琶歌」列入国家级非遗名录（2006 年）。

## 来源

- 百度百科：侗族琵琶 — <https://baike.baidu.com/item/%E4%BE%97%E6%97%8F%E7%90%B5%E7%90%B6/251326>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

没有找到开放授权的照片，所以这里没有放参考图片。

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 搜狐转载：侗族大琵琶（尺寸、材料、琴头、定弦、用法、中国艺术研究院的大琵琶） — <https://www.sohu.com/a/244648935_534781>
- 易教网转载：侗族小琵琶（尺寸、形制、中国艺术研究院的小琵琶） — <https://www.eduease.com/zixun_info-id-2623.htm>
- 上海音乐学院东方乐器博物馆：侗琵琶（音箱形状、弦数、大中小的用途，藏品长 119 厘米） — <https://bowuguan.shcmusic.edu.cn/2026/0831/c548a62015/page.htm>

中琵琶的 76 厘米没有找到可靠出处；搜索摘要提到中国艺术研究院一件中琵琶全长 64 厘米，原文没读到。

只见于搜索摘录：琵琶歌的非遗名录年份。分歧：上音的藏品全长 119 厘米，比常说的大琵琶 100–110 厘米更长。

---

## English summary

The Dong pipa shares only its name with the Chinese pipa. It is a long-necked lute with a small flat box, hollowed from one block and faced with paulownia or fir, and a narrow unfretted neck with a few small metal markers. The broad spade-shaped head bends back to a point, and the strings wind on three to five pegs inside a slot cut right through it. Large ones, about a meter long, accompany the Dong grand songs and long sung narratives, often played at night by an older man who sings alone. Small ones go with the pipa songs a singer plays alone, and the instrument also appears in Dong opera, festival song gatherings and courting songs. The sung tradition is on China's national heritage list. No openly licensed photograph was found, so the form follows written descriptions; the red silk knot comes from a single museum photograph.
