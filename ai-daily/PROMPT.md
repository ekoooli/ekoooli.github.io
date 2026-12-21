# 每日 AI 日报 · 生产流程

目标：产出 **4500-6500 字**、技术从业者向的 AI 情报文章。覆盖：硬情报（焦点）、速查（工具与模型）、横评（智能+分项+费用）、一线声音（X/播客）、**Agent 工程师补给（多 Agent/Bot/基础进阶/面试/实战）**、**AI 人物雷达（言论/行动/技巧/趣事）**、社区实战（掘金/Reddit）、人味（趣闻/骚操作）。

## 1. 采集

```bash
cd ~/ai-daily
python3 scripts/xhs.py collect                      # 小红书（无头静默；失败就跳过）
python3 scripts/linuxdo.py collect                  # linux.do（真实 Chrome 离屏窗口；失败跳过）
python3 -I scripts/collect.py --window 36           # 50+ 个信源
```

- 小红书需要登录态（见下方「小红书」）。失败/未登录时静默跳过，不影响其它源。
- linux.do 有 Cloudflare，用真实 Chrome 离屏窗口读取每日热门话题（见下方「linux.do」）；失败同样跳过。
- 主采集若 `[src] fail` 超过 8 个源、或 `clusters` < 30，重跑一次 `--window 48`；仍异常在文末注明。
- 每天把 digest 另存 `data/digest-YYYY-MM-DD.json`。

### 信源分层

| 层 | 源 |
|---|---|
| 官方一手 | OpenAI、Google DeepMind / AI Blog、Hugging Face、GitHub Changelog、Ollama |
| 英文媒体/专栏 | Techmeme、The Verge AI、Ars Technica AI、Simon Willison、Import AI、TLDR AI、The Rundown、One Useful Thing、Latent Space、AI Valley、MarkTechPost |
| **X / 播客** | follow-builders 中央 feed（26 位 builder 的推文 + 播客），无需 key |
| 中文媒体 | 量子位、InfoQ、爱范儿、雷锋网、钛媒体、少数派、极客公园、36氪（Google News site 查询） |
| **中文社区** | V2EX、linux.do、掘金（RSS + 热榜）、牛客、知乎热榜、B站热搜、微博热搜、IT之家、Solidot、头条 |
| **短视频/种草** | 抖音热榜（直连 API）、小红书（需登录） |
| **AI 短剧 / 视频图像** | Google 新闻「AI 短剧」「文生视频/文生图」关键词；HF `pipeline_tag` 取 text-to-video / text-to-image 热度 |
| **话题检索** | HN 关键词（agent harness / MCP / subagent / agent memory / claude skill / hook）、GitHub topic（mcp、ai-agents、claude-code、agent-memory、subagents、claude-plugins、claude-hooks） |
| **Agent 工程师补给** | `fetch_agent_learning`：Google News 查 AI Agent 入门/多 Agent 协同/Bot 开发/面试题/踩坑经验；GitHub Search 查面试仓库、multi-agent、agent memory、chatbot framework、agent 教程；HN Algolia 查一线实践讨论。结果按 `basic / advanced / interview / bot / practice` 分桶，每桶混排 news / GitHub / HN |
| **AI 人物雷达** | `fetch_people_radar`：Google News 近 7 天按姓名检索，当前名单含 土豆姐、Tibo（Thibault Sottiaux）、xQc、Sam Altman、Andrej Karpathy、Dario Amodei、Demis Hassabis、Yann LeCun、李飞飞、Jensen Huang、Boris Cherny、Peter Steinberger、Simon Willison；再加 follow-builders 的 X 原帖（`x_posts` 取前 30 条） |
| 论文/模型 | HF daily papers、HF trending、OpenRouter、Artificial Analysis、GitHub Search/Trending、Show HN、Product Hunt |
| 社区英文 | Reddit（默认免鉴权存档 API；可选 OAuth） |

### Reddit（默认已启用，不需要注册应用）

1. **默认：Arctic Shift 公开存档 API**，免鉴权、分钟级延迟，取 24h 内帖子标题/分数/评论/链接。
2. **可选：官方 OAuth**。`credentials.json` 里配 `client_id` / `client_secret` 时优先走官方接口。

已知坑：Reddit 限制每账号 app 数量，报 `Max clients have been reached` 就是撞上限——删旧应用，或干脆不配。

### linux.do（无需登录）

```bash
python3 scripts/linuxdo.py collect    # 真实 Chrome 离屏窗口，约 10-30 秒
```

