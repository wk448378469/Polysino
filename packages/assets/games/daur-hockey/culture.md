# 达斡尔曲棍球 · Daur hockey sticks and balls

- 本民族名称：达斡尔族有语言、没有通行的传统文字，这里只写汉语音译：球棍叫「贝阔」（也写作「波依阔」），球叫「朴列」（也写作「颇列」「跑列」「波列」），打球叫「贝阔他日克贝」
- 民族：达斡尔族
- 类别：游艺 · 传统体育

> 状态：v0.1，资料经过联网检索并与百度百科对照（见文末「复核来源」）。标「说法不一」的条目，各来源的说法并列写出。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 球棍 | 选根部弯曲、枝干挺直的（幼）柞木削磨而成；击球部位弯曲而扁平，样子像冰球杆。中国体育博物馆记为长约 90 厘米 | `stick_a`、`stick_b`；`length` 默认 0.9 m；击球端做成扁的 |
| 弯头 | 弯是树根天然长成的，文献没有给出角度 | `bend` 55–90°，默认 75°（推定值） |
| 木球 | 杏树根或柞树根削成，坚硬，供青壮年打 | `wood_ball` |
| 毛球 | 牛毛或其他畜毛、兽毛沾水搓成，轻软有弹性，给孩子打 | `hair_ball` |
| 火球 | 用桦树上硬化的白菌制成，壳硬内空，球上穿通数孔，填松明点燃，飞起来不灭，夜里打 | `fire_ball`、`fire_ball_holes`；`lit` 控制火焰 |
| 球的大小 | 说法不一：中国非遗网说「大小如棒球」；中国体育博物馆说直径约 10 厘米；大众网一处说 10–12 厘米，另一处说略小于拳头 | `ballSize` 7–12 cm，默认 9 cm |

火球的材料也有不同说法：有的资料说是用外硬内松的树根块雕成，中心穿洞，填入可燃的油脂。

## 容易做错的地方

- **不是现代曲棍球棍**：没有缠带的握把，没有复合材料和图案；是一根整木，弯头比现代球棍长而扁。
- 弯头是天然树根，不是拼接上去的，没有接缝和金属箍。
- 火球烧的是填在孔里的松明，火从孔里冒出来，不是整个球裹着火。

## 用途与礼俗

- 多在节日、婚嫁喜庆、集会和农闲时，以氏族（莫昆）或村屯为单位比赛。夜里的火球赛是最有看头的一种。
- 场地没有统一大小，两端各竖两根木杆做球门；两队人数相等，进球多者胜。
- 规矩：不得从左侧抢球和击球，不得用球棍打人或绊人，除守门员外不得用手按球、用脚踩踢球。
- 史书记载唐代有「步打球」，辽代也有类似的击球运动，球棍称「月仗」；相关运动在其他地方基本消失，在达斡尔族中传了下来。
- 「达斡尔族传统曲棍球竞技」2006 年列入第一批国家级非遗名录；莫力达瓦达斡尔族自治旗 1989 年被命名为「曲棍球之乡」。

## 来源

- 百度百科：达斡尔族传统曲棍球竞技 — <https://baike.baidu.com/item/%E8%BE%BE%E6%96%A1%E5%B0%94%E6%97%8F%E4%BC%A0%E7%BB%9F%E6%9B%B2%E6%A3%8D%E7%90%83%E7%AB%9E%E6%8A%80/5831546>

模型依据的是通用形制，不复刻任何一位制作者的具体作品。

## 参考图片

Wikimedia Commons 上没有找到传统球棍和球的开放授权照片，待补。

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 中国非物质文化遗产网：达斡尔族传统曲棍球竞技 — <https://www.ihchina.cn/project_details/13806/>
- 中国体育博物馆：达斡尔族「曲棍球」——波依阔 — <https://www.olympic.cn/museum/news/benguan/2020/0401/313548.html>
- 大众网：达斡尔族曲棍球的介绍 — <https://www.dzwww.com/2011/dqmjzgh/cfzz/nmgdwe/ty/201108/t20110804_6519505.htm>
- 贵州数字出版云村寨平台：曲尽其妙：曲棍球 — <https://www.yuncunzhai.com/article/159217.jhtml>

---

## English summary

Traditional hockey of the Daur, on China’s first national intangible heritage list (2006). The stick is shaved from a young oak with a straight stem and a naturally bent root; the China Sports Museum gives its length as about 90 cm and compares its flat, curved striking end to an ice-hockey stick. There are three balls: one carved from apricot or oak root for adults, a soft one of rubbed cattle hair for children, and a fire ball made from a hardened white birch fungus, bored through and packed with burning resinous pine for night games. Sources disagree on ball size, from a baseball to 10–12 cm. Matches are played between clans or villages at festivals and in slack farming seasons; goals are two wooden posts at each end.
