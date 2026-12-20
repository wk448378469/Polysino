# 蒙古袍 · Mongolian deel

- 民族：蒙古族
- 类别：服饰 · 长袍

## 形制与地区差异

正面看去，纽扣从立领向画面左侧排开，落在穿着者右侧。转到侧面看下摆，可以看到前后两片在侧缝下端分开。再转到背面，腰带在腰后系结，两端一长一短。

中国民族博物馆的研究以伊金霍洛旗为例，记述了鄂尔多斯男袍的右衽、高立领、两侧开裾，也记述了在背后系结和不留结的两种腰带系法。国家民委的风俗介绍还记录了牧区常见的连摆长袍和农区可见的开衩长袍。图鉴提供两种下摆供观察，开裾不用于判定穿着者来自哪个地区。

## 建模依据

| 部位 | 观察方式 |
|---|---|
| 衣身 | 调整 `coatLength` 与 `hemWidth`，观察前后两幅衣片在腰间收拢、下摆展开。 |
| 领襟 | `high_collar` 留出领口。`right_lapel` 顺着袍面折线接到 `right_front_edge`，扣子沿襟排列。 |
| 袖子 | `sleeve_*` 与 `cuff_*` 共用袖口截面，腕部留空。 |
| 下摆 | `slits` 控制两侧开口。`side_slit_*` 沿前后两条边缘收口，连摆款关闭这两处开口。 |
| 腰部 | 开启 `sash` 后袍身收腰，`waist_sash` 环绕一周，`sash_knot` 与 `sash_tail` 在背后相接。 |

袍长、布褶、纽扣数量、配色及穗尾长度均为展示推定。模型简化了衣襟的内层裁片，提供的预设用于比较形制与配色。

## 来源

- [中国民族博物馆 · 邱先鹏《鄂尔多斯部蒙古族服饰考析》](https://www.cnmuseum.com/cn/category/2509/0258-1.htm)
- [国家民族事务委员会 · 蒙古族风俗文化](https://www.neac.gov.cn/seac/ztzl/201806/1066617.shtml)
- [中国非物质文化遗产网 · 蒙古族服饰](https://www.ihchina.cn/project_details/15249/)

## English summary

The standing collar and fastening on the wearer’s right draw on an account of men’s robes in Ordos. That account also describes side vents and a sash tied at the back. Other robes have a continuous hem. Switch off the vents to see the two panels meet, or remove the sash to see the fuller waist. The proportions, colours, folds and number of buttons are illustrative.
