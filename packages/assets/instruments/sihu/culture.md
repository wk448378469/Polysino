# 四胡 · Sihu

- 本民族名称：ᠳᠥᠷᠪᠡᠨ ᠤᠲᠠᠰᠤᠲᠤ ᠬᠤᠭᠤᠷ（传统蒙古文），意为「四弦胡尔」。这是内蒙古非遗名录和官方媒体通行的写法；「四耳胡尔」是地方口语里的叫法
- 民族：蒙古族，主要流传在内蒙古东部（通辽科尔沁、兴安盟科右中旗等，科右中旗被称为「四胡之乡」）和吉林前郭尔罗斯、黑龙江杜尔伯特等地；鄂尔多斯、察哈尔的合奏里也用。汉族说唱、戏曲里也有四胡，形制和用法不同，本资产只表现蒙古族四胡
- 类别：乐器 · 拉弦乐器

> 状态：模型 v0.2，2026-12-23 按大都会博物馆、奥克兰博物馆和蒙古国国家博物馆的三件实物照片，以及科右中旗匠人的田野调查重做。资料经过联网检索并与百度百科对照（见文末「复核来源」）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 类型 | 高音四胡（约 80 厘米，琴筒长 14 厘米）、中音四胡（约 90 厘米，琴筒长 16 厘米）、低音四胡（大四胡，约 105–110 厘米，琴筒长 20–30 厘米） | `size`：`treble` / `middle` / `bass` |
| 琴筒 | 最常见八角形，也有圆筒、六角形；多用红木、紫檀，民间也用杏木、整木掏空；中音四胡多用黄铜板卷成圆筒。前口蒙蟒皮或牛皮，传统牧区低音四胡蒙羊皮、牛犊皮。后口敞开，加边框，不像二胡那样装雕花音窗。八角筒前口外径 8–10 厘米。三件馆藏的琴杆都穿在离蒙皮约三分之一处，不在筒身正中，也不在后端 | `body`；蒙皮包住前口外沿；颜色 `bodyColor`、`skinColor` |
| 琴杆 | 前后略宽的椭圆截面，直径 1.9–2.4 厘米；上段装弦轴处变成方形，宽 2.4–2.6 厘米。穿过琴筒、从筒底露出。中部和下部包铜皮或镶象牙。牧区低音四胡为了马上携带，琴杆分上下两截，接口包铜皮 | `neck`、`peg_box`、`neck_sleeves`；低音时加 `neck_joint` |
| 琴头 | 朴素的平顶或微向后弯的弯月形，常嵌骨片或螺钿 | `head`：`crescent` / `flat` |
| 弦轴 | 四个弦轴从琴杆背面插入，前后贯通，上下排成一列，手柄都在背面。轴长约 17 厘米，前细后粗，轴端加骨片；弦绕在前面的细端上，越高的轴伸出越长，弦才互不相碰 | `peg_1`…`peg_4`、`peg_cap_*` |
| 琴弦 | 四根，1、3 弦同音，2、4 弦同音，两组相差五度；传统用丝弦，现代多用钢丝弦 | `string_*` |
| 千斤、琴码 | 琴杆中上部用丝绳缠绕的千斤把弦拉向琴杆；琴码立在蒙皮中央，是小拱桥形。科右中旗的胡庆海师傅用加长的骨质琴码，减轻蒙皮所受的压力 | `qianjin`、`bridge` |
| 琴弓 | 细竹弓杆，长 75–78 厘米，两头弯起，弓毛系在两端。弓杆中部常包铜皮，演奏时敲琴筒打节拍。两股马尾弓毛分别夹在第 1、2 弦和第 3、4 弦之间，不拉时也不取下 | `bow`：`bow_stick`、`bow_hair_a` / `bow_hair_b`、`bow_wrap` |
| 琴托 | 现代四胡在琴筒下装木琴托；老式的没有，弦拴在琴杆尾端 | `foot`；关掉时用 `tail_cord` 拴弦 |

## 资料有出入的地方

- 琴筒长度：百度百科说低音四胡筒长 20–30 厘米；徐英引《中华乐器大典》的规格表，低音四胡木筒只有 13.7–13.9 厘米，胡庆海师傅做的是 14 厘米。模型的低音取前一种说法的 25 厘米，两种说法并列待核。
- 弦轴方向：蒙古族四胡的弦轴都从背面插入；奥克兰博物馆那件是两左两右的竹杆胡琴，不能用来说明弦轴的方向。

