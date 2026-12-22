# 斜仁柱 · Conical pole lodge

- 本民族名称：鄂伦春族有语言、没有本民族文字，这里只写汉语音译。「斜仁柱」意为「木杆屋」，也写作仙人柱、斜人柱；「撮罗子」源自赫哲语，是东北对这类尖顶窝棚的通称
- 民族：鄂伦春族（内蒙古鄂伦春自治旗，黑龙江大兴安岭、黑河等地）；鄂温克族（叫希楞柱）、赫哲族也住类似的圆锥形房子，形制有差别
- 类别：居所

> 状态：v0.2（2026-12-23 对照照片重做围子和室内），资料经过联网检索并与百度百科对照（见文末「复核来源」）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 尺寸 | 地面直径一般 4–5.5 米，高约 3–4 米 | `diameter` 3.5–5.5 m；交叉点高度约为直径的 0.76 倍 |
| 骨架 | 先用两三根顶端带杈的主杆互相咬住（不用钉、不系绳），再把其余木杆依次斜搭上去，共二三十根；杆长 4–6 米，碗口到手腕粗，用桦木、落叶松或柳木 | `poles` 20–32；三根主杆带 `fork` |
| 顶部 | 木杆在交叉点以上参差伸出；交叉处套一个湿柳条拧成的圈加固 | 杆头伸出 0.35–0.9 米；`willow_hoop` |
| 门 | 开在背风向阳的一侧（多朝南、东南）；没有门框，两根门杆拉开，留出梯形门洞，约 1.5 米高 | 门朝 +Z |
| 夏季围子 | 桦树皮蒸软、晒平，用马尾或兽筋线缝成长条，从下往上一层压一层（上层压在下层外面，好排雨水） | `cover: birchBark`，门洞两侧 3 层、上面再盖数层；一片片桦皮左右相搭、上下相压 |
| 冬季围子 | 六七十张狍皮缝成两大一小三块，两块围住骨架，小块作门帘 | `cover: roeHide` |
| 烟口 | 围子不盖到顶，交叉点下面留出烟口，下雪时临时盖一块皮子 | 围子盖到交叉点高度的 82% |
| 门帘 | 夏天柳条、芦苇帘，冬天狍皮帘 | `door` |
| 室内 | 正对门是「玛路」，两侧各有一张铺位，火塘在正中 | `seat_of_honor`、`bed_*`、`hearth_*`；铺位尺寸为估计，悬挂的神盒没有做 |
| 搬迁 | 迁走时只把围子卷起来驮走，骨架留在原地，以后回来或别的猎人路过还能用 | `cover: frame` |

## 容易做错的地方

- **不是北美印第安帐篷（tipi）**：没有顶上两片可调的烟翼和外撑杆，围子不是一整张画满彩绘的帆布，圆锥也不是前缓后陡的斜锥。
- 桦皮的颜色有两种情况：旧资料说揭去外层白皮、蒸软后是浅黄褐色，默认按这个做；两张参考照片里的房子都是白面朝外，但一座是现代仿建，一座供人参观，不能证明旧时也这样。预设 `whiteBark` 按照片取色，**待核实**。
- 近代以后夏天也改用白布围盖，模型没有做。
- 杆头不要截齐在锥顶，要参差伸出。

## 礼俗

- 正对门的铺位叫「玛路」，是最尊贵的位置，供男性长辈和客人坐卧；上方的木杆上挂着装神偶的桦皮盒。妇女不坐「玛路」，也不到斜仁柱正后方去。
- 火塘在正中，不能跨过火、不能用刀拨火。
- 一个营地的几座斜仁柱要横着排成一排，不能前后排列，因为每座后面的树上挂着神盒。

**给游戏/场景使用者的建议**：几座斜仁柱横排成一列，不要围成圈或前后错开；不要把正后方当作可以随意走动的区域。

## 来源

- 百度百科：撮罗子 — <https://baike.baidu.com/item/%E6%92%AE%E7%BD%97%E5%AD%90/7129251>
- 维基百科：鄂伦春族 — <https://zh.wikipedia.org/zh-cn/%E9%84%82%E4%BC%A6%E6%98%A5%E6%97%8F>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一座具体的建筑。

## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-oroqen-museum-mohe.jpg` | 漠河北极镇鄂伦春民族博物馆的圆锥形建筑（现代仿建） | 颜邯 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Museum_of_Oroqen_People,_Aug_2019.jpg) |
| `refs/02-evenki-birch-bark.jpg` | 漠河附近的鄂温克族桦树皮房子，可见一块块叠压的桦皮 | 颜邯 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Evenki_tent_made_by_birchbark,_Aug_2019.jpg) |

## 复核来源

2026-12-09 编写时做过联网检索，并与百度百科对照。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- 鄂伦春族居住习俗 - 中国民族文化资源库（2026-12-23 读过原文；柳条圈、冬夏围子、三张铺位据此） — <http://www.minwang.com.cn/mzwhzyk/663688/686533/686536/633193/index.html>
- 鄂伦春族居住习俗 - 黑龙江省文化和旅游厅 — <https://wlt.hlj.gov.cn/wlt/c114266/201706/c00_31086892.shtml>
- 鄂伦春民居 - 大众网 — <https://www.dzwww.com/2011/dqmjzgh/cfzz/nmgelc/gk/201112/t20111227_6839411.htm>
- 人民日报海外版（2018-02-24）鄂伦春族生活报道 — <http://paper.people.com.cn/rmrbhwb/html/2018-02/24/content_1838072.htm>
- 一家人、四代房：见证鄂伦春族 70 年生活之变 - 新华网 — <http://www.news.cn/2023-10/14/c_1129916164.htm>

---

## English summary

The conical pole lodge is the traditional home of the Oroqen of the Greater and Lesser Khingan forests (the Evenki and Hezhe build similar ones). Two or three main poles with forks at the top lock together without nails or rope; twenty to thirty more lean on them, their tops crossing and sticking out unevenly above a willow hoop. In summer it is covered with steamed, sewn strips of birch bark laid from the bottom up so each row overlaps the one below; in winter with covers sewn from sixty or seventy roe-deer hides. A smoke hole is left at the top, and the door, a gap between two poles, faces away from the wind. When the camp moves, only the covers are taken. The seat opposite the door is the place of honor, under the family’s spirit boxes; lodges in a camp stand side by side in a row, never one behind another. It is not a tipi: there are no smoke flaps and no painted canvas.
