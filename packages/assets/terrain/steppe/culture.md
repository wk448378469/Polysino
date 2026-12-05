# 草原地形块 · Steppe terrain

- 本民族名称：ᠲᠠᠯ᠎ᠠ（拼写待核实） / тал / tal-a，意为「平原、草原」
- 类别：地形

## 用途

这是给场景（kit）铺底的地形块，模拟起伏平缓的典型草原（例如呼伦贝尔、锡林郭勒）。它不是某一处真实地点的复刻。

## 季节

- **春**：枯草与新绿相间，局部露出土色，冰雪刚化。
- **夏**：草最茂盛，是一年里放牧最好的时节，那达慕也多在夏季举行。
- **秋**：草色枯黄，是转场和打草、储备冬草的季节。
- **冬**：积雪覆盖，迎风坡和高处露出枯草。

牧民按季节在不同的草场之间转场（四季营地 / 冬夏营地）。场景里的全局 `season` 参数，就是为了表现这一点。

## 拼接

相邻地块用相同的 `size`、`feature`、`relief`、`seed`，`chunkX` / `chunkZ` 相差 1，边缘就能无缝拼接。用 `heightAt(x, z, params)` 可以查询地面高度，用来摆放其他资产。

## 预设

- `hulunbuir`：草色更绿、起伏更大，大致模拟呼伦贝尔草原。
- `gobiEdge`：草色偏黄、起伏小，大致模拟戈壁边缘的荒漠草原。

这两个预设只是大致的色调示意，不是对具体地点的测绘。

---

## English summary

A tileable terrain chunk of gently rolling grassland used as the ground of scenes. The color follows the shared `season` param: patchy greening in spring, lush in summer, golden in autumn, snow with dry grass showing in winter. Herders move between seasonal pastures, which is why the season param drives everything in a kit. Neighboring chunks tile seamlessly when they share `size`, `feature`, `relief` and `seed`. `heightAt()` returns the ground height for placing other assets.