## 容易做错的地方

- **不要雕马头**。马头是马头琴的标志，四胡的琴头是素面的。
- 弦轴不是左右各两个，而是一列四个，从背面插入。
- 弓毛分两股，分别夹在弦之间；只做一股就成了二胡的样子。
- 不要直接拿二胡改：二胡后口有雕花音窗，四胡后口敞开；低音四胡的琴筒比二胡大得多。

## 音乐与礼俗

- 演奏时坐着，琴筒竖放在左腿根上，左手按弦，右手持弓。高音四胡多独奏、合奏；低音四胡为乌力格尔（说书）、好来宝（说唱）伴奏，艺人有时用弓杆敲琴筒、用手指弹弦。
- 「蒙古族四胡音乐」2006 年列入第一批国家级非遗名录。
- 来源里没有查到专门针对四胡的禁忌。和马头琴等乐器一样，琴挂在蒙古包里的尊位，不随手扔在地上或门口，不从琴上跨过。

## 来源

- 维基百科：四胡 — <https://zh.wikipedia.org/wiki/四胡>
- Wikipedia: Sihu (instrument) — <https://en.wikipedia.org/wiki/Sihu_(instrument)>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一位制作者的具体作品。

## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-met-four-string.jpg` | 大都会艺术博物馆藏四胡，平放，可见一列四个弦轴 | The Metropolitan Museum of Art | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Sihu1234.jpg) |
| `refs/02-auckland.jpg` | 奥克兰博物馆藏竹杆四弦胡琴，弦轴两两反向，只参考琴杆穿筒的位置 | Auckland Museum | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Sihu_(Castle_Collection).jpg) |
| `refs/03-hexagonal-two-pegs.jpg` | 六角琴筒、两个弦轴的胡琴，不是四胡，只参考弓的弯头 | Epoxyi | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Huuchir.jpg) |
| `refs/04-national-museum-mongolia.jpg` | 蒙古国国家博物馆藏四弦胡琴（金属圆筒） | Gary Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongolian_Traditional_Culture_Khuuchir_String_Instrument_(35320891920).jpg) |

Commons 上没有找到明确标注为内蒙古蒙古族四胡的照片，以上是同类四弦胡琴，可作形制参考。

## 复核来源

2026-12-09 编写时做过联网检索，并与百度百科对照。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- 百度百科：蒙古族四胡 — <https://baike.baidu.com/item/%E8%92%99%E5%8F%A4%E6%97%8F%E5%9B%9B%E8%83%A1/7822043>
- 蒙古族四胡音乐（科尔沁右翼中旗） - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/12500/>
- 蒙古族四胡音乐（前郭尔罗斯） - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/12498/>
- Sihu - The Metropolitan Museum of Art — <https://www.metmuseum.org/art/collection/search/500614>
- 徐英：蒙古四胡制作的田野考察 - 艺术人类学，弦轴、弓长、琴码和包铜 — <http://www.artanthropology.com/show.aspx?id=1008&cid=39>
- 四胡 - 中国民族乐器介绍（洪啸音乐），琴杆、琴筒和琴弓尺寸 — <https://old.hongxiao.com/YQKU/157SIHU.HTM>
- 蒙古族传统乐器 - 中国民族文化资源库 — <http://www.minwang.com.cn/mzwhzyk/674771/682440/682443/669443/index.html>
- 内蒙古区情网（蒙古文版，名称写法） — <https://mwnew.nmgqq.com.cn/nmg01/duoyu/2021-01-04/889.html>

---

## English summary

The sihu is the Mongolian four-string fiddle of eastern Inner Mongolia (Horqin) and neighboring Jilin and Heilongjiang. A long round neck passes through a resonator, most often octagonal hardwood (the middle size often rolled brass), faced with python or cow skin and open at the back. Four long tapering pegs pierce the upper neck from the back in a single row, with the strings wound on their front tips; the head is plain, flat or curving slightly back, never a carved horse head. Strings 1 and 3 and strings 2 and 4 are tuned in unison pairs a fifth apart, and the bow hair is split into two hanks permanently threaded between them. Treble, middle and bass sizes exist; the large bass sihu, whose neck comes apart for carrying on horseback, accompanies uliger storytelling. Mongolian sihu music has been on China's national intangible heritage list since 2006.
