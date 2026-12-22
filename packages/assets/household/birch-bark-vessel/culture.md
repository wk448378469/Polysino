# 桦皮器 · Birch-bark vessel

- 本民族名称：鄂伦春族有语言、没有本民族文字，这里不写音译。盒类统称「毛力春」，这是汉语音译
- 民族：鄂伦春族；鄂温克族、赫哲族、达斡尔族等北方森林民族都做桦皮器，器型和纹样各有侧重
- 类别：生活器具 · 盛器

> 状态：v0.2，2026-12-23 按十件馆藏实物重做四种器型和花纹。原来的模型有木提梁、方口碗和菱形贴块，与实物不符；原参考图「桦皮吊桶」其实是三脚架下的铁吊锅，已撤掉。

## 形制要点（建模依据）

鄂伦春族过去不做陶器，桦皮器就是日常的盛器。每年农历五六月剥取桦树皮，去掉粗糙的外皮，煮软或熏软后压平，再剪裁、成型、缝合、装饰。

| 器型 | 传统形制 | 模型里的处理 |
|---|---|---|
| 桦皮桶 | 桦皮卷成圆筒，下大上小；内蒙古博物院一件的竖缝剪成锯齿，左右互相咬住，盖上有提手。民族文化宫一件口径 18、高 35.5 厘米，用来采集山珍野果，底部斜收、口沿下开手孔 | `form: bucket`，按前一件的比例做；斜底的那种没有做 |
| 桦皮盒 | 国博一件是扁长形，两头圆；黑龙江省博物馆一件是矮圆形。平盖比口沿略宽，两端用皮条系住 | `form: box`，扁长，约 26 厘米长 |
| 桦皮碗 | 一整块方形桦皮，四角折起缝住，不另拼底，不漏水；底是方的，一圈薄木条把口绷圆。民族文化宫一件口径 16、高 5.5 厘米 | `form: bowl`，按这组尺寸 |
| 桦皮篓 | 方底圆角、椭圆口，带平盖；前面穿一根长提绳 | `form: basket`，高约 25 厘米 |
| 口沿内衬 | 桶、盒、篓的口里衬一圈浅色桦皮，高出口沿一截，盖子扣在上面 | `collar`，去掉盖子能看见 |
| 缝线 | 马鬃、马尾线和狍筋、鹿筋线，近代也用麻线；接缝处抹松脂火烤密封 | `stitches`、`seam`、`ties` |
| 加固 | 口沿最容易裂，衬一层桦皮或夹一圈薄木条，再穿线缝牢；底边也包一圈桦皮条 | `rim_hoop`、`foot_strip`、`stitches` |

桶、盒、篓的馆方页面没有写尺寸，这三种的大小是按照片比例估计的。

## 纹样

- **做法**：压花用鹿、犴、狍腿骨磨成的多齿骨锥，抵在湿软的桦皮上，用刀背轻敲，压出连成线的凹点和浅浮雕；剪贴是把薄桦皮剪成花样缝或粘在器面上。
- **母题**：云卷纹最有代表性；还有回纹、水波纹、点刺纹、三角纹等几何纹，由杜鹃花等变化来的植物纹，以及鹿、鹿角、马等动物纹。
- **排布**：国博的刺花桶和盖篓上，口沿下是一圈回纹，中间留白，底边是深色地上长出的一排云卷纹；盖面压四个卷涡或同心回纹。扁长盒的盒身是水波纹，盖面是连环纹。模型照这个布局做，纹样是简化的，没有照抄任何一件。
- **颜色**：本色是浅黄到橙褐，用久了变深褐。花纹凹槽常填红、黄、黑三色：红为姑娘之喜，黄为男子之喜，黑作勾边；蓝、白与丧偶、守寡等不幸有关，喜庆器物不用（`patternColor` 的说明里写了这一点）。

「桦树皮制作技艺」2006 年列入第一批国家级非遗名录（Ⅷ-83，内蒙古鄂伦春自治旗、黑龙江省）。

## 来源

