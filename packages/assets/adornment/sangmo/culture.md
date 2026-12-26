# 象帽 · Sangmo

- 本民族名称：상모（汉语称「象帽」）
- 民族：朝鲜族
- 类别：饰品 · 舞蹈用帽

> 状态：v0.1，构造读过原文，并与开放授权的结构图和照片对照；帽子尺寸按常人头围推定。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 帽身 | 最早用锯成两半的葫芦做帽壳，如今多为硬塑；圆顶宽檐，有下颌系带 | `crown`、`brim`、`band`、`chin_ties`；帽箍和圆饰的配色是自拟的 |
| 柱头 | 帽顶插一根木柱，上端圆球形，能转动；结构图上露出帽顶的部分很矮 | `swivel_post` |
| 连杆 | 柱头经一串珠子（结构图画了约七颗）连到短杆，短杆末端系飘带 | `swivel_beads`、`swivel_stick` |
| 飘带 | 早年用窗户纸，如今用玻璃纸；短的 1 米多，长的 12 米，最长的做到 28 米 | `ribbonLength` 1.2–12 m |
| 羽象帽 | 十根白鹭羽毛捆在一起，扎在帽顶 | `type: feather` |
| 其他 | 还有线象帽、尾巴象帽、火花象帽等 | 没有做 |

## 容易做错的地方

- 飘带从帽顶的短杆末端甩出去，不是直接缝在帽子上。
- 戴大绒球的是农乐队里另一种帽子，不是象帽。
- 展示用的帽架不是象帽的一部分，可以关掉。

## 用途与礼俗

- 象帽舞是农乐舞的压轴，由男子表演：先甩短象帽、配手鼓，再换中象帽、配长鼓，最后由一到三人甩长象帽。
- 来历有两种传说：一说古人耕作时把大象毛绑在帽尖上，摇摆着驱赶野兽；一说源于猎获野兽后甩动发髻庆贺。
- 农乐舞早年带有春播秋收祭天的成分，如今是节日和庆典上的舞蹈。
- 「朝鲜族农乐舞（象帽舞）」2006 年列入第一批国家级非遗名录（Ⅲ-24，保护单位为汪清县文化馆）；「中国朝鲜族农乐舞」列入联合国教科文组织人类非遗代表作名录。

## 来源

- 中国非物质文化遗产网：朝鲜族农乐舞（象帽舞） — <https://www.ihchina.cn/project_details/20093>
- 百度百科：象帽 — <https://baike.baidu.com/item/%E8%B1%A1%E5%B8%BD/68437713>

模型依据的是通用形制，不复刻任何一位制作者的作品。

## 参考图片

照片拍自韩国的农乐表演；没有找到中国朝鲜族象帽舞的开放授权照片。

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-structure-drawing.jpg` | 象帽结构手绘图 | Jeong Seo Yoon | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Sangmo_structure.jpg) |
| `refs/02-long-ribbon-dancer.jpg` | 甩长飘带的舞者 | Sergio | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Korea-Namsadang-Sangmo_nori-03.jpg) |
| `refs/03-group-ribbons.jpg` | 群舞的飘带 | nzj | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Korea-2007_Gyeongju_World_Culture_Expo-Nongak-02.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 中国非物质文化遗产网（见上；种类、甩法、名录）
- 韩国学中央研究院《韩国民族文化大百科》：象毛（2026-12-26 读；帽顶依次接柱座、珠子、短杆，再接花形或纸带形的饰物） — <https://encykorea.aks.ac.kr/Article/E0027077>
- 边疆时空：朝鲜族传统舞蹈——象帽舞（制作方法、飘带长度、表演顺序、传说） — <https://www.sohu.com/a/315621736_523177>

分歧：长飘带的长度有 12、15、20、28、32 米几种说法。

---

## English summary

The sangmo is the hat worn in the closing number of the Korean farmers' dance. A wooden post with a ball-shaped, turning head stands on the crown; a few beads and a short stick link it to a long ribbon, which the dancer whirls with movements of the neck. The first hats were made from a halved gourd with a ribbon of window paper; today they are plastic with cellophane ribbons. Short ribbons are a little over a meter, long ones reach 12 m, and one made in Wangqing County, Jilin, is 28 m long. The feather hat carries ten egret feathers tied in a bunch. The dance was placed on China's first national intangible heritage list in 2006, and the Korean farmers' dance of China is on UNESCO's Representative List. The size and trim of the hat are ours.
