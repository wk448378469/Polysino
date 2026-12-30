# 狍头皮帽 · Roe-deer head hat

- 本民族名称：鄂伦春族有语言、没有本民族文字，这里不写音译；汉语也叫狍头帽、狍角帽
- 民族：鄂伦春族；鄂温克族、达斡尔族也有类似的狍头帽
- 类别：饰品 · 帽子

> 状态：2026-12-23 按五件实物的照片重做。原来的模型像鹿头标本，口鼻伸得太长；实物是绷在帽顶上的头皮。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 帽体 | 整只狍子头剥下的头皮，去骨、鞣制后定型成头盔状；里面缝布衬或灰鼠皮。呼伦贝尔民族博物馆一件高 25.5 厘米、直径 21 厘米 | `head_skin`，有里衬、中间是空的 |
| 狍脸 | 平贴在帽顶前面，在戴帽人的额头上方。侧面看，从两角之间斜着降到鼻端，口鼻短钝，只微微凸出 | `head_skin`、`face_blaze`、`nose` |
| 眼睛 | 眼窝不留空，用皮子补上：常见白皮打底、上面缝黑皮作眼珠；照片里是斜长的眼形，朝鼻端斜下，白边很细，多露在下端（2026-12-30 照 `refs/01` 改，旧版眼睛太圆、白边太宽） | `eye_patch_*`、`eye_*` |
| 耳朵 | 立在角的后外侧，根部窄、向外倾，耳尖发黑。常把原耳割下，另用狍皮缝成假耳（怕远处的同伴把戴帽的人误当成狍子射击，上海博物馆的藏品说明也这样写）；也有保留原耳的 | `ear_*` |
| 角 | 用真狍角。只有公狍长角：角短，约 20 厘米，三叉，没有眉叉，基部有一圈角座，下段满是小疙瘩。两角向外张开 | `antlers` |
| 帽圈与帽耳 | 头皮缝在一圈皮子上。翻起时，蓬松的毛皮围住狍脸，前低后高；放下时，前面拱起露出脸，两侧垂成长长的护耳，边上镶窄毛 | `hide_band`、`fur_band`、`flaps` |
| 云纹 | 帽圈前额正中贴黑皮、绣云卷纹，放下帽耳的两件馆藏上都有 | `embroidery`，翻起时被毛皮遮住 |
| 颜色 | 冬皮灰褐、黄褐；夏皮短而棕红（鄂伦春人叫「红杠子」） | 预设 `winter` / `deepCold` / `summer` |

帽圈的宽度、护耳的长度和角的弯度是按照片估计的。内蒙古博物院那件的两只“角”是用毛皮包成的软角，短直、靠得很近，`antlerMaterial` 选「毛皮软角」就是这种；长约 12 厘米，按照片里和狍脸的比例估计（2026-12-28 补）。

## 用途与礼俗

- 大兴安岭冬天零下三四十度，狍头帽毛密皮厚，是御寒的帽子。
- 打猎时，猎人穿狍皮衣、戴狍头帽伏在灌木丛或雪地里，远看像一只卧着的狍子，可以接近狍群。
- 狍子和其他野兽被看作山神「白那查」所赐。打猎有规矩：不打正在交配的野兽；用狍哨诱来的狍子不割喉。
- 1953 年下山定居、后来全面禁猎后，狍头帽多在篝火节等节庆和非遗展示时佩戴，平时作为传家的东西收藏。「鄂伦春族狍皮制作技艺」是国家级非遗项目。

**给游戏/场景使用者的建议**：狍头帽是猎人的帽子和民族服饰，不要把它做成怪物的头或滑稽道具。

## 来源

- 百度百科：鄂伦春族狍皮制作技艺 — <https://baike.baidu.com/item/%E9%84%82%E4%BC%A6%E6%98%A5%E6%97%8F%E7%8B%8D%E7%9A%AE%E5%88%B6%E4%BD%9C%E6%8A%80%E8%89%BA/18713079>
- 呼伦贝尔博物院藏品：现代鄂伦春族狍头皮帽（二级藏品，尺寸） — <http://www.hlbebwy.com/index.php/home/index/relic_detail?id=24913>
- 中央民族大学民族博物馆：少数民族头饰（男帽，连同双耳双角剥下制成） — <https://bwg.muc.edu.cn/info/1021/1159.htm>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一件具体的馆藏帽子。

## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-harbin-forest-museum.jpg` | 中国（哈尔滨）森林博物馆藏鄂伦春族狍头皮帽，带角、立耳、毛皮围边 | Hehua | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:The_Oroqen_Roeskin_Cap_Collected_by_the_China_(Harbin)_Forest_Museum.jpg) |
| `refs/02-museum-display.jpg` | 鄂伦春族狍头帽（博物馆陈列） | Huanokinhejo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E7%8B%8D%E5%A4%B4%E5%B8%BD_%E9%84%82%E4%BC%A6%E6%98%A5.jpg) |
| `refs/03-inner-mongolia-museum.jpg` | 内蒙古博物院藏狍头帽，宽毛边，两只毛皮软角 | 三猎 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E7%8B%8D%E5%A4%B4%E5%B8%BD.jpg) |
| `refs/04-side-view.jpg` | 狍角帽侧面，能看清帽顶的坡度、毛边和皮帽圈（裁去下缘） | 中国新闻社 | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E9%84%82%E4%BC%A6%E6%98%A5%E6%97%8F%E4%BC%A0%E7%BB%9F%E5%B8%BD%E9%A5%B0%E7%8B%8D%E8%A7%92%E5%B8%BD.jpg) |
| `refs/05-heilongjiang-museum.jpg` | 黑龙江省博物馆藏清代兽首皮帽，帽耳放下，额前贴黑皮云纹（裁切并提亮） | Amarespeco | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E9%84%82%E4%BC%A6%E6%98%A5%E6%97%8F%E5%85%BD%E9%A6%96%E7%9A%AE%E5%B8%BD%EF%BC%8C%E9%BB%91%E9%BE%99%E6%B1%9F%E7%9C%81%E5%8D%9A%E7%89%A9%E9%A6%86.jpg) |

## 复核来源

2026-12-09 编写时做过联网检索，并与百度百科对照。下列来源网址抽查过能打开，但没有逐页人工核对内容。

2026-12-23 读过下面前三个网页的原文。

- 上海博物馆藏品：鄂伦春族镶边拼花女童皮服，2026-12-30 读过原文（狍皮帽用完整的狍子头皮剥制，眼圈镶黑皮，两耳换成假的，以防同伴误伤） — <https://www.shanghaimuseum.net/mu/frontend/pg/m/article/id/CI00000406>
- 鄂伦春族狍皮制作技艺 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14507/>
- 呼伦贝尔博物院藏品：鄂伦春族狍头皮帽 — <http://www.hlbebwy.com/index.php/home/index/relic_detail?id=24913>
- 少数民族头饰 - 中央民族大学民族博物馆 — <https://bwg.muc.edu.cn/info/1021/1159.htm>
- 民族风采：鄂伦春族 - 新华网内蒙古频道 — <http://www.nmg.xinhuanet.com/mzfc/elc/elc-fus.htm>

---

## English summary

The Oroqen roe-deer head hat is made from the whole skin of a roe deer’s head, tanned and shaped like a helmet: the deer’s face lies flat over the front of the crown, sloping down to a short blunt muzzle above the wearer’s forehead; the eye holes are patched with white and black hide, upright ears are sewn on (often replacing the real ones, so that fellow hunters do not mistake the wearer for a deer), and men’s hats keep the buck’s short three-pointed antlers. A fur-lined band around the rim is turned down over the ears and cheeks in the deep cold of the Khingan winter; its middle carries a black hide patch with a cloud scroll. Hunters lying in the brush in roe-hide clothes and this hat could pass for a resting roe deer. Since the Oroqen settled in 1953 and hunting ended, the hat is worn at festivals and kept as an heirloom. Oroqen roe-hide craftsmanship is on China’s national intangible heritage list.

**For games and scenes:** it is a hunter’s hat and part of Oroqen dress; do not turn it into a monster’s head or a joke prop.
