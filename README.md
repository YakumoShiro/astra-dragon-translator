# Astra 龙语翻译器 v3.1.1

双击 `start-local.bat` 或 `index.html` 即可使用。页面可通过 `file://` 打开，素材已内嵌。运行时无需 Node.js、服务器、CDN 或网络。

- **人话 → 龙语**提供 21 个细分域和 1 个通用域，共 22 域。v3.1.1 独立识别直播与查房、核验与吃瓜博弈、心态反内耗与松弛，并细化 B 站视频二创和日常社交语料。支持三档浓度和十个独立配方开关。「换个说法」切换 seed。同一文本、配方和 seed 生成相同结果。
- **智能语境门控**默认开启，按语义跳过不合时宜的估时、安慰和热梗配方。关闭门控后，已勾选的估时和安慰会强制执行。结果区显示主题、极性、句型、置信度、对象、命中的热梗及被跳过的配方。
- **热梗学术化**默认开启。内置 375+ 条全网、B站、AI 圈、职场与游戏社交热梗，支持大小写、常见异写和语境消歧。关闭后，命中的原词仍参与主题与极性分析，并按原样出现在正文中。离线词库随版本更新。
- **龙语 → 人话**按生成规则剥离叠甲，回译经典原话和官腔化热梗，并精简外部文本中能识别的套话。引文、链接及热梗之外的结构化事实有文本护盾。热梗异写会还原成约定的白话形式，标点和普通措辞也可能变化。结果区显示剥离层数和字数压缩率。
- **含龙量体检**显示六维得分和四类补充诊断。转换模式对转换结果评分，体检模式对原文评分。
- 两种 PNG 分享图均为 1080 像素宽。长文在分享图内自动截取，页面仍保留全文。最近 20 条结果使用浏览器的 `localStorage`，存储受限时当次页面内仍可回看。
- 原文框可用 `Ctrl+Enter` 或 `⌘+Enter` 执行当前操作。

## 引擎 API

`humanToDragon(text, options)` 和 `dragonToHuman(text)` 返回字符串。需要元数据时可调用：

- `analyze(text)` 返回主题、置信度、带权命中项、独立极性、句型、时间、对象、谓语、热梗命中 `memes`、去重原词 `memeTerms` 和中文说明 `rationale`。其中 `generic` 表示缺少主题依据，置信度为 `low`。
- `translateToDragon(text, { density: 2, seed: 0, smartGate: true, switches: { progress: false } })` 返回 `{ text, progress, analysis, skippedSwitches, intent, intentLabel, rewrittenCore }`。进度播报独立于正文。`detectIntent(text)` 继续兼容旧版常用意图键，新主题可从 `analysis.domain` 读取。
- `detoxDragon(text)` 返回 `{ text, strippedLayers, originalLength, cleanedLength, compressionRate }`。压缩率为 0 到 1 之间的比例，剥离层数按命中的类别计数。
- 可用开关为 `boundary`、`nonEvent`、`phantomCorrect`、`untouched`、`timeCaveat`、`selfUndermine`、`officialese`、`comfort`、`progress`、`memeAcademic`，默认开启。三档分别为微醺叠甲、标准 Astra、终极免责官腔。目标篇幅按短输入设定，长输入会继续保留核心事实。

`dragon-memes.js` 暴露 `scanMemes(text)`、`rewriteMemes(text, options)` 和 `detoxMemes(text)`。网页中的全局命名空间是 `AstraDragonMemes`。

## v3.1.1 模块

| 模块 | 负责内容 |
| --- | --- |
| `dragon-analyze.js` | 正则与关键词加权、独立极性和否定判断、六种句型、时间及对象抽取 |
| `dragon-lexicon.js` | 引文和结构化事实护盾、长词优先的双向词表、固定搭配守卫和降级 |
| `dragon-memes.js` | 离线热梗词库、语境守卫、可逆官腔化 |
| `dragon-domains.js` | 22 域 × 三极性语料，各层可替换的表达，以及微醺档的短句 |
| `dragon-compose.js` | 核心句重组、智能门控、四候选质检、三档编排和反向解毒 |
| `dragon-engine.js` | 统一 API、旧意图兼容、配方与 seed 参数处理 |

六个核心模块均采用 UMD。浏览器通过按依赖排序的 classic defer 脚本加载，Node.js 通过 CommonJS 加载。运行时使用本地规则和语料。

## 构建与验证

使用支持现代 JavaScript 的 Node.js（建议 20 或更新版本），在项目目录运行：

```text
node scripts/build-assets.js
node tests/engine.test.js
```

素材脚本读取 `assets/` 下的四张 JPEG，生成 `js/assets-data.js`。无需安装 npm 依赖。测试覆盖原有体检仪、分享图中文禁则换行、内嵌图片逐字节一致，以及原有的 20 条自由输入矩阵。测试也覆盖热梗消歧、配方独立启停、正反向转换、22 域三极性语料完整性、细化子域反串台和浏览器脚本依赖顺序。

## 规则与来源

防御 / 边界、没改什么、官腔造词、验证细节、安慰模板、冒号揭晓的权重分别为 24、16、18、16、14、12。六维是本站的体检分数，结合上游正则和评分规则扩展。每维第一次命中记半分权重，第二次命中记满该维权重。分段为 0–24 人话清透、25–49 淡淡龙气、50–74 龙鳞显现、75–100 真龙现身。分数反映这些语言特征的命中情况。加粗、网页链接、表格和宣布技能只作补充诊断。上游在独立的进度文本中检查宣布技能，本站取当前文本。

- 正则来源为 [上游 metrics.py](https://github.com/molang163/chinese-natural-reply/blob/af803a49234e8bf992e02e11403c57896dc1ed0c/evals/tools/metrics.py)。
- 原有九个开关与经典解毒样本参考 [上游 README](https://github.com/molang163/chinese-natural-reply/blob/main/README.md)、[SKILL.md 的对话例子](https://github.com/molang163/chinese-natural-reply/blob/main/skills/chinese-natural-reply/SKILL.md#例子)及 [评分标准](https://github.com/molang163/chinese-natural-reply/blob/main/evals/rubric.md)。
- 加权语义分流、素材选择和去重参考 [人话翻译局引擎](https://github.com/iiiiiiiiiiiiiKK/plain-speak-bureau/tree/main/src/engine)。
- 文本保护、固定搭配守卫与候选择优参考 [趣 AI 味引擎](https://github.com/fengxingxuerong/quaiwei/tree/master/src/engine)。

## 美术素材致谢

- Astra 角色主立绘（`assets/astra-hero.jpg`）二创画师：**ZipZipPipe**（发布平台：**bilibili**）；
- 3 张 Q 版 Astra 状态表情图（`assets/chibi-*.jpg`）基于该二创角色设定衍生绘制，仅作非商业用途展示。如有版权或下架需求请随时联系处理。

### 上游 MIT 许可

```text
MIT License

Copyright (c) 2026 molang163

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
