# 民族内容待办计划 · Ethnic content roadmap

这份清单按 `packages/assets/index.ts` 当前登记的民族分组维护。勾选表示仓库里已经有至少一个可浏览的文化资产，不代表该民族内容已经完整。后续每加入一个有来源、有文化说明和结构检查的资产，就在对应条目下补充名称与日期。

## 已有首批内容

- [x] 蒙古族 · `morin-khuur`、`tovshuur`、`ger`、`mongolian-deel`、`sulde` 等
- [x] 鄂伦春族 · `birch-bark-canoe`、`roe-deer-hat`、`oren` 等
- [x] 达斡尔族 · `daur-house`、`daur-hockey`
- [x] 鄂温克族 · `evenki-cradle`、`evenki-reindeer-saddle`、`evenki-sunflower`
- [x] 赫哲族 · `hezhen-sled`、`hezhen-fish-spear`、`hezhen-storehouse`、`hezhen-fish-skin-coat`
- [x] 朝鲜族 · `gayageum`、`janggu`、`sangmo`
- [x] 藏族 · `tibetan-lute`、`tibetan-prayer-wheel`、`tibetan-tea-churn`
- [x] 维吾尔族 · `rawap`、`dutar`、`satar`、`tanbur`、`aijieke`、`qalun`、`khushtar`、`dap`、`yengisar-knife`、`uyghur-doppa`、`uyghur-flower-felt`、`uyghur-atlas-silk`、`uyghur-aywan-house`
- [x] 苗族 · `lusheng`、`miao-silver-horns`、`miao-silver-collar`、`miao-stilt-house`
- [x] 侗族 · `dong-pipa`、`dong-drum-tower`、`dong-wind-rain-bridge`
- [x] 壮族 · `zhuang-bronze-drum`
- [x] 傣族 · `dai-elephant-drum`
- [x] 德昂族 · `hulusi`（跨民族使用，文化说明需继续细分）
- [x] 阿昌族 · `hulusi`（跨民族使用，文化说明需继续细分）
- [x] 哈尼族 · `hani-mushroom-house`
- [x] 白族 · `bai-tie-dye-cloth`
- [x] 彝族 · `yi-four-string`
- [x] 哈萨克族 · `dombra`、`kazakh-kobyz`、`kazakh-syrmak-felt`

## 下一轮优先补充

- [x] 维吾尔族 · 热瓦普的形制与弦路复核（主弦、共鸣弦、琴桥、琴枕、弦轴、尾部固定）
- [ ] 维吾尔族 · 萨塔尔的更多地方形制和弓法说明
- [x] 哈萨克族 · 库布孜的地区变体、马尾弦和琴弓细节
- [x] 藏族 · 扎木聂三组双弦结构复核
- [ ] 藏族 · 扬琴类和寺院法器的来源整理
- [x] 蒙古族 · 马头琴、四胡的弦路、弓毛、共鸣箱和地区形制复核
- [x] 彝族 · 龙头四弦的琴弦、琴桥、琴枕、弦轴和尾部固定复核
- [ ] 苗族、侗族、壮族 · 补齐代表性器物的来源和 3D 结构说明
- [ ] 鄂伦春族、鄂温克族、赫哲族 · 增加狩猎工具、舟具和居住器物的区域变体

## 每个新资产的完成条件

- [ ] 至少一条可靠来源，优先博物馆、政府或非遗资料
- [ ] `culture.md` 写明地区、用途、形制差异和来源
- [ ] 模型有独立的语义部件名，便于检查和后续交互
- [ ] 弦乐器检查琴弦、琴桥、琴枕、弦轴、演奏面和尾部固定
- [ ] 参数或预设表达已确认的地方变体，避免把单一形制写成唯一标准
- [ ] 通过类型检查、单元测试、构建和导出测试
