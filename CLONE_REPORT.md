# original vs clone · 克隆评估报告

## 结论
- 原站 URL: https://dollop-cafe.framer.website/
- 克隆 URL: http://127.0.0.1:4174/
- 自动推断复杂度: L2
- 复刻模式建议: 视觉复刻 / 内容爆改
- 自动报告边界: 结构、数量、框架、console 可自动比；传入 visual-diff 后可纳入像素差异分。内容残留和法务仍需审计。

## 技术信号
| 项目 | 原站 | 克隆站 |
|---|---|---|
| title | Dollop — Coffee House & Roastery, Manchester | Dollop — Coffee House & Roastery, Manchester |
| lang | en-GB | en-GB |
| frameworks | none | none |
| scrollHeight | 17417 | 17417 |
| h1 | dollop | dollop |

## 数量对比
| 指标 | 原站 | 克隆站 | 自动评分 |
|---|---:|---:|---:|
| sections | 16 | 16 | 5/5 |
| links | 104 | 104 | 5/5 |
| images | 88 | 88 | 5/5 |
| video | 0 | 0 | 5/5 |
| canvas | 0 | 0 | 5/5 |
| forms | 1 | 1 | 5/5 |
| buttons | 2 | 2 | 5/5 |
| inputs | 18 | 18 | 5/5 |
| interactive | 126 | 125 | 5/5 |
| scripts | 2 | 3 | 3/5 |

## 复刻评分
- 源证据: 3/5
- 结构保真: 5/5
- 视觉保真: 4.5/5
- 动效/交互: 5/5
- 响应式: 4/5
- 功能完整: 5/5
- 内容替换: 需人工看文案残留
- 法务/部署风险: 需人工核查 license / 素材

## Console
- 原站 console errors: 0
- 克隆 console errors: 0
- 原站 page errors: 0
- 克隆 page errors: 0

## 路由覆盖
- 原站路由: 25
- 克隆路由: 12
- 覆盖率: 48%
- 原站 route map: RECON\routes\original-route-map.json
- 克隆 route map: RECON\routes-clone\clone-route-map.json
- 缺失路由: /menu/almond-croissant, /menu/cinnamon-bun, /menu/latte, /menu/cortado, /menu/espresso, /menu/filter-of-the-day, /menu/cold-brew, /menu/iced-matcha, /menu/hot-chocolate, /menu/chai, /menu/pain-au-chocolat, /menu/blueberry-muffin, /menu/avocado-toast
- 额外路由: 无


## 交互覆盖
- 原站可见交互目标: 80
- 克隆可见交互目标: 80
- 原站 canvas 目标: 0
- 克隆 canvas 目标: 0
- 原站 changed actions: 22/22
- 克隆 changed actions: 12/12
- 原站 interaction probe: RECON\interactions\original-interactions.json
- 克隆 interaction probe: RECON\interactions-clone\clone-interactions.json
- 判断: 交互数量信号不一致，需要检查缺失状态或过度实现。


## 截图证据
- 原站侦察: RECON\original-recon.json
- 克隆侦察: RECON\clone-recon.json
- 像素差异: RECON\visual-diff-1440.json
- 像素差异率: 0.014298649786606955
- 原站截图: screenshots\original-1440.png, screenshots\original-768.png, screenshots\original-390.png
- 克隆截图: screenshots\clone-1440.png, screenshots\clone-768.png, screenshots\clone-390.png

## 已知缺口
- 未传入 visual-diff 时，视觉保真需要打开截图人工确认。
- 法务、素材授权、品牌替换完整度需要人工核查。