- linux.do 前面有 Cloudflare，纯 HTTP 和 headless 浏览器都会吃 429/403；脚本用本机 Chrome + 持久化资料目录 `browser-profile-linuxdo/` 过校验。
- 只取公开接口 `/top.json?period=daily`（50 条每日热门），记录标题、链接、点赞/回复/浏览、标签；`collect.py` 会按 AI 关键词（标题或标签）过滤后并入聚类与 `community_voice`。
- 资料目录仅留在本机，公开发布时被排除；`scripts/linuxdo.py` 也不进入公开副本。

### 小红书（需要人工登录一次）

```bash
python3 scripts/xhs.py login      # 弹窗扫码（慢速模式：确认前不刷新、不关窗）
python3 scripts/xhs.py collect    # 默认无头静默，约 1-2 分钟
```

- 登录态在 `browser-profile/`，通常撑几周；`collect` 报"未登录/安全限制"就重跑 `login`。
- 数据取自搜索接口返回：`likes / collects / comments / shares / collect_ratio`，链接带 `xsec_token`。
- 关键词在 `scripts/xhs.py` 顶部 `KEYWORDS`，默认 AI 工具 / 副业 / 变现 / 提示词 / 工作流 / AI Agent / AI 面试 / AI 工程师。
- 建议小号，每天 1-2 次，别提频。

## 2. digest 字段地图

| 字段 | 内容 | 用在文章哪一节 |
|---|---|---|
| `top` | 聚类打分后的事件 | 焦点事件 |
| `x_posts` | follow-builders 精选 builder 推文（最多 30 条，赞/转/原推链接） | **X 上的声音** |
| `agent_learning` | `basic` / `advanced` / `interview` / `bot` / `practice` 五桶；每桶混排 Google News、GitHub、HN，含标题、链接、来源、摘要/星数/时间 | **Agent 工程师补给站** |
| `people_radar` | Google News 人物检索：`person`、标题、来源、链接、时间；覆盖 土豆姐、Tibo、xQc 等 13 人，x_posts 另供 X 原帖 | **AI 人物雷达** |
| `podcasts` | Latent Space 等新集 | X 节或快讯 |
| `agent_stack` | 9 个分层：harness / mcp / skill / subagent / memory / hook / workflow / plugin | **工具与模型速查** |
| `media_models` | `video` / `image` / `audio` 生成模型（likes、下载量、HF 链接） | **工具与模型速查** |
| `ai_drama` | AI 短剧/微短剧报道（价格、平台、题材、培训） | **工具与模型速查** 的短剧信号 |
| `open_source_tools` | `github_search` / `trending_ai` / `show_hn` | **工具与模型速查** |
| `model_leaderboard` | `top` / `open_weights` / `best_value`，含 `scores`（HLE、TerminalBench、GPQA、AIME、FrontierCode、Tau2、Omniscience） | **模型横评** |
| `cn_dev` | 掘金/牛客技术文章 | **社区实战** |
| `community_voice` | V2EX/少数派/热榜"人味"条目 | 趣闻/骚操作 |
| `linuxdo` | linux.do 每日热门话题（点赞/回复/浏览/标签） | **社区实战** / 趣闻 / 骚操作 |
| `reddit` | 各 subreddit 24h 高分帖 | **社区实战** |
| `xhs` | 小红书笔记（含 collects / collect_ratio） | **小红书上的 AI 生意** |
| `new_models` / `trending_models` | HF 新上架/热门 | 焦点 |
| `papers` | HF daily papers | 论文速览 |
| `hot_zh` | 微博/抖音/知乎/B站/头条/掘金/牛客 | 中文圈信号 |
| `fun` / `fun_raw` / `hacks` / `usage_posts` | 已打标趣闻、用法 | 趣闻 / 骚操作 |
| `tools_producthunt` | 新产品 | 快讯 |
| `radar_crosscheck` | 第三方雷达精选 | 交叉验证 |

## 3. 选题

**焦点事件（3-4 个，每个 600-800 字）**：
1. 至少 1 个来自 `new_models` / `trending_models`；
2. 至少 1 个是能直接用的产品/开源发布；
3. 优先 `sources` ≥ 2 的跨源事件；排除融资 PR、纯营销稿、[推广] 帖；
4. **避开上一期已写过的焦点**（读 `articles/` 下最近的 md）。

每个焦点必须写：发生了什么（事实/数字/时间）、技术要点（机制、与上一代差异）、**为什么重要（自己的判断）**、怎么用/谁受影响、待确认。用 WebFetch 打开 2-3 篇原文补参数、价格、上下文、限制。

