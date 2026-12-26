# 芦笙 · Lusheng

- 民族：苗族、侗族；瑶、水、仡佬、布朗等民族也使用
- 类别：乐器 · 吹奏乐器（簧管）

> 状态：v0.2，形制和尺寸读过原文；2026-12-26 按台湾史语所一件贵州苗族芦笙的馆藏照片改正笙斗轮廓、管距和管脚。仍没有开放授权的近景照片。

## 形制要点（建模依据）

依据黔东南的苗族六管芦笙。

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 笙斗 | 杉木挖空合成的纺锤形气箱，长 46–56 厘米、宽 4–9 厘米，外箍篾圈五至七道，涂桐油。馆藏那件插管处鼓腹，肩部收住，接一段占全长六成多的细颈，另一端留一小截细尾；箍有十几道，多在颈上 | `wind_chest`、`chest_hoops`（10 道） |
| 吹口 | 笙斗细端接一根竹管，长约 15 厘米、外径约 1.8 厘米 | `blowpipe` |
| 笙管 | 白竹，直径约 1.2 厘米，分两排以 75–90 度插进笙斗，下端露出一截管脚；馆藏那件管脚约占管长的八分之一，同排的管子之间空出约一管宽 | `pipes`；`pipes` 参数可选四、六、八管 |
| 按音孔 | 每管靠近笙斗处开一个圆孔 | `finger_holes` |
| 簧片 | 响铜制，装在入斗处，外面看不到 | 没有做 |
| 共鸣筒 | 笙管上端套较粗的竹筒，或竹篾编的喇叭 | `resonator` |
| 大小 | 一套五种，管高从 7 厘米到 2 米多 | `height` 0.5–1.6 m |

## 容易做错的地方

- 笙管穿过笙斗，下面露出一截，不是插在笙斗表面。
- 六根管长短不一，成阶梯状；不是等长的排箫。
- 和汉族的笙不同：笙斗是长纺锤形，带长吹管，不是碗形。

## 用途与礼俗

- 用于芦笙会、跳坡、踩堂等节日，也用于婚丧等场合；边吹边舞，大小芦笙成队合奏。
- 资料说芦笙在苗族人心目中是神圣、珍贵的。使用这个模型时请尊重这一点。
- 「苗族芦笙制作技艺」列入国家级非遗名录（Ⅷ-33，2006 年）；「芦笙音乐」列入国家级非遗名录（Ⅱ-129，2008 年，含侗族芦笙和苗族芒筒芦笙）。

## 来源

- 百度百科：苗族芦笙制作技艺 — <https://baike.baidu.com/item/%E8%8B%97%E6%97%8F%E8%8A%A6%E7%AC%99%E5%88%B6%E4%BD%9C%E6%8A%80%E8%89%BA/8085083>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-lusheng-gathering.jpg` | 广西苗族年节的芦笙队，大小芦笙合奏 | Moreven | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Guangxi,_China,_annual_traditional_songs_and_dances_of_the_Miao_ethnic_group,_rare_buildings_of_ethnic_minorities_07.jpg) |
| `refs/02-old-painting.jpg` | 旧时图册中吹芦笙的苗族男子 | 佚名 | 公有领域 | [Commons](https://commons.wikimedia.org/wiki/File:Miao_dance.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 中国文物网：苗族芦笙制作技艺（构造、尺寸、共鸣管、民俗） — <http://www.wenwuchina.com/article/201715/287692.html>
- 洪啸音乐教育工作站：芦笙（民族分布、管数、共鸣筒） — <https://old.hongxiao.com/DY/Article/musicnatural/chianUSA/minyuechuiguanlei/huangguan/200509/415.html>
- 中央研究院历史语言研究所历史文物陈列馆：苗族芦笙 E00181（贵州，1946 年入藏；2026-12-26 读，已看图，没有标尺寸） — <https://museum.sinica.edu.tw/en/collection/4/item/1444/>
- 维基百科（中文）：芦笙（名录编号） — <https://zh.wikipedia.org/zh-cn/%E8%98%86%E7%AC%99>

---

## English summary

The lusheng is a mouth organ of the Miao, the Dong and several neighboring peoples. Usually six bamboo pipes, in two rows, pass right through a spindle-shaped fir-wood wind chest about half a meter long, with a thin bamboo blowpipe at one end. Each pipe has a bronze reed hidden inside the chest and a finger hole just above it. A wider bamboo tube, or a cone woven of bamboo strips, makes the main pipes louder. Instruments come in sets from a hand's length to over two meters, and are played by dancing groups at festivals. They are treasured objects in Miao life. We found no openly licensed close-up, so the chest, the spacing of the pipes and their short feet follow a museum photograph of a Guizhou piece at Academia Sinica. Its pipes fan out slightly; here they stand parallel.
