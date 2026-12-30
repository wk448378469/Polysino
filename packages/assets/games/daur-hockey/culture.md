# 达斡尔曲棍球 · Daur hockey sticks and balls

- 本民族名称：达斡尔族有自己的语言，清代曾借用满文字母拼写（「达呼尔文」），今天没有通行的本民族文字，这里只写汉语音译：球棍叫「贝阔」（也写作「波依阔」），球叫「朴列」（也写作「颇列」「跑列」「波列」），打球叫「贝阔他日克贝」
- 民族：达斡尔族
- 类别：游艺 · 传统体育

> 状态：已经过一轮联网复核（见文末「复核来源」）。标「说法不一」的条目，各来源的说法并列写出。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 球棍 | 选根部弯曲、枝干挺直的（幼）柞木削磨而成，也有用弯曲的水曲柳的；击球部位弯曲而扁平，样子像冰球杆。长短没有统一规格，多按个人身高和习惯做：中国体育博物馆记为约 90 厘米，国家民委记为约 1 米 | `stick_a`、`stick_b`；`length` 默认 0.9 m；击球端做成扁的 |
| 弯头 | 弯是树根天然长成的，文献没有给出角度 | `bend` 55–90°，默认 75°（推定值） |
| 木球 | 杏树根或柞树根削成，坚硬，供青壮年打 | `wood_ball` |
| 毛球 | 牛毛或其他畜毛、兽毛沾水搓成（国家民委记为兽皮缝制），轻软有弹性，给孩子打 | `hair_ball` |
| 火球 | 用桦树上硬化的白菌制成，壳硬内空，球上穿通数孔，填松明点燃，飞起来不灭，夜里打。另一种做法是把木球或树根块掏空、挖出几个孔，里面烧松明、油脂或桦树皮 | `fire_ball`、`fire_ball_holes`；`lit` 控制火焰 |
| 球的大小 | 说法不一：中国非遗网说「大小如棒球」；光明网说「大小如垒球」；中国体育博物馆说直径约 10 厘米；大众网一处说 10–12 厘米，另一处说略小于拳头 | `ballSize` 7–12 cm，默认 9 cm |

除这三种外，偶尔也用骨球，模型没有做。

## 容易做错的地方

- **不是现代曲棍球棍**：没有缠带的握把，没有复合材料和图案；是一根整木，弯头比现代球棍长而扁。
- 弯头是天然树根，不是拼接上去的，没有接缝和金属箍。
- 火球烧的是填在孔里的松明，火从孔里冒出来，不是整个球裹着火。

## 用途与礼俗

- 多在节日、婚嫁喜庆、集会和农闲时，以氏族（莫昆）或村屯为单位比赛。夜里的火球赛是最有看头的一种。
- 场地没有统一大小，国家民委记传统场地宽约十几米、长约几十米；两端各竖两根木杆做球门，分别叫「阿那格」（狩猎营地）和「耶热」（野兽洞穴）；两队人数相等，进球多者胜。
- 规矩：球棍一律从右侧击出，不得从左侧抢球和击球，不得用球棍打人或绊人，除守门员外不得用手按球、用脚踩踢球。
- 一般认为它的渊源可上溯到唐代徒步持杖的「步打球」和辽代契丹人的「击鞠」。两者不完全一样：辽代击鞠多是骑马打球，达斡尔曲棍球是徒步打。球杖在《辽史》原文里作「月杖」，不少网文误写成「月仗」。
- 「达斡尔族传统曲棍球竞技」2006 年列入第一批国家级非遗名录；莫力达瓦达斡尔族自治旗被命名为「曲棍球之乡」，年份多数资料记为 1989 年，也有记作 1988 年（国家民委编《国家级少数民族非物质文化遗产集解》）和 1986 年的。

## 来源

- 百度百科：达斡尔族传统曲棍球竞技 — <https://baike.baidu.com/item/%E8%BE%BE%E6%96%A1%E5%B0%94%E6%97%8F%E4%BC%A0%E7%BB%9F%E6%9B%B2%E6%A3%8D%E7%90%83%E7%AB%9E%E6%8A%80/5831546>

模型依据的是通用形制，不复刻任何一位制作者的具体作品。

## 参考图片

这张照片拍摄于内蒙古博物院的蒙古族文化展厅，展示了标为达斡尔族的传统曲棍球球棍。它用于对照整木球棍、长直柄和弯曲扁平击球端，球的尺寸和使用动作仍以文献为主。

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-daur-hockey-sticks.jpg` | 内蒙古博物院展出的达斡尔族曲棍球球棍 | Gary Lee Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Daur_%22Hockey%22_Sticks_%2819793069015%29.jpg) |


## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 中国非物质文化遗产网：达斡尔族传统曲棍球竞技 — <https://www.ihchina.cn/project_details/13806/>
- 中国体育博物馆：达斡尔族「曲棍球」——波依阔 — <https://www.olympic.cn/museum/news/benguan/2020/0401/313548.html>
- 大众网：达斡尔族曲棍球的介绍 — <https://www.dzwww.com/2011/dqmjzgh/cfzz/nmgdwe/ty/201108/t20110804_6519505.htm>
- 贵州数字出版云村寨平台：曲尽其妙：曲棍球 — <https://www.yuncunzhai.com/book/159217.jhtml>
- 国家民族事务委员会：达斡尔族风俗习惯（棍长、场地、球门名称） — <https://www.neac.gov.cn/seac/ztzl/dwz/fsxg.shtml>
- 中国非物质文化遗产网：打贝阔（棍长没有统一规格、从右侧击球） — <https://www.ihchina.cn/news_1_details/10921.html>
- 中国民族文化资源库：《国家级少数民族非物质文化遗产集解》节选（火球的另一种做法、1988 年） — <https://www.minwang.com.cn/mzwhzyk/674771/682440/682448/646612/index.html>
- 中国民族宗教网：「波依阔」的千年传承与发展（与辽代击鞠的区别） — <https://www.mzb.com.cn/mzbll/wenshi/202611/t20261124_216265.html>
- 《辽史》卷十二，马得臣谏击毬疏（「月杖」「马虽良，亦有惊蹶」） — <https://www.shidianguji.com/zh/book/HY2041/chapter/1kw14qi2vd4pv>
- 光明网：曲棍球：达斡尔人的文化情怀（大小如垒球、骨球） — <https://news.gmw.cn/2018-08/31/content_30888666.htm>

复核用联网模型逐条检查，再打开上列网页核对原文，原文里找不到依据的说法没有采用。

---

## English summary

Traditional hockey of the Daur, on China’s first national intangible heritage list (2006). The stick is shaved from a young oak with a straight stem and a naturally bent root; there is no standard length (the China Sports Museum gives about 90 cm, the State Ethnic Affairs Commission about 1 m), and the museum compares its flat, curved striking end to an ice-hockey stick. There are three balls: one carved from apricot or oak root for adults, a soft one of rubbed cattle hair for children, and a fire ball made from a hardened white birch fungus, bored through and packed with burning resinous pine for night games. Sources disagree on ball size, from a baseball to 10–12 cm. Its roots are traced to Tang-dynasty hockey on foot and the Khitan ball game of the Liao, though the latter was mostly played on horseback. Matches are played between clans or villages at festivals and in slack farming seasons; goals are two wooden posts at each end.