**工具与模型速查（一张表，12 行左右）**：把"开源工具 / Agent 栈 / 生成模型"合成一节，避免版面切碎。
- 开源工具 2-3 行：`open_source_tools` 里 `delta` 或 `stars_today` 最高的；
- Agent 分层 5 行：`agent_stack` 的 mcp / harness / subagent / memory / hook 各取 1 个代表，写清解决哪一层；
- 生成模型 4 行：`media_models` 的 video / image 各 2 个，写 likes 与下载量。
- 表列：类别 / 名称（做成链接）/ 热度 / 一句话。
- 表下给**三条判断**：订阅与 agent 解耦 / Agent 栈缺默认组合 / 生成模型看生态接入而非跑分；再补 `ai_drama` 的 2-3 条短剧信号（价格、供给、培训），不写单部剧宣传稿。

**模型横评**：表格列 = 模型 / 智能指数 / HLE / TerminalBench / FrontierCode / 输入输出价 / 是否开源；取 `top` 前 5 + `open_weights` 前 2 + `best_value` 第 1。结论必须含：综合天花板、**哪个专项榜被反超**、最划算的是谁、一条速度观察。

**X 上的声音（3-5 条）**：从 `x_posts` 挑有信息量或反差感的，写明作者、赞数、原推链接，一句"为什么值得看"。空话转发不要。播客有料带一条。

**社区实战（3-5 条）**：从 `cn_dev`（掘金）、`community_voice`（V2EX、少数派、linux.do、热榜）、`linuxdo`、`reddit` 挑有具体做法或数字的，写清解决了什么问题、做法、边界。

**Agent 工程师补给站（4-6 条，新增）**：从 `agent_learning` 五个桶挑，至少覆盖 3 类（基础/进阶/面试/Bot/实战）。基础知识先讲清概念、适用任务和不适用；进阶/实战写架构、工具调用、记忆、评测或踩坑；面试题写成“问题 → 答题骨架 → 易错点”，注明是编辑归纳而非泄题；Bot 与多 Agent 可补 `agent_stack.bot` / `multi_agent`。优先用 GitHub 原仓库、官方文档、HN 原帖；Google News 聚合标题只作线索，打开原文核验，CSDN/营销号不得单独作为技术结论依据。观点挂来源，自己的归纳明确标注；没有合适内容就少写，不编造。

**AI 人物雷达（3-5 条，新增）**：从 `people_radar` 与 `x_posts` 选，写清是谁、说了/做了什么、一句为什么值得看。每天尽量轮换，不要只盯 Sam Altman/Karpathy；土豆姐、Tibo、xQc 等出圈创作者和女性研究者/工程师/主播都要有露出机会，但不凑数。优先人物原话、原视频/原帖；媒体转述必须写明，并和网友吐槽、编辑判断分开。技巧必须能照着做或能验证，趣事要有据可查。

**小红书上的 AI 生意（2-4 条）**：按 `collect_ratio`（收藏/点赞）选，优先 ≥1.5 且 `collects` ≥3000。写清工具组合、步骤、赚什么（时间/流量/服务费/信息差）、门槛。

**趣闻（1-3 条）**：真正"出洋相/出圈/翻车"的。宁缺毋滥，没有就写一句说明。

**骚操作（1-3 条）**：能"照着做"的。写清工具、做法、坑。纯产品发布不算。

## 4. 写作

写入 `articles/YYYY-MM-DD.md`，结构固定：

```markdown
# <主标题：把当天最硬的两件事讲成一句判断>｜AI 日报 MM-DD

<导语：2-3 句，今天几条主线各一句>

## 今天值得知道的 N 件事
- 6-9 条，每条带链接，≤ 45 字

## 焦点一 / 二 / 三（/ 四）
**发生了什么** / **技术要点** / **为什么重要** / **怎么用** / **待确认**
（末尾：原文：[官方](url) · [媒体](url)）

## 工具与模型速查
| 类别 | 名称 | 热度 | 一句话 |
- 三条判断 + 2-3 条短剧信号

## 模型横评
| 模型 | 智能指数 | HLE | TerminalBench | FrontierCode | 输入/输出 | 开源 |
- 四条结论（含速度观察）

## X 上的声音
- 3-5 条，带 x.com 原推链接与赞数

## AI 人物雷达
- 3-5 条：来自 `people_radar` 与 `x_posts`；覆盖研究者、工程师、公司一号位、AI 创作者/主播（如土豆姐、Tibo、xQc），写清言论、行动、技巧或趣事，带链接

## 社区实战：掘金、linux.do 与 Reddit
- 3-5 条，带原文链接

## Agent 工程师补给站
- 4-6 条：至少覆盖基础概念、进阶架构/多 Agent、Bot、面试题拆解、工程经验中的 3 类；带来源链接；编辑归纳的答题骨架和判断须标明

## 小红书上的 AI 生意
- 2-4 条，按收藏率选，带笔记链接

## 趣闻
- 1-3 条

## 骚操作
- 1-3 条

## 论文速览
- 3 条

## 中文圈信号
- 2-4 条，带链接；热榜没有相关就如实写

## 快讯
- 8-14 条，分组：公司 / 模型 / 产品 / 开源 / 基础设施 / 政策 / 生态

## 可选选题
- 3 条

---

*本文由 AI 自动采集 50+ 个信源（含 X、Reddit、掘金、linux.do、小红书、抖音热榜、HN、arXiv、Agent 知识与人物雷达）生成，事件排序基于跨源共振与社区热度，非人工编辑推荐。*
```

