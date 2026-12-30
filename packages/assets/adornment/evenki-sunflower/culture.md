# 太阳花 · Evenki sunflower pendant

- 本民族名称：鄂温克族有自己的语言，在中国没有通行的本民族文字，这里只写汉语音译：传说里的太阳姑娘叫「希温·乌娜吉」，这也是非遗名录里的项目名
- 民族：鄂温克族
- 类别：饰品 · 挂饰

> 状态：形制依据的网页都读过原文（见文末「复核来源」）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 没有统一规格，可做项链、挂件、垫子 | `diameter` 6–16 cm，默认 9 cm 是推定值 |
| 皮底 | 圆形皮心，象征太阳。据制作者托娅介绍，最早用鹿的小腿皮做底，后来改用布，现在多用毡子 | `hide_disc` |
| 珠石 | 从圆心的一颗珠子开始，一圈圈向外盘绕缝制彩色小珠；也镶彩石 | `center`、`rings`、`bead_ring_*` |
| 珠色 | 传统常用白、黄、蓝、棕，后来添加红、绿、粉紫、褐、黑 | 三种珠色轮换，颜色可调 |
| 毛边 | 一撮撮毛贴在皮底边缘，向外散开，象征阳光；颜色常用白、棕、褐、黑，后来添加灰色 | `fur_rays`、`fur_rays_inner`，`fur` 控制长短 |
| 挂绳 | 做挂件时顶部有挂绳 | `cord` |

## 容易做错的地方

- 名叫「太阳花」，做的是太阳，不是向日葵：外圈是连续的毛针，不是一片片花瓣，也没有固定的瓣数。
- 「太阳姑娘」是另一种款式，中心是女孩的笑脸，这里没有做。
- 六瓣雪花嵌水晶的款式是 2024 年全国冬季运动会的文创设计，不是传统样式，没有做。
- 没有查到传统挂饰下方带流苏的记载，不要加。

## 用途与礼俗

- 传说鄂温克人住在阴暗寒冷的密林里，太阳姑娘每天把光明和温暖带给他们，人们便用皮毛和彩石做成太阳的样子来纪念她。另一种说法是纪念太阳战胜妖魔，在夏至日早早升起。
- 过去是男子出门打猎时随身佩戴的平安符，如今多作挂件、首饰和礼物。
- 今天流行的挂件样式和当代手工艺人的整理推广分不开：牧民乌仁 2005 年在瑟宾节上带出自己做的太阳花，此后开办手工坊。
- 2015 年列入第五批内蒙古自治区级非遗名录。

## 来源

- 非遗网：【传统技艺】太阳花（呼伦贝尔市） — <https://www.feiyiw.cn/mobile/index.php?app=article&act=view&article_id=69683>

模型依据的是通用形制，配色和珠圈排列是自拟的，不复刻任何一位制作者的作品。

## 参考图片

目前没有找到许可明确、可随仓库再分发的太阳花实物照片。下面的新闻图片只作为外部形制参考，不下载进 `refs`，模型仍按文字资料和自拟配色制作。

- [人民网图片频道：鄂温克族太阳花](https://pic.people.com.cn/n1/2020/0811/c1016-31818614.html)（新闻图片，版权归原发布方）
- [内蒙古新闻网：指尖盛开“太阳花”](https://inews.nmgnews.com.cn/system/2025/03/05/030107582.shtml)（新闻报道配图，版权归原发布方）

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 新华社/凤凰网：鄂温克族手工艺品太阳花：从森林草原走向更广天地（制作方法、名录） — <https://news.ifeng.com/c/8XOATGGHO3A>
- 人民政协网：从「太阳花」到「彩虹巾」（皮底材料的变化） — <http://www.rmzxw.com.cn/c/2019-09-30/2436468.shtml?n2m=1>
- 《中国经济周刊》：呼伦贝尔草原上的「太阳姑娘」（当代推广的经过） — <http://paper.people.com.cn/zgjjzk/html/2020-11/30/content_2022675.htm>
- 内蒙古区情网：绽放的「太阳花」 — <https://www.nmgqq.com.cn/quqinggailan/neimengguyinxiang/qita/2026-01-30/432745.html>
- 中国评论新闻：体验鄂温克族非遗太阳花（缝珠的步骤） — <https://bj.crntt.com/doc/93_22131_107209539_1.html>

---

## English summary

Despite its name, the Evenki "sunflower" depicts the sun, not a flower. A round of hide stands for the sun; beads are sewn around a central bead or stone ring by ring, and tufts of fur fixed along the edge radiate like sunlight. White, yellow, blue and brown beads and white, tan, brown or black fur are traditional. Legend tells of the Sun Maiden, who brought light and warmth to the Evenki living in a dark, cold forest; people made suns of fur and colored stones to remember her. Men once carried one as a charm when hunting. Today it is a popular ornament and gift, revived and promoted by contemporary makers, and has been on the Inner Mongolia intangible heritage list since 2015. There is no standard size or number of rays; the colors and bead arrangement here are our own.