- 百度百科：桦树皮制作技艺 — <https://baike.baidu.com/item/%E6%A1%A6%E6%A0%91%E7%9A%AE%E5%88%B6%E4%BD%9C%E6%8A%80%E8%89%BA/3205732>
- 中国国家博物馆：刺花桦皮桶（鄂伦春族，页面没有尺寸） — <https://www.chnmuseum.cn/zp/zpml/mzmsww/202008/t20200821_247091.shtml>
- 中国国家博物馆：刺花桦皮篓（鄂伦春族，页面没有尺寸） — <https://www.chnmuseum.cn/zp/zpml/mzmsww/202008/t20200821_247093.shtml>
- 中国国家博物馆：桦皮盖篓（鄂伦春族，页面没有尺寸） — <https://www.chnmuseum.cn/zp/zpml/mzmsww/202008/t20200821_247094.shtml>
- 中国国家博物馆：桦皮箱（鄂伦春族，页面没有尺寸） — <https://www.chnmuseum.cn/zp/zpml/mzmsww/202008/t20200821_247090.shtml>
- 中国国家博物馆：小提箱（鄂伦春族，页面没有尺寸） — <https://www.chnmuseum.cn/zp/zpml/mzmsww/202008/t20200821_247089.shtml>
- 民族文化宫：桦皮桶（鄂伦春族，口径 18、高 35.5 厘米，20 世纪 50 年代） — <https://www.cpon.cn/special/details/874.html>
- 民族文化宫：桦树皮饭碗（鄂伦春族，口径 16、高 5.5 厘米，20 世纪 50 年代） — <https://www.cpon.cn/special/details/875.html>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一位制作者的具体作品。

## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-heilongjiang-basket.jpg` | 黑龙江省博物馆藏清代桦皮篓，塔河县十八站乡征集（裁切并提亮） | Amarespeco | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E9%84%82%E4%BC%A6%E6%98%A5%E6%97%8F%E6%A1%A6%E7%9A%AE%E7%AF%93%EF%BC%8C%E9%BB%91%E9%BE%99%E6%B1%9F%E7%9C%81%E5%8D%9A.jpg) |
| `refs/02-bark-case.jpg` | 鄂伦春族压花桦皮夹 | Huanokinhejo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E6%A1%A6%E7%9A%AE%E5%A4%B9_%E9%84%82%E4%BC%A6%E6%98%A5.jpg) |
| `refs/03-national-museum-box.jpg` | 中国国家博物馆藏鄂伦春族椭圆桦皮盒，满布压花 | Gary Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Qing_Birch_Bark_Box_(9834785126).jpg) |
| `refs/04-inner-mongolia-bucket.jpg` | 内蒙古博物院藏桦皮桶，接缝剪成锯齿互相咬合。图片说明没有写民族 | 三猎 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E5%92%AC%E5%90%88%E7%BA%B9%E6%A1%A6%E6%A0%91%E7%9A%AE%E6%A1%B6.jpg) |
| `refs/05-heilongjiang-round-box.jpg` | 黑龙江省博物馆藏清代圆形压花桦皮盒，塔河县十八站乡征集（裁切并提亮） | Amarespeco | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E9%84%82%E4%BC%A6%E6%98%A5%E6%97%8F%E5%9C%86%E5%BD%A2%E5%8E%8B%E8%8A%B1%E6%A1%A6%E7%9A%AE%E7%9B%92%EF%BC%8C%E9%BB%91%E9%BE%99%E6%B1%9F%E7%9C%81%E5%8D%9A.jpg) |

## 复核来源

2026-12-09 编写时做过联网检索，并与百度百科对照。下列来源网址抽查过能打开，但没有逐页人工核对内容。

2026-12-23 读过下面前两个网页的原文。

- 桦树皮制作技艺 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14421.html>
- 鄂伦春族的手工艺 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/11214.html>
- 民族风采：鄂伦春族 - 新华网内蒙古频道 — <http://www.nmg.xinhuanet.com/mzfc/elc/elc-fus.htm>

---

## English summary

The Oroqen made no pottery; their everyday containers were of birch bark, stripped in early summer, steamed soft and flattened. Buckets are tall tubes, wider at the foot, some with a seam cut into interlocking saw teeth; boxes are round or long and low; baskets rise from a square foot to an oval mouth. All three have a pale inner collar and a flat lid tied on with thongs. Bowls are folded from a single sheet so they do not leak, square below and drawn round at the mouth by a wooden hoop. Seams are sewn with horsehair or sinew and sealed with pine resin, and rims are stiffened with a second layer of bark or a thin wooden hoop. Decoration is punched into the damp bark with multi-toothed bone tools or cut out and appliquéd: cloud scrolls above all, key and wave borders, flowers, deer and antler motifs, with a key fret under the mouth, clouds along the foot and scrolls on the lid. Red, yellow and black fill the patterns; blue and white, tied to mourning, are kept off festive pieces. Birch-bark craftsmanship has been on China’s national intangible heritage list since 2006.