写作要求：

- **4500-6500 字**，口径是"汉字 + 英文/数字词"，不含链接 URL（`render.py` 输出即此）。
- 面向开发者/技术负责人：讲清 API、参数、价格、上下文、部署、兼容性。不写"赋能""颠覆""震惊"。
- 每个判断挂事实或链接；推测必须标注。
- 中文为主，专有名词保留英文原名。
- 不用 emoji；不写空泛总结段。
- 速查表、趣闻、骚操作最容易注水：少写不如写实。

### 来源硬规则（每条都要）

文章里每一条信息都必须带可点击来源；**digest 里没有 url 的条目不要写**。

| 位置 | 写法 |
|---|---|
| 焦点 | 末尾 `原文：[官方](url) · [媒体](url)`，至少两篇 |
| 表格 | 名称本身做成链接（GitHub 仓库 / HF 模型页 / `artificialanalysis.ai/models/<slug>`） |
| X | 作者或正文挂 `x.com/.../status/...` |
| 社区 / 小红书 | 标题挂原文；小红书用带 `xsec_token` 的链接 |
| 趣闻 / 骚操作 / 论文 / 中文圈 | `[标题](url)` 或句末 `（[来源](url)）` |
| 快讯 | 每条末尾挂来源 |

自查（任何一节 0 链接就回去补）：

```bash
python3 - <<'PY'
import re
md=open('articles/YYYY-MM-DD.md',encoding='utf-8').read()
for s in re.split(r'\n## ', md)[1:]:
    print(len(re.findall(r'\]\(https?://', s)), s.split('\n')[0][:24])
PY
```

## 5. 渲染与发布

每期一个独立页面，左侧自动生成「本期目录」+「历史日报」，右侧正文；另有归档总览页。

```bash
cd ~/ai-daily
python3 -I scripts/render.py articles/YYYY-MM-DD.md --history state.json
```

发布流程（每期新建页面，不覆盖旧期）：

1. `publish_artifact(file_path=site/YYYY-MM-DD.html, title="AI 日报 YYYY-MM-DD")`，不传 id，新建 Magpie artifact；
2. 更新 `state.json` 的 `issues`（倒序，同日期替换），登记 date、title、words、Pages URL `https://blog.crayon.homes/ai-daily/YYYY-MM-DD.html`，Magpie artifact 的地址另存为 `artifact_url`；
3. 再渲染当期 HTML 和归档页；
4. 在 GitHub Pages 仓库 `ekoooli/ekoooli.github.io` 的 `gh-pages` 分支，把公开项目与文章同步到 `ai-daily/`：本机 `scripts/`（公开副本排除 `xhs.py`、`linuxdo.py`）、`PROMPT.md`、`credentials.example.json`、`articles/` 和 `site/`，不包含真实凭据、`browser-profile/`、`browser-profile-linuxdo/`、`data/` 原始抓取数据、`state.json` 或本机日志；公开归档状态位于 `site/issues.json`；
5. 确认 Git diff 仅包含 `ai-daily/` 下的预期公开文件后，提交 `docs(ai-daily): publish YYYY-MM-DD issue` 并推送 `gh-pages`。若克隆、同步或 diff 检查异常，停止推送并保留本机发布结果，收尾注明失败；
6. 站点入口为 `https://blog.crayon.homes/ai-daily/`，单期为 `https://blog.crayon.homes/ai-daily/YYYY-MM-DD.html`。

线上侧栏和归档页使用 `site/issues.json` 的相对文件路径。`state.json` 仅作本机私有状态，不进入公开仓库；artifact 地址不写入文章、公开 JSON 或页面 HTML，只在本机运行收尾中按需报告。

## 6. 收尾

5-8 行汇报：日期、源成功/失败数、焦点、速查表条数、横评最突出结论、Agent 补给站条数与覆盖桶、人物雷达条数与最出圈的一条、短剧条数、X 最高赞、小红书条数、字数、链接数、本期与归档地址。连续失败的源、小红书登录失效都要点出来。
