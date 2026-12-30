# 鄂温克族摇篮 · Evenki cradle

- 本民族名称：鄂温克族有自己的语言，在中国没有通行的本民族文字，这里只写汉语音译：「额莫贺」（也写作「奥姆克」）
- 民族：鄂温克族；鄂伦春、达斡尔、满等民族各有自己的摇篮，形制不同，本模型只代表鄂温克族
- 类别：生活器具 · 育儿

> 状态：形制依据的网页都读过原文（见文末「复核来源」）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 《内蒙古自治区志·民俗志》：长 90 余厘米、宽约 35 厘米、边高约 8 厘米；鄂温克博物馆的农区摇篮：通长 90、宽 26、高 5.5、斜长 33 厘米 | 沿底面展开长 90 cm，其中抬起段 33 cm；`width` 26–36 cm，`wall` 5.5–9 cm |
| 底 | 长圆形，底由两块薄板接成，从中部向上折起，与平面成 45 度 | `floor_board`、`back_board`；`angle` 默认 45° |
| 头枕处 | 不用木板，在木边上凿针眼，绷一块用红、绿、黑线绣蝴蝶纹或云纹的布 | `head_cloth`、`embroidery_*`；花样是自拟的简化图形 |
| 绑带 | 头部以下的两边凿孔穿细皮绳，再系宽布绳，防止孩子摔下 | `thongs`、`swaddling_band`；孔数没有记载，取每边四孔；皮绳在帮内连成一串绳套，参照鄂伦春族的一件（`refs/01`，2026-12-29 改） |
| 撑杆 | 上半部装半圆形细木杆「玛力兰」，夏天搭薄布，冬天搭厚布或皮子 | `hoop`；没有做搭上去的盖布 |
| 背面饰物 | 头部背面挂成串的鸡或野鸡腿骨、鹰爪、雄野猪獠牙；头部左右各三条五色串珠 | `charms` |
| 挂法 | 头尾两端有环形皮绳；房梁上垂下狍脖皮绳，两端的铁环或铜环钩住它 | `end_loops`；`rope` |
| 桦皮摇篮 | 使鹿鄂温克人用桦树皮制作，底部折成一个角度，蒙上柔软的驯鹿皮，皮上涂红、褐、黑色 | `form: birch`；没有查到尺寸，借用木摇篮的 |

## 容易做错的地方

- 底不是平的：从中部折起约 45 度。
- 头枕处是布，不是木板。
- 挂点在头尾两端，不是四角。
- 没有查到鄂温克族摇篮挂鹿蹄的记载，不要加。

## 用途与礼俗

- 婴儿出生几天后放进摇篮，一说是七天后脐带脱落时。脱落的脐带用红布包好，放在摇篮的枕头下，不能随意丢弃。
- 周岁后学走路，睡觉仍在摇篮里，直到两岁左右。
- 狩猎的人家把摇篮挂在撮罗子里母亲铺位的横杆上；迁徙时由驯鹿驮着，到了新营地，先挂在树上再搭撮罗子。
- 摇篮用得越久越好，有的传了几代。孩子大了就借给别家，不让它空着；还的时候，要在摇篮里放上点心或别的食物。

## 来源

- 《内蒙古自治区志·民俗志》（据下列网页的摘录）
- 百度百科：鄂温克族 — <https://baike.baidu.com/item/%E9%84%82%E6%B8%A9%E5%85%8B%E6%97%8F/1785974>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

下面两张是鄂温克族摇篮的开放授权参考图，第一张是外贝加尔边疆区的博物馆展陈，第二张是叶尼塞省图鲁汉斯克地区 20 世纪初的历史收藏。它们用于对照摇篮的长圆形帮、抬起的底板和挂置方式，不能直接代表中国鄂温克族的所有地方类型。照片均来自 Wikimedia Commons，按原许可保留署名和相同方式共享要求。

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-evenki-bassinet.jpg` | 外贝加尔边疆区地方志博物馆展出的鄂温克族摇篮 | Brdbrs | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Evenki_bassinet.jpg) |
| `refs/02-historical-evenki-cradle.jpg` | 叶尼塞省图鲁汉斯克地区 20 世纪初的鄂温克族摇篮 | Vaija | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Evenks._The_cradle._The_Yenisei_province._Turukhansky_krai._beginning_%D0%A5%D0%A5_century.jpg) |
| `refs/03-oroqen-comparison.jpg` | 鄂伦春族摇篮，黑龙江省民族博物馆陈列 | Huanokinhejo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E6%91%87%E7%AF%AE_%E9%84%82%E4%BC%A6%E6%98%A5.jpg) |

第一张为 2014 年拍摄的博物馆展品，第二张为 2020 年拍摄的历史收藏照片。两张图的拍摄者都在 Commons 页面声明了 CC BY-SA 4.0，模型仍以中国鄂温克族的尺寸和文字资料为主。

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 鄂温克族诞生礼仪——摇篮（摘自《内蒙古自治区志·民俗志》） — <http://www.mgl9.com/post/6386.html>
- 中国民族网：鄂温克族的摇篮介绍 — <https://m.minzu56.net/ewkz/wh/13495.html>
- 鄂温克博物馆参观记录（农区摇篮的尺寸、桦皮摇篮） — <http://www.comdesignlab.com/travel/archives/category/hailaer/%E7%89%A9%E8%AF%AD-hailaer/page/2>

有一处说法不一：「哈皮兰」在中国民族网的文章里指野猪獠牙，在《民俗志》的摘录里指摇篮的背面。

---

## English summary

The cradle of the Evenki is a long oval tray about 90 cm long and 35 cm wide with a rim about 8 cm high (a farming-area piece in the Ewenki Museum is 26 cm wide with a 5.5 cm rim). Its floor is made of two thin boards joined at the middle, where it bends up at 45 degrees so the baby half reclines. Under the head there is no board but a panel of cloth embroidered with butterflies or clouds. Thongs through the sides hold wide swaddling bands, and a half-round rod keeps the cover off the baby's face. Fowl leg bones, eagle claws and boar tusks hang behind the head, with three strings of beads on each side. The reindeer-herding Evenki fold theirs from birch bark and line it with painted reindeer hide. Cradles are hung by loops at the head and foot and ride on a reindeer when the camp moves. The longer one has been used the better; it is lent on to other families rather than left empty, and returned with food in it.
