# 狍头皮帽 · Roe-deer head hat

- 本民族名称：鄂伦春族有语言、没有本民族文字，这里不写音译；汉语也叫狍头帽、狍角帽
- 民族：鄂伦春族；鄂温克族、达斡尔族也有类似的狍头帽
- 类别：饰品 · 帽子

> 状态：v0.1，资料经过联网检索并与百度百科对照（见文末「复核来源」）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 帽体 | 整只狍子头剥下的头皮，去骨、鞣制后定型成头盔状；里面缝布衬或灰鼠皮。馆藏实物高约 25 厘米、直径约 21 厘米 | `cap`、`muzzle` |
| 口鼻 | 保留狍子原来的吻部轮廓，帽子前端自然向前凸出 | `muzzle`、`nose` |
| 眼睛 | 眼窝不留空，用皮子补上：常见白皮打底、上面缝圆形黑皮作眼珠 | `eye_patch_*`、`eye_*` |
| 耳朵 | 常把原耳割下，另用狍皮缝成挺立的假耳（一说是怕远处的同伴把戴帽的人误当成狍子射击）；也有保留原耳的 | `ear_*` |
| 角 | 用真狍角。只有公狍长角：角短，约 20 厘米，三叉，没有眉叉，基部有一圈粗糙的角座。成年男子多戴带角的，妇女和孩子多戴无角或小角的 | `antlers` |
| 帽耳 | 帽口加缝一圈 10–15 厘米宽的毛皮（狍皮或猞猁皮），平时翻上去，严寒时放下，护住耳朵、两腮和后颈上缘 | `flaps`：`up` / `down` |
| 饰块 | 前额正中用黑皮补绣饰块、云卷纹，边上缝红、黄、绿彩色布条 | `embroidery` |
| 颜色 | 冬皮灰褐、黄褐；夏皮短而棕红（鄂伦春人叫「红杠子」） | 预设 `winter` / `summer` |

## 用途与礼俗

- 大兴安岭冬天零下三四十度，狍头帽毛密皮厚，是御寒的帽子。
- 打猎时，猎人穿狍皮衣、戴狍头帽伏在灌木丛或雪地里，远看像一只卧着的狍子，可以接近狍群。
- 狍子和其他野兽被看作山神「白那查」所赐。打猎有规矩：不打正在交配的野兽；用狍哨诱来的狍子不割喉。
- 1953 年下山定居、后来全面禁猎后，狍头帽多在篝火节等节庆和非遗展示时佩戴，平时作为传家的东西收藏。「鄂伦春族狍皮制作技艺」是国家级非遗项目。

**给游戏/场景使用者的建议**：狍头帽是猎人的帽子和民族服饰，不要把它做成怪物的头或滑稽道具。

## 来源

- 百度百科：鄂伦春族狍皮制作技艺 — <https://baike.baidu.com/item/%E9%84%82%E4%BC%A6%E6%98%A5%E6%97%8F%E7%8B%8D%E7%9A%AE%E5%88%B6%E4%BD%9C%E6%8A%80%E8%89%BA/18713079>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一件具体的馆藏帽子。

## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-harbin-forest-museum.jpg` | 中国（哈尔滨）森林博物馆藏鄂伦春族狍头皮帽，带角、立耳、毛皮帽耳 | Hehua | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:The_Oroqen_Roeskin_Cap_Collected_by_the_China_(Harbin)_Forest_Museum.jpg) |
| `refs/02-museum-display.jpg` | 鄂伦春族狍头帽（博物馆陈列） | Huanokinhejo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E7%8B%8D%E5%A4%B4%E5%B8%BD_%E9%84%82%E4%BC%A6%E6%98%A5.jpg) |

## 复核来源

2026-12-09 编写时做过联网检索，并与百度百科对照。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- 鄂伦春族狍皮制作技艺 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14507/>
- 呼伦贝尔博物院藏品：鄂伦春族狍头皮帽 — <http://www.hlbebwy.com/index.php/home/index/relic_detail?id=24913>
- 少数民族头饰 - 中央民族大学民族博物馆 — <https://bwg.muc.edu.cn/info/1021/1159.htm>
- 民族风采：鄂伦春族 - 新华网内蒙古频道 — <http://www.nmg.xinhuanet.com/mzfc/elc/elc-fus.htm>

---

## English summary

The Oroqen roe-deer head hat is made from the whole skin of a roe deer’s head, tanned and shaped like a helmet: the muzzle juts forward, the eye holes are patched with white hide and round black pupils, upright ears are sewn on (often replacing the real ones, it is said so that fellow hunters do not mistake the wearer for a deer), and men’s hats keep the buck’s short three-pointed antlers. A 10–15 cm fur band around the rim is turned down over the ears and cheeks in the deep cold of the Khingan winter. Hunters lying in the brush in roe-hide clothes and this hat could pass for a resting roe deer. Since the Oroqen settled in 1953 and hunting ended, the hat is worn at festivals and kept as an heirloom. Oroqen roe-hide craftsmanship is on China’s national intangible heritage list.

**For games and scenes:** it is a hunter’s hat and part of Oroqen dress; do not turn it into a monster’s head or a joke prop.
