#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""AI 日报采集器：多源拉取 -> 归一化 -> 聚类去重 -> 打分 -> digest.json

只依赖标准库 + bs4(可选，用正则兜底)。用法：
    python3 scripts/collect.py [--window 36] [--out data/digest.json]
"""
import argparse
import html as html_lib
import http.client
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/122.0 Safari/537.36")

# ---------------------------------------------------------------- 信源定义
# tier: 1=官方一手 / 2=高信噪比媒体或精选 / 3=社区与聚合
FEEDS = [
    # 官方一手
    ("OpenAI News", "https://openai.com/news/rss.xml", 1, "en", "official"),
    ("Google DeepMind", "https://deepmind.google/blog/rss.xml", 1, "en", "official"),
    ("Google AI Blog", "https://blog.google/technology/ai/rss/", 1, "en", "official"),
    ("Hugging Face Blog", "https://huggingface.co/blog/feed.xml", 1, "en", "official"),
    ("GitHub Changelog", "https://github.blog/changelog/feed/", 1, "en", "official"),
    # 精选 / 媒体
    ("Techmeme", "https://www.techmeme.com/feed.xml", 2, "en", "media"),
    ("Simon Willison", "https://simonwillison.net/atom/everything/", 2, "en", "blog"),
    ("Import AI", "https://importai.substack.com/feed", 2, "en", "newsletter"),
    ("The Verge AI", "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", 2, "en", "media"),
    ("Ars Technica AI", "https://arstechnica.com/ai/feed/", 2, "en", "media"),
    ("MarkTechPost", "https://www.marktechpost.com/feed/", 2, "en", "media"),
    # 中文
    ("量子位", "https://www.qbitai.com/feed", 2, "zh", "cnmedia"),
    ("InfoQ中文", "https://www.infoq.cn/feed", 2, "zh", "cnmedia"),
    ("爱范儿", "https://www.ifanr.com/feed", 2, "zh", "cnmedia"),
    ("雷锋网", "https://www.leiphone.com/feed", 2, "zh", "cnmedia"),
    ("钛媒体", "https://www.tmtpost.com/rss.xml", 2, "zh", "cnmedia"),
    ("少数派", "https://sspai.com/feed", 3, "zh", "cnmedia"),
    ("V2EX", "https://www.v2ex.com/index.xml", 3, "zh", "community"),
    ("掘金", "https://juejin.cn/rss", 3, "zh", "community"),
    ("极客公园", "https://www.geekpark.net/rss", 2, "zh", "cnmedia"),
    # 用法/骚操作/趣闻 侧的信源
    ("TLDR AI", "https://tldr.tech/api/rss/ai", 2, "en", "newsletter"),
    ("The Rundown AI", "https://www.therundown.ai/feed", 2, "en", "newsletter"),
    ("One Useful Thing", "https://www.oneusefulthing.org/feed", 2, "en", "blog"),
    ("Latent Space", "https://www.latent.space/feed", 2, "en", "newsletter"),
    ("AI Valley", "https://www.aivalley.ai/feed", 3, "en", "media"),
    # 工具/基础设施官方博客
    ("Ollama Blog", "https://ollama.com/blog/rss.xml", 2, "en", "official"),
    ("Lobsters", "https://lobste.rs/rss", 3, "en", "community"),
    # Google 新闻兜底：补齐 36氪 / 机器之心 等没有可用 feed 的中文站
    ("Google新闻中文", ("https://news.google.com/rss/search?q=AI+OR+%E5%A4%A7%E6%A8%A1%E5%9E%8B"
                        "+OR+%E6%99%BA%E8%83%BD%E4%BD%93&hl=zh-CN&gl=CN&ceid=CN:zh-Hans"),
     2, "zh", "cnmedia"),
    ("AI短剧", ("https://news.google.com/rss/search?q=AI%E7%9F%AD%E5%89%A7+OR+AI%E5%BE%AE%E7%9F%AD%E5%89%A7"
                "&hl=zh-CN&gl=CN&ceid=CN:zh-Hans"), 2, "zh", "drama"),
    ("AI视频图像", ("https://news.google.com/rss/search?q=%E6%96%87%E7%94%9F%E8%A7%86%E9%A2%91+OR+%E6%96%87%E7%94%9F%E5%9B%BE"
                   "+OR+AI%E8%A7%86%E9%A2%91%E7%94%9F%E6%88%90&hl=zh-CN&gl=CN&ceid=CN:zh-Hans"),
     2, "zh", "media"),
    ("36氪", ("https://news.google.com/rss/search?q=site%3A36kr.com+AI"
              "&hl=zh-CN&gl=CN&ceid=CN:zh-Hans"), 2, "zh", "cnmedia"),
    # AI 热点聚合站；它已对多源去重、编排，放 tier 3，作为线索补充而不压过一手信源
    ("AIHOT 精选", "https://aihot.news/feed.xml", 3, "zh", "digest"),
    # 趣闻/翻车向：专门捞"AI 出洋相/网友整活"这类高传播低门槛内容
    ("Google新闻趣闻", ("https://news.google.com/rss/search?q=AI+%E7%BF%BB%E8%BD%A6+OR+AI+%E4%B9%8C%E9%BE%99"
                        "+OR+AI+%E6%95%B4%E6%B4%BB+OR+AI+%E9%AC%BC%E7%95%9C+OR+AI+%E7%A6%BB%E8%B0%B1"
                        "+OR+AI+%E7%8E%A9%E6%A2%97&hl=zh-CN&gl=CN&ceid=CN:zh-Hans"),
     3, "zh", "fun"),
]

# 这些源本身不是 AI 垂直源，必须命中 AI 关键词才收录
REQUIRE_KEYWORD = {"GitHub Changelog", "少数派", "V2EX"}

# 更新频率低的源（周更专栏、深度博客）用更宽的窗口
WIDE_WINDOW = {"Import AI": 240, "Simon Willison": 96, "One Useful Thing": 240,
               "Latent Space": 240, "AI Valley": 96}

# 趣味 / 翻车类信号（用于"趣闻"板块）
FUN_WORDS = ("翻车", "乌龙", "奇葩", "搞笑", "吐槽", "离谱", "闹剧", "沙雕", "玩梗",
             "整活", "鬼畜", "笑死", "段子", "迷惑", "磕一个", "闹笑话",
             "道歉", "抵制", "造假", "被抓", "假装", "冒充", "离职", "拯救",
             "funny", "weird", "absurd", "parody", "hoax", "joke", "meme",
             "backlash", "embarrass", "caught", "pretend")

# 用法 / 骚操作类信号（用于"骚操作"板块）
HACK_WORDS = ("骚操作", "玩法", "技巧", "提示词", "实操", "手把手", "教程",
              "神器", "白嫖", "土办法", "一句话", "我把", "我用", "让它", "批量",
              "workflow", "prompt", "trick", "hack", "use case",
              "i built", "i made", "i used", "show hn")

# 政策/安全类话题不归入"趣闻/骚操作"，避免硬新闻被分错栏
POLICY_WORDS = ("呼吁", "监管", "法案", "政策", "白皮书", "合规", "伦理",
                "regulation", "policy", "ethics", "safety", "compliance")

# NewsNow 公共实例的热榜源（实测可用；失效时静默跳过）
NEWSNOW = [
    ("weibo", "微博热搜"),
    ("douyin", "抖音热点"),
    ("zhihu", "知乎热榜"),
    ("bilibili-hot-search", "B站热搜"),
    ("toutiao", "今日头条"),
    ("ithome", "IT之家"),
    ("solidot", "Solidot"),
    ("juejin", "掘金"),
    ("nowcoder", "牛客"),
]

# 判断一条内容是否与 AI 相关（热榜/泛科技源必须过这道闸）
AI_KEYWORDS = [
    "ai", "aigc", "agi", "llm", "gpt", "chatgpt", "claude", "gemini", "llama", "qwen",
    "deepseek", "openai", "anthropic", "nvidia", "英伟达", "算力", "大模型", "模型",
    "智能体", "agent", "mcp", "多模态", "推理", "训练", "微调", "开源", "机器人", "具身",
    "自动驾驶", "智驾", "生成式", "文生图", "文生视频", "sora", "数字人", "语音", "芯片",
    "gpu", "tpu", "transformer", "diffusion", "rag", "提示词", "prompt", "copilot",
    "豆包", "通义", "千问", "文心", "元宝", "kimi", "智谱", "月之暗面", "minimax",
    "阶跃", "百川", "昇腾", "寒武纪", "机器学习", "深度学习", "神经网络",
]

# 一手 AI 源：来自这些源的内容默认与 AI 相关
AI_CATEGORIES = {"official", "digest", "newsletter", "blog"}

# 发布信号词：用于给"发布/开源/上线"类事件加权
LAUNCH_WORDS = ("发布", "上线", "推出", "开源", "正式", "宣布", "launch", "release",
                "introduc", "unveil", "announc", "open-source", "general availability",
                "now available", "ships", "公布")


# ---------------------------------------------------------------- 工具函数
def now_utc():
    return datetime.now(timezone.utc)


def fetch(url, timeout=15, retries=2):
    last = None
    for attempt in range(retries):
        try:
            return _fetch_once(url, timeout)
        except Exception as e:  # 网络抖动 / 偶发 HTML 错误页，重试一次
            last = e
            if attempt + 1 < retries:
                time.sleep(1.5)
    raise last


def _fetch_once(url, timeout):
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Accept": "application/rss+xml, application/atom+xml, application/json, text/html, */*",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        # AIHOT 的 RSS/API 只返回压缩内容，没有这个头会 406 compression_required
        "Accept-Encoding": "gzip",
    })
    with urllib.request.urlopen(req, timeout=timeout) as r:
        try:
            raw = r.read()
        except http.client.IncompleteRead as e:  # 大页面（GitHub Trending）偶发断流
            raw = e.partial
        charset = r.headers.get_content_charset() or "utf-8"
        if r.headers.get("Content-Encoding", "").lower() == "gzip":
            import gzip
            raw = gzip.decompress(raw)
    for enc in (charset, "utf-8", "gb18030"):
        try:
            return raw.decode(enc, errors="strict")
        except (UnicodeDecodeError, LookupError):
            continue
    return raw.decode("utf-8", errors="ignore")


def strip_html(s):
    if not s:
        return ""
    s = re.sub(r"(?is)<(script|style).*?</\1>", " ", s)
    s = re.sub(r"(?s)<[^>]+>", " ", s)
    s = html_lib.unescape(s)
    return re.sub(r"\s+", " ", s).strip()


def parse_time(s):
    if not s:
        return None
    s = s.strip()
    try:
        dt = parsedate_to_datetime(s)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except Exception:
        pass
    try:
        dt = datetime.fromisoformat(s.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except Exception:
        return None


def local_tag(el):
    return el.tag.split("}")[-1] if isinstance(el.tag, str) else ""


def child_text(el, names):
    for c in el:
        if local_tag(c) in names and c.text:
            return c.text
    return ""


def child_link(el):
    for c in el:
        if local_tag(c) != "link":
            continue
        href = c.get("href")
        if href:
            return href
        if c.text and c.text.strip().startswith("http"):
            return c.text.strip()
    # RSS: <link> 作为 text 节点时 child_text 已能取到，但 guid 兜底
    return ""


def parse_feed(text):
    """解析 RSS/Atom，返回原始条目列表。"""
    items = []
    text = text.lstrip("\ufeff \n\r\t")
    try:
        root = ET.fromstring(text)
    except ET.ParseError:
        # 处理带非法字符的 feed：丢弃控制字符后重试
        cleaned = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", text)
        root = ET.fromstring(cleaned)

    nodes = [el for el in root.iter() if local_tag(el) in ("item", "entry")]
    for el in nodes:
        title = child_text(el, ("title",)).strip()
        link = child_link(el)
        if not link:
            guid = child_text(el, ("guid", "id")).strip()
            if guid.startswith("http"):
                link = guid
        desc = child_text(el, ("description", "summary", "encoded", "content"))
        ts = parse_time(child_text(el, ("pubDate", "published", "updated", "date")))
        if not title:
            continue
        items.append({
            "title": strip_html(title),
            "url": link.strip(),
            "snippet": strip_html(desc)[:400],
            "ts": ts,
        })
    return items


# ---------------------------------------------------------------- 各源抓取
def fetch_feed(spec, window_h, limit):
    name, url, tier, lang, cat = spec
    items = parse_feed(fetch(url))
    # 按时间倒序，避免老 feed 的顺序差异把新鲜条目截掉
    items.sort(key=lambda x: x["ts"] or datetime(1970, 1, 1, tzinfo=timezone.utc), reverse=True)
    cutoff = now_utc() - timedelta(hours=WIDE_WINDOW.get(name, window_h))
    out = []
    for it in items[:limit]:
        ts = it["ts"]
        if ts and ts < cutoff:
            continue
        title, platform = it["title"], name
        if name.startswith("Google新闻"):
            # Google News 标题形如「标题 - 媒体名」，把媒体名拆出来当 platform
            parts = re.split(r"\s+-\s+", title)
            if len(parts) >= 2 and 2 <= len(parts[-1]) <= 12:
                platform = parts[-1]
                title = " - ".join(parts[:-1])
        out.append({
            "title": title, "url": it["url"], "snippet": it["snippet"],
            "ts": ts.isoformat() if ts else "", "source": name, "tier": tier,
            "lang": lang, "cat": cat, "platform": platform, "heat": 0.0,
        })
    return out


def fetch_hn(window_h):
    out = []
    cutoff = int((now_utc() - timedelta(hours=window_h)).timestamp())
    # 首页
    try:
        data = json.loads(fetch("https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=30"))
        for h in data.get("hits", []):
            out.append(hit_to_item(h, "front"))
    except Exception as e:
        print(f"  ! HN front_page: {e}", file=sys.stderr)
    # 近 24h 高热 AI 故事
    try:
        q = urllib.parse.quote("AI OR LLM OR GPT OR model")
        u = (f"https://hn.algolia.com/api/v1/search?query={q}&tags=story"
             f"&numericFilters=created_at_i>{cutoff},points>40&hitsPerPage=25")
        data = json.loads(fetch(u))
        for h in data.get("hits", []):
            out.append(hit_to_item(h, "search"))
    except Exception as e:
        print(f"  ! HN search: {e}", file=sys.stderr)
    return out


def hit_to_item(h, channel):
    url = h.get("url") or f"https://news.ycombinator.com/item?id={h.get('objectID')}"
    ts = parse_time(h.get("created_at"))
    return {
        "title": strip_html(h.get("title") or ""), "url": url,
        "snippet": "", "ts": ts.isoformat() if ts else "",
        "source": "Hacker News", "tier": 3, "lang": "en", "cat": "community",
        "platform": "HN", "heat": float(h.get("points") or 0),
        "comments": int(h.get("num_comments") or 0), "channel": channel,
    }


def fetch_hf_models(days=4):
    u = "https://huggingface.co/api/models?sort=trendingScore&limit=40"
    data = json.loads(fetch(u))
    cutoff = now_utc() - timedelta(days=days)
    out = []
    for m in data:
        created = parse_time(m.get("createdAt"))
        entry = {
            "id": m.get("id"), "likes": m.get("likes", 0),
            "trending": round(float(m.get("trendingScore") or 0)),
            "downloads": m.get("downloads", 0),
            "created": created.isoformat() if created else "",
            "new": bool(created and created >= cutoff),
            "pipeline": m.get("pipeline_tag") or "",
        }
        out.append(entry)
    return out


def fetch_hf_papers(limit=25):
    data = json.loads(fetch(f"https://huggingface.co/api/daily_papers?limit={limit}"))
    out = []
    for d in data:
        p = d.get("paper", {})
        out.append({
            "title": (p.get("title") or "").strip(),
            "url": f"https://huggingface.co/papers/{p.get('id')}",
            "arxiv": p.get("id"), "upvotes": d.get("upvotes", 0) or p.get("upvotes", 0),
            "date": (d.get("publishedAt") or p.get("publicationDate") or "")[:10],
            "ai_summary": (d.get("paper", {}).get("summary") or "")[:260],
        })
    return out


def fetch_producthunt(window_h):
    items = parse_feed(fetch("https://www.producthunt.com/feed"))
    cutoff = now_utc() - timedelta(hours=window_h)
    out = []
    for it in items[:40]:
        ts = it["ts"]
        if ts and ts < cutoff:
            continue
        out.append({
            "name": it["title"], "url": it["url"], "tagline": it["snippet"][:200],
            "ts": ts.isoformat() if ts else "",
        })
    return out


def fetch_github_trending():
    text = fetch("https://github.com/trending?since=daily")
    out = []
    try:
        from bs4 import BeautifulSoup
        soup = BeautifulSoup(text, "html.parser")
        for art in soup.select("article.Box-row"):
            a = art.select_one("h2 a")
            if not a:
                continue
            repo = re.sub(r"\s+", "", a.get_text())
            desc_el = art.select_one("p")
            star_el = art.select_one("span.d-inline-block.float-sm-right")
            star_txt = star_el.get_text(" ", strip=True) if star_el else ""
            m = re.search(r"([\d,]+)\s+stars?\s+today", star_txt)
            out.append({
                "repo": repo.strip(), "url": "https://github.com" + a.get("href", ""),
                "desc": desc_el.get_text(" ", strip=True) if desc_el else "",
                "stars_today": int(m.group(1).replace(",", "")) if m else 0,
            })
    except ImportError:
        # 正则兜底（注意 <path> 不能被当成 <p>，sponsors/login 等不是仓库）
        skip = {"sponsors", "login", "topics", "collections", "trending", "orgs",
                "users", "settings", "marketplace", "features", "about", "explore"}
        for block in re.findall(r'(?s)<article class="Box-row">(.*?)</article>', text):
            m = re.search(r'href="/([\w.-]+)/([\w.-]+)"', block)
            if not m or m.group(1) in skip:
                continue
            name = f"{m.group(1)}/{m.group(2)}"
            stars = re.search(r"([\d,]+)\s+stars?\s+today", block)
            desc = re.search(r'(?s)<p(?:\s[^>]*)?>(.*?)</p>', block)
            desc_txt = strip_html(desc.group(1)) if desc else ""
            desc_txt = re.sub(r"^(Star|Sponsor)\s+", "", desc_txt).strip()
            out.append({
                "repo": name, "url": "https://github.com/" + name,
                "desc": desc_txt,
                "stars_today": int(stars.group(1).replace(",", "")) if stars else 0,
            })
    return out[:25]


def fetch_newsnnow():
    out = []
    for sid, label in NEWSNOW:
        try:
            data = json.loads(fetch(f"https://newsnow.busiyi.world/api/s?id={sid}", timeout=12))
            for rank, it in enumerate(data.get("items", [])[:20], 1):
                title = strip_html(it.get("title") or "")
                if not title:
                    continue
                out.append({
                    "title": title, "url": it.get("url") or "",
                    "snippet": "", "ts": "",
                    "source": label, "tier": 3, "lang": "zh", "cat": "hotlist",
                    "platform": label, "heat": float(max(0, 21 - rank)), "rank": rank,
                })
        except Exception as e:
            print(f"  ! NewsNow:{sid}: {e}", file=sys.stderr)
    return out


def fetch_openrouter(days=5):
    data = json.loads(fetch("https://openrouter.ai/api/v1/models"))
    cutoff = now_utc() - timedelta(days=days)
    out = []
    for m in data.get("data", []):
        created = None
        if m.get("created"):
            created = datetime.fromtimestamp(int(m["created"]), tz=timezone.utc)
        if created and created >= cutoff:
            pricing = m.get("pricing", {}) or {}
            out.append({
                "id": m.get("id"), "name": m.get("name"),
                "created": created.isoformat(),
                "context": m.get("context_length"),
                "prompt_price": pricing.get("prompt"),
            })
    out.sort(key=lambda x: x["created"], reverse=True)
    return out[:20]


def fetch_showhn(window_h):
    """Show HN：个人开发者/小团队的新工具，是"开源工具"板块最鲜的一层。"""
    cutoff = int((now_utc() - timedelta(hours=window_h)).timestamp())
    u = (f"https://hn.algolia.com/api/v1/search?tags=show_hn"
         f"&numericFilters=created_at_i%3E{cutoff},points%3E8&hitsPerPage=60")
    data = json.loads(fetch(u))
    out = []
    for h in data.get("hits", []):
        title = strip_html(h.get("title") or "")
        if not has_ai_keyword(title):
            continue
        out.append({
            "title": title,
            "url": h.get("url") or f"https://news.ycombinator.com/item?id={h.get('objectID')}",
            "hn_url": f"https://news.ycombinator.com/item?id={h.get('objectID')}",
            "points": int(h.get("points") or 0),
            "comments": int(h.get("num_comments") or 0),
        })
    out.sort(key=lambda x: -x["points"])
    return out[:15]


def _gh_search(q, per_page=8):
    """优先用已登录的 gh CLI（5000/h），失败退回匿名 REST（60/h）。"""
    try:
        import subprocess
        r = subprocess.run(
            ["gh", "api", "-X", "GET", "search/repositories", "-f", f"q={q}",
             "-f", "sort=stars", "-f", f"per_page={per_page}"],
            capture_output=True, text=True, timeout=45)
        if r.returncode == 0:
            return json.loads(r.stdout).get("items", [])
    except Exception:
        pass
    u = ("https://api.github.com/search/repositories?q=" + urllib.parse.quote(q)
         + f"&sort=stars&order=desc&per_page={per_page}")
    return json.loads(fetch(u)).get("items", [])


def fetch_github_search(days=120):
    """近 N 天冒出来的 AI 项目。GitHub Trending 是"今天涨得快"，
    这里是"这段时间被反复讨论"，两者互补。"""
    since = (now_utc() - timedelta(days=days)).strftime("%Y-%m-%d")
    queries = [
        f"topic:llm created:>{since} stars:>500",
        f"topic:ai-agents created:>{since} stars:>300",
        f"topic:mcp created:>{since} stars:>200",
    ]
    seen, out = {}, []
    for q in queries:
        try:
            items = _gh_search(q)
        except Exception as e:
            print(f"  ! gh search {q}: {e}", file=sys.stderr)
            continue
        for it in items:
            name = it.get("full_name")
            if not name or name in seen:
                continue
            seen[name] = True
            out.append({
                "repo": name, "url": it.get("html_url"),
                "desc": (it.get("description") or "")[:160],
                "stars": it.get("stargazers_count", 0),
                "lang": it.get("language") or "",
                "created": (it.get("created_at") or "")[:10],
                "archived": bool(it.get("archived")),
            })
    out = [x for x in out if not x["archived"] and re.match(r"^[\w.-]+/[\w.-]+$", x["repo"])]
    return apply_star_delta(out)


def apply_star_delta(records, snapshot=BASE / "data" / "repo-stars.json"):
    """用上一次采集的 star 快照算增量，避免只有绝对值、看不出"突然爆发"。"""
    try:
        prev = json.loads(snapshot.read_text(encoding="utf-8"))
    except Exception:
        prev = {}
    ts_now = now_utc()
    for r in records:
        old = prev.get(r["repo"])
        r["delta"] = None
        if old and old.get("stars") is not None:
            d = r["stars"] - old["stars"]
            old_ts = parse_time(old.get("ts") or "")
            if d > 0 and old_ts and (ts_now - old_ts) < timedelta(days=10):
                r["delta"] = d
                r["delta_days"] = round((ts_now - old_ts).total_seconds() / 86400, 1)
    for r in records:
        prev[r["repo"]] = {"stars": r["stars"], "ts": ts_now.isoformat()}
    try:
        snapshot.write_text(json.dumps(prev, ensure_ascii=False), encoding="utf-8")
    except Exception as e:
        print(f"  ! snapshot write: {e}", file=sys.stderr)
    return records


# ---------------------------------------------------------------- Agent 工程师补给 / 名人雷达
# 每日不只追"发布了什么"，还要补工程知识、面试题、踩坑经验，以及出圈人物的动向。
AGENT_LEARNING_QUERIES = [
    ("basic", "zh", "AI Agent 入门 教程"),
    ("basic", "zh", "Agent 工程师 基础 MCP Skill"),
    ("basic", "en", "AI agent tutorial fundamentals"),
    ("advanced", "zh", "多 Agent 协同 架构"),
    ("advanced", "zh", "多智能体 协作 实践"),
    ("advanced", "en", "multi-agent orchestration architecture"),
    ("advanced", "en", "agentic engineering best practices"),
    ("interview", "zh", "AI Agent 面试题"),
    ("interview", "zh", "Agent 工程师 面试"),
    ("interview", "en", "AI engineer agent interview questions"),
    ("interview", "en", "LLM agent interview questions"),
    ("bot", "zh", "聊天机器人 Bot 开发 教程"),
    ("bot", "en", "build AI agent bot tutorial"),
    ("practice", "zh", "Agent 开发 经验 踩坑"),
    ("practice", "en", "AI agent production lessons"),
]

AGENT_GH_QUERIES = [
    ("basic", "agent tutorial in:name,description stars:>200"),
    ("advanced", "multi-agent in:name,description stars:>200"),
    ("advanced", "agent memory in:name,description stars:>100"),
    ("interview", "agent interview in:name,description stars:>50"),
    ("interview", "llm interview in:name,description stars:>50"),
    ("interview", "ai engineer interview in:name,description stars:>50"),
    ("bot", "chatbot framework in:name,description stars:>500"),
    ("bot", "discord bot in:name,description stars:>500"),
    ("practice", "agent examples in:name,description stars:>100"),
    ("practice", "agentic workflow in:name,description stars:>100"),
]

AGENT_HN_QUERIES = [
    "multi-agent", "agentic engineering", "agent memory", "agent orchestration",
    "agent runtime", "chatbot framework", "AI engineer interview",
]

# 姓名 -> [(Google News 查询词, 语言)]。不局限在 AI builder 名单，兼顾大佬、工程师与出圈创作者。
PEOPLE_WATCHLIST = {
    "土豆姐": [("土豆姐 AI", "zh"), ("土豆姐 提示词", "zh")],
    "Tibo（Thibault Sottiaux）": [("Tibo OpenAI", "en"), ("Thibault Sottiaux", "en")],
    "xQc": [("xQc AI", "en"), ("xQc 编程", "zh")],
    "Sam Altman": [("Sam Altman AI", "en")],
    "Andrej Karpathy": [("Andrej Karpathy", "en")],
    "Dario Amodei": [("Dario Amodei", "en")],
    "Demis Hassabis": [("Demis Hassabis", "en")],
    "Yann LeCun": [("Yann LeCun AI", "en")],
    "李飞飞": [("Fei-Fei Li AI", "en"), ("李飞飞 AI", "zh")],
    "Jensen Huang": [("Jensen Huang AI", "en"), ("黄仁勋 AI", "zh")],
    "Boris Cherny": [("Boris Cherny", "en")],
    "Peter Steinberger": [("Peter Steinberger AI", "en")],
    "Simon Willison": [("Simon Willison AI", "en")],
}


def _gnews_fetch(query, lang="zh", days=14, limit=8):
    """Google News RSS 查询并归一化，复用给 Agent 知识与人物雷达。"""
    if lang == "zh":
        params = "&hl=zh-CN&gl=CN&ceid=CN:zh-Hans"
    else:
        params = "&hl=en-US&gl=US&ceid=US:en"
    full_query = f"{query} when:{days}d"
    url = "https://news.google.com/rss/search?q=" + urllib.parse.quote(full_query) + params
    cutoff = now_utc() - timedelta(days=days + 1)
    out = []
    for it in parse_feed(fetch(url, timeout=15)):
        ts = it.get("ts")
        if isinstance(ts, str):
            ts = parse_time(ts)
        if ts and ts < cutoff:
            continue
        title, plat = it["title"], "Google News"
        parts = re.split(r"\s+-\s+", title)
        if len(parts) >= 2 and 2 <= len(parts[-1]) <= 30:
            title, plat = " - ".join(parts[:-1]), parts[-1]
        out.append({
            "title": title[:180], "url": it["url"], "source": plat,
            "snippet": (it.get("snippet") or "")[:320],
            "ts": ts.isoformat() if ts else "",
        })
        if len(out) >= limit:
            break
    return out


def fetch_agent_learning():
    """多 Agent 协同 / Bot / Agent 工程师基础知识、进阶、面试题与实战经验。

    三路互补：Google News（中文教程/面试与英文最佳实践）、GitHub（可运行的
    教程、面试仓库、框架与示例）、HN（一线工程讨论）。返回带 kind 的候选池，
    写作时按当天可用性筛选，不要求每个子类每天都有新内容。
    """
    out = []
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = {ex.submit(_gnews_fetch, q, lang, 21, 6): (kind, q, lang)
                for kind, lang, q in AGENT_LEARNING_QUERIES}
        for fut, (kind, q, lang) in futs.items():
            try:
                for it in fut.result(timeout=40):
                    text = (it.get("title", "") + " " + it.get("snippet", "")).lower()
                    if not any(w in text for w in (
                            "agent", "智能体", "multiagent", "multi-agent", "chatbot",
                            "chat bot", "聊天机器人", "机器人", " bot ", "bot开", "bot 开",
                            "llm", "大模型", "mcp", "面试", "claude", "codex")):
                        continue
                    out.append({**it, "kind": kind, "source_type": "news", "query": q})
            except Exception as e:
                print(f"  ! agent learning news {q}: {e}", file=sys.stderr)

    since = (now_utc() - timedelta(days=365)).strftime("%Y-%m-%d")
    for kind, q in AGENT_GH_QUERIES:
        try:
            items = _gh_search(f"{q} pushed:>{since}", per_page=4)
        except Exception as e:
            print(f"  ! agent learning gh {q}: {e}", file=sys.stderr)
            continue
        for it in items:
            out.append({
                "kind": kind, "source_type": "github",
                "title": it.get("full_name") or "", "url": it.get("html_url") or "",
                "source": "GitHub", "desc": (it.get("description") or "")[:260],
                "stars": it.get("stargazers_count", 0),
                "lang": it.get("language") or "",
                "ts": it.get("pushed_at") or "", "query": q,
            })

    cutoff = int((now_utc() - timedelta(days=21)).timestamp())
    for q in AGENT_HN_QUERIES:
        try:
            u = ("https://hn.algolia.com/api/v1/search?"
                 f"query={urllib.parse.quote(q)}&tags=story"
                 f"&numericFilters=created_at_i%3E{cutoff},points%3E3&hitsPerPage=5")
            data = json.loads(fetch(u, timeout=20))
        except Exception as e:
            print(f"  ! agent learning HN {q}: {e}", file=sys.stderr)
            continue
        for h in data.get("hits", []):
            if not h.get("title"):
                continue
            out.append({
                "kind": "practice", "source_type": "hn",
                "title": strip_html(h["title"])[:180],
                "url": h.get("url") or f"https://news.ycombinator.com/item?id={h.get('objectID')}",
                "source": "Hacker News", "points": int(h.get("points") or 0),
                "comments": int(h.get("num_comments") or 0),
                "ts": h.get("created_at") or "", "query": q,
            })

    seen, uniq = set(), []
    for it in out:
        key = re.sub(r"\W+", "", (it.get("title") or "").lower())[:100]
        if not key or not it.get("url") or key in seen:
            continue
        seen.add(key)
        uniq.append(it)
    buckets = {"basic": [], "advanced": [], "interview": [], "bot": [], "practice": []}
    for it in uniq:
        buckets.setdefault(it["kind"], []).append(it)
    for k, rows in buckets.items():
        # 每个子类混排三种来源，避免 GitHub 星数把中文教程和 HN 踩坑全挤掉。
        groups = {}
        for r in rows:
            groups.setdefault(r.get("source_type") or "news", []).append(r)
        for r in groups.get("news", []):
            r["_sort"] = (parse_time(r.get("ts")) or datetime(1970, 1, 1, tzinfo=timezone.utc)).timestamp()
        for st, g in groups.items():
            if st == "news":
                g.sort(key=lambda x: -(x.get("_sort") or 0))
            else:
                g.sort(key=lambda x: (-(x.get("stars") or x.get("points") or 0),
                                      -(parse_time(x.get("ts")) or datetime(1970, 1, 1, tzinfo=timezone.utc)).timestamp()))
        picked, order = [], ("news", "github", "hn")
        while len(picked) < 12 and any(groups.get(st) for st in order):
            for st in order:
                if groups.get(st) and len(picked) < 12:
                    picked.append(groups[st].pop(0))
        for r in picked:
            r.pop("_sort", None)
        buckets[k] = picked
    return buckets


def fetch_people_radar():
    """追踪 AI 名人、工程师与出圈创作者的言论/动作/技巧/趣事。

    不直接抓 X 全站（没有登录态会限流），用 Google News 的近期检索补
    follow-builders 名单之外的 土豆姐、xQc 等人物；X 原帖仍由
    fetch_builders_x 提供，二者在 digest 中分开保留、都由来源链接兜底。
    """
    jobs = [(person, q, lang) for person, qs in PEOPLE_WATCHLIST.items() for q, lang in qs]
    out, seen = [], set()
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = {ex.submit(_gnews_fetch, q, lang, 7, 8): (person, q) for person, q, lang in jobs}
        for fut, (person, q) in futs.items():
            try:
                rows = fut.result(timeout=40)
            except Exception as e:
                print(f"  ! people radar {person}: {e}", file=sys.stderr)
                continue
            for it in rows:
                key = re.sub(r"\W+", "", (it.get("title") or "").lower())[:100]
                if not key or key in seen:
                    continue
                seen.add(key)
                out.append({**it, "person": person, "query": q, "kind": "person"})
    out.sort(key=lambda x: parse_time(x.get("ts") or "") or datetime(1970, 1, 1, tzinfo=timezone.utc),
             reverse=True)
    return out[:60]


def fetch_aa_models():
    """Artificial Analysis 的模型库（智能指数/价格/上下文/速度/是否开源权重）。
    数据内嵌在页面的 Next.js flight payload 里，按记录切块抽取。"""
    text = fetch("https://artificialanalysis.ai/leaderboards/models", timeout=35)
    text = text.replace('\\"', '"')
    out, seen = [], set()
    for chunk in text.split('{"id":"')[1:]:
        def grab(pat):
            m = re.search(pat, chunk)
            return m.group(1) if m else None

        def num(pat):
            v = grab(pat)
            if not v or v == "null":
                return None
            try:
                return float(v)
            except ValueError:
                return None

        name = grab(r'"shortName":"([^"]+)"') or grab(r'"name":"([^"]+)"')
        if not name or name in seen:
            continue
        idx = num(r'"intelligenceIndex":(null|[\d.]+)')
        if idx is None:
            continue
        seen.add(name)
        slug = grab(r'"release":\{"slug":"([^"]+)"')
        out.append({
            "name": name,
            "creator": grab(r'"modelCreatorName":"([^"]+)"') or "",
            "intelligence": idx,
            "open": grab(r'"isOpenWeights":(true|false)') == "true",
            "reasoning": grab(r'"isReasoning":(true|false)') == "true",
            "context": num(r'"contextWindowTokens":(\d+)'),
            "price_in": num(r'"price1mInputTokens":(null|[\d.]+)'),
            "price_out": num(r'"price1mOutputTokens":(null|[\d.]+)'),
            "speed": num(r'"outputSpeed":(null|[\d.]+)'),
            "scores": aa_scores(chunk),
            "url": (f"https://artificialanalysis.ai/models/{slug}" if slug
                    else "https://artificialanalysis.ai/leaderboards/models"),
        })
    return out


def base_model_name(name):
    """把 'Claude Fable 5.2 (max)' / '... (Non-reasoning)' 归并到同一基础模型。"""
    n = re.sub(r"\s*\((?:max|xhigh|high|medium|low|non-reasoning|reasoning|"
               r"thinking|thinking budget[^)]*)\)$", "", name, flags=re.I)
    return n.strip()


AA_PATTERNS = [
    ("HLE", [r"humanitys-last-exam", r"hle-diamond", r"hle"]),
    ("TerminalBench", [r"terminalbench-4-1", r"terminalbench-2-1", r"terminalbench-hard", r"terminal-bench"]),
    ("GPQA", [r"gpqa-diamond", r"gpqa"]),
    ("AIME", [r"aime-2025", r"aime"]),
    ("LiveCode", [r"livecodebench"]),
    ("FrontierCode", [r"frontiercode-2-0", r"frontiercode"]),
    ("Tau2", [r"tau2-bench", r"tau2"]),
    ("Omniscience", [r"omniscience-accuracy"]),
]


def aa_scores(chunk):
    """从 AA 记录的 scores 对象里挑几个有区分度的 benchmark（键名各代不一致，用别名匹配）。"""
    m = re.search(r'"scores":\{(.*?)\}', chunk)
    if not m:
        return {}
    body = m.group(1)
    out = {}
    for label, pats in AA_PATTERNS:
        for pat in pats:
            v = re.search(r'"' + pat + r'":([\d.]+)', body)
            if not v:
                continue
            try:
                x = float(v.group(1))
            except ValueError:
                continue
            out[label] = round(x * 100, 1) if x <= 1 else round(x, 1)
            break
    return out


# ---------------------------------------------------------------- agent 工程栈
AGENT_BUCKETS = {
    "harness": ["harness", "scaffold", "agent runtime"],
    "mcp": ["mcp", "model context protocol"],
    "skill": ["skill", "claude skill", "agent skill"],
    "subagent": ["subagent", "sub-agent", "multi-agent", "多智能体", "多 agent"],
    "memory": ["memory", "context engineering", "memory layer"],
    "hook": ["hook", "guardrail"],
    "workflow": ["workflow", "pipeline", "orchestration"],
    "plugin": ["plugin", "extension", "marketplace"],
    "bot": ["chatbot", "chat bot", "bot framework", "discord bot", "slack bot", "聊天机器人"],
    "multi_agent": ["multi-agent system", "agent swarm", "a2a", "agent-to-agent"],
}


def bucket_of(text):
    low = (text or "").lower()
    for b, words in AGENT_BUCKETS.items():
        for w in words:
            if w.isascii():
                if re.search(rf"(?<![a-z]){re.escape(w)}(?![a-z])", low):
                    return b
            elif w in low:
                return b
    return None


def fetch_hn_topics(window_h):
    """按 agent 工程栈的关键词检索 HN，补"话题"而不是"热榜"。"""
    cutoff = int((now_utc() - timedelta(hours=max(window_h, 48))).timestamp())
    out = []
    for q in ["agent harness", "MCP server", "subagent", "agent memory",
              "claude skill", "agent workflow", "LLM hook", "multi-agent",
              "chatbot framework", "agent orchestration"]:
        try:
            u = (f"https://hn.algolia.com/api/v1/search?query={urllib.parse.quote(q)}"
                 f"&tags=story&numericFilters=created_at_i%3E{cutoff},points%3E10&hitsPerPage=6")
            data = json.loads(fetch(u, timeout=20))
        except Exception as e:
            print(f"  ! HN topic {q}: {e}", file=sys.stderr)
            continue
        for h in data.get("hits", []):
            title = strip_html(h.get("title") or "")
            if not title:
                continue
            b = bucket_of(title) or bucket_of(q)
            if not b:
                continue
            out.append({
                "bucket": b,
                "title": title,
                "url": h.get("url") or f"https://news.ycombinator.com/item?id={h.get('objectID')}",
                "points": int(h.get("points") or 0),
                "comments": int(h.get("num_comments") or 0),
                "source": "HN",
            })
    seen, uniq = set(), []
    for it in sorted(out, key=lambda x: -x["points"]):
        if it["title"] in seen:
            continue
        seen.add(it["title"])
        uniq.append(it)
    return uniq[:40]


def fetch_github_topics():
    """按主题搜仓库：mcp / agents / claude-code / memory / workflow。"""
    queries = {
        "mcp": "topic:mcp stars:>500 pushed:>2026-11-01",
        "agent": "topic:ai-agents stars:>800 pushed:>2026-11-01",
        "harness": "topic:claude-code stars:>300 pushed:>2026-11-01",
        "memory": "topic:agent-memory stars:>200",
        "workflow": "topic:ai-workflow stars:>500 pushed:>2026-11-01",
        "subagent": "topic:subagents stars:>100",
        "plugin": "topic:claude-plugins stars:>100",
        "hook": "topic:claude-hooks stars:>30",
        "multi_agent": "topic:multi-agent stars:>100 pushed:>2026-11-01",
        "bot": "topic:chatbot stars:>300 pushed:>2026-11-01",
    }
    out, seen = [], set()
    for bucket, q in queries.items():
        try:
            items = _gh_search(q, per_page=6)
        except Exception as e:
            print(f"  ! gh topic {bucket}: {e}", file=sys.stderr)
            continue
        for it in items:
            name = it.get("full_name")
            if not name or name in seen:
                continue
            seen.add(name)
            out.append({
                "bucket": bucket,
                "repo": name,
                "title": name,
                "url": it.get("html_url"),
                "desc": (it.get("description") or "")[:120],
                "stars": it.get("stargazers_count", 0),
                "lang": it.get("language") or "",
            })
    out.sort(key=lambda x: -x["stars"])
    return out[:60]


def build_leaderboard(models, top_n=12):
    # 同一模型的 max/high/xhigh 变体会霸榜，先按基础名取最强变体
    best = {}
    for m in models:
        if m.get("intelligence") is None:
            continue
        key = base_model_name(m["name"]).lower()
        if key not in best or m["intelligence"] > best[key]["intelligence"]:
            best[key] = dict(m, base=base_model_name(m["name"]))
    scored = sorted(best.values(), key=lambda m: -m["intelligence"])
    value = [m for m in scored if m.get("price_in") and m["price_in"] > 0]
    value.sort(key=lambda m: -(m["intelligence"] / m["price_in"]))
    return {
        "top": scored[:top_n],
        "open_weights": [m for m in scored if m["open"]][:8],
        "best_value": value[:8],
        "total_models": len(models),
    }


FB_BASE = "https://raw.githubusercontent.com/zarazhangrui/follow-builders/main"


def fetch_builders_x():
    """X/Twitter 唯一可靠的零配置路径：follow-builders 官方 API 抓取后发布的中央 feed。"""
    data = json.loads(fetch(f"{FB_BASE}/feed-x.json", timeout=25))
    gen = parse_time(data.get("generatedAt") or "")
    if gen and (now_utc() - gen) > timedelta(hours=48):
        print(f"  ! follow-builders X feed 已滞后 {(now_utc()-gen).total_seconds()/3600:.0f}h",
              file=sys.stderr)
    out = []
    for person in data.get("x", []) or []:
        for t in person.get("tweets", []) or []:
            text = re.sub(r"https?://t\.co/\S+", " ", t.get("text") or "")
            text = re.sub(r"\s+", " ", text).strip()
            if len(text) < 12:          # 纯链接/无内容转发不占版面
                continue
            out.append({
                "author": person.get("name") or "",
                "handle": person.get("handle") or "",
                "text": text[:600],
                "url": t.get("url") or "",
                "ts": t.get("createdAt") or "",
                "likes": int(t.get("likes") or 0),
                "retweets": int(t.get("retweets") or 0),
                "replies": int(t.get("replies") or 0),
            })
    out.sort(key=lambda x: -(x["likes"] + 2 * x["retweets"]))
    return out[:40]


def fetch_builders_podcasts():
    data = json.loads(fetch(f"{FB_BASE}/feed-podcasts.json", timeout=25))
    out = []
    for p in data.get("podcasts", []) or []:
        out.append({
            "show": p.get("name") or "",
            "title": (p.get("title") or "").strip(),
            "url": p.get("url") or "",
            "ts": p.get("publishedAt") or "",
        })
    return out[:12]


def fetch_douyin():
    """抖音热榜直连（无需签名）。没有文章链接，用搜索页兜底。"""
    data = json.loads(fetch("https://www.iesdouyin.com/web/api/v2/hotsearch/billboard/word/",
                            timeout=15))
    out = []
    for rank, w in enumerate((data.get("word_list") or [])[:30], 1):
        word = (w.get("word") or "").strip()
        if not word:
            continue
        out.append({
            "title": word, "rank": rank, "heat": float(w.get("hot_value") or 0),
            "url": "https://www.douyin.com/search/" + urllib.parse.quote(word),
        })
    return out


def _reddit_card(sub, p):
    return {
        "sub": sub,
        "title": (p.get("title") or "").strip(),
        "url": "https://www.reddit.com" + (p.get("permalink") or ""),
        "external": p.get("url") or "",
        "score": int(p.get("score") or 0),
        "comments": int(p.get("num_comments") or 0),
        "ts": datetime.fromtimestamp(p.get("created_utc") or 0,
                                     tz=timezone.utc).isoformat(),
        "selftext": strip_html(p.get("selftext") or "")[:400],
    }


def _reddit_via_archive(subs, window_h):
    """免鉴权路径：Arctic Shift（Pushshift 继任者）的公开存档 API。
    数据延迟通常在分钟级，足够日报用；不需要注册任何 app。"""
    cutoff = int((now_utc() - timedelta(hours=window_h)).timestamp())
    out = []
    for sub in subs[:6]:
        try:
            u = (f"https://arctic-shift.photon-reddit.com/api/posts/search"
                 f"?subreddit={sub}&limit=100&sort=desc&after={cutoff}")
            data = json.loads(fetch(u, timeout=35))
        except Exception as e:
            print(f"  ! reddit-archive r/{sub}: {e}", file=sys.stderr)
            continue
        out.extend(_reddit_card(sub, p) for p in data.get("data", []) or [])
    out.sort(key=lambda x: -x["score"])
    return out[:30]


def _reddit_via_oauth(cfg, window_h):
    import base64
    ua = cfg.get("user_agent") or "macos:ainews-daily:v1.0 (by /u/ainews_daily)"
    auth = base64.b64encode(f"{cfg['client_id']}:{cfg['client_secret']}".encode()).decode()
    req = urllib.request.Request(
        "https://www.reddit.com/api/v1/access_token",
        data=b"grant_type=client_credentials",
        headers={"Authorization": f"Basic {auth}", "User-Agent": ua,
                 "Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req, timeout=20) as r:
        token = json.loads(r.read().decode())["access_token"]
    subs = cfg.get("subreddits") or ["LocalLLaMA", "singularity", "OpenAI", "MachineLearning"]
    out = []
    for sub in subs[:6]:
        try:
            req2 = urllib.request.Request(
                f"https://oauth.reddit.com/r/{sub}/top?t=day&limit=25",
                headers={"Authorization": f"Bearer {token}", "User-Agent": ua})
            with urllib.request.urlopen(req2, timeout=20) as r:
                listing = json.loads(r.read().decode())
        except Exception as e:
            print(f"  ! reddit r/{sub}: {e}", file=sys.stderr)
            continue
        out.extend(_reddit_card(sub, ch.get("data", {}))
                   for ch in listing.get("data", {}).get("children", []))
    out.sort(key=lambda x: -x["score"])
    return out[:30]


MEDIA_TAGS = {
    "video": ["text-to-video", "image-to-video"],
    "image": ["text-to-image", "image-to-image"],
    "audio": ["text-to-speech", "text-to-audio"],
}


def fetch_media_models(limit=8):
    """按 HuggingFace pipeline_tag 取图像/视频/音频生成模型，按热度排。"""
    out = {}
    for bucket, tags in MEDIA_TAGS.items():
        rows, seen = [], set()
        for tag in tags:
            try:
                u = (f"https://huggingface.co/api/models?pipeline_tag={tag}"
                     f"&sort=trendingScore&limit={limit}")
                for m in json.loads(fetch(u, timeout=25)):
                    mid = m.get("id")
                    if not mid or mid in seen:
                        continue
                    seen.add(mid)
                    rows.append({
                        "id": mid, "tag": tag,
                        "likes": int(m.get("likes") or 0),
                        "downloads": int(m.get("downloads") or 0),
                        "trending": round(float(m.get("trendingScore") or 0)),
                        "url": f"https://huggingface.co/{mid}",
                    })
            except Exception as e:
                print(f"  ! hf media {tag}: {e}", file=sys.stderr)
        rows.sort(key=lambda x: -(x["likes"] + x["trending"]))
        out[bucket] = rows[:8]
    return out


def fetch_reddit(window_h=36):
    """优先官方 OAuth（需要 credentials.json）；没有凭据就退回免鉴权存档 API。"""
    cfg = {}
    try:
        cfg = json.loads((BASE / "credentials.json").read_text(encoding="utf-8")).get("reddit", {})
    except Exception:
        pass
    if cfg.get("client_id") and cfg.get("client_secret"):
        try:
            return _reddit_via_oauth(cfg, window_h)
        except Exception as e:
            print(f"  ! reddit oauth 失败，改用存档 API: {e}", file=sys.stderr)
    subs = (cfg.get("subreddits")
            or ["LocalLLaMA", "singularity", "OpenAI", "MachineLearning"])
    return _reddit_via_archive(subs, window_h)


def fetch_xhs(window_h=36):
    """读取 scripts/xhs.py 抓好的小红书笔记（需要先扫码登录一次）。
    没登录/没跑过时静默返回空，不影响其它源。"""
    p = BASE / "data" / "xhs-latest.json"
    try:
        d = json.loads(p.read_text(encoding="utf-8"))
    except Exception:
        return []
    gen = parse_time(d.get("generated_at") or "")
    if gen and (now_utc() - gen) > timedelta(hours=window_h):
        print("  ! 小红书数据已过期（超过窗口），跳过", file=sys.stderr)
        return []
    items = []
    for it in d.get("items", []) or []:
        if not it.get("title"):
            continue
        likes = int(it.get("likes") or 0)
        collects = int(it.get("collects") or 0)
        items.append({
            "keyword": it.get("keyword", ""),
            "title": it["title"][:80],
            "author": it.get("author", ""),
            "likes": likes,
            "collects": collects,
            "comments": int(it.get("comments") or 0),
            "collect_ratio": it.get("collect_ratio") if it.get("collect_ratio") is not None
            else (round(collects / likes, 2) if likes else None),
            "url": it.get("url", ""),
        })
    # 按收藏数排：收藏比点赞更能说明"存下来会用"
    items.sort(key=lambda x: -(x["collects"] or 0))
    return items[:40]


def fetch_linuxdo(window_h=36):
    """读取 scripts/linuxdo.py 抓好的 linux.do 每日热门话题（真实 Chrome 过 Cloudflare）。
    没跑过/被拦截时静默返回空，不影响其它源。"""
    p = BASE / "data" / "linuxdo-latest.json"
    try:
        d = json.loads(p.read_text(encoding="utf-8"))
    except Exception:
        return []
    gen = parse_time(d.get("generated_at") or "")
    if gen and (now_utc() - gen) > timedelta(hours=window_h + 6):
        print("  ! linux.do 数据已过期（超过窗口），跳过", file=sys.stderr)
    cutoff = now_utc() - timedelta(hours=window_h)
    items = []
    for it in d.get("items", []) or []:
        title = (it.get("title") or "").strip()
        if not title:
            continue
        tags = [str(t) for t in (it.get("tags") or []) if t]
        tag_text = " ".join(tags)
        title_ai = has_ai_keyword(title)
        tags_ai = has_ai_keyword(tag_text)
        if not (title_ai or tags_ai):
            continue
        ts = parse_time(it.get("last_posted_at") or it.get("created_at") or "")
        if ts and ts < cutoff:
            continue
        likes = int(it.get("likes") or 0)
        replies = int(it.get("replies") or 0)
        views = int(it.get("views") or 0)
        snippet = ((("标签：" + "、".join(tags[:4]) + "；") if tags else "")
                   + f"{likes} 赞 / {replies} 回复 / {views} 浏览")
        items.append({
            "title": title,
            "url": it.get("url") or f"https://linux.do/t/{it.get('id')}",
            "snippet": snippet,
            "ts": ts.isoformat() if ts else "",
            "source": "linux.do", "tier": 3, "lang": "zh", "cat": "community",
            "platform": "linux.do", "heat": float(likes + replies * 2 + min(views, 20000) / 50),
            "likes": likes, "replies": replies, "views": views, "tags": tags,
            "ai_tags": bool(tags_ai),
        })
    items.sort(key=lambda x: -x["heat"])
    return items[:30]


def fetch_radar_brief():
    """交叉校验：ai-news-radar 已发布的当日精选（第三方，可失败）。"""
    data = json.loads(fetch("https://news.learnprompt.pro/data/daily-brief.json", timeout=20))
    return [{
        "title": (it.get("title") or "").strip(),
        "url": it.get("url") or "",
        "source": it.get("source") or "",
        "category": it.get("category") or "",
        "reason": it.get("reason") or "",
    } for it in data.get("items", [])]


# ---------------------------------------------------------------- 聚类与打分
def norm_key(t):
    t = t.lower()
    t = re.sub(r"[\s\-\|–—:,，。、！!？?\"'“”‘’()（）\[\]【】]+", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def title_tokens(t):
    t = norm_key(t)
    latin = {w for w in re.findall(r"[a-z0-9]{3,}", t)
             if w not in {"the", "and", "for", "with", "from", "that", "this",
                          "new", "how", "why", "what", "its", "you", "your", "are",
                          "was", "will", "can", "now", "just", "into", "about", "after"}}
    cjk = re.sub(r"[^\u4e00-\u9fff]", "", t)
    bigrams = {cjk[i:i + 2] for i in range(len(cjk) - 1)} if len(cjk) > 1 else set()
    return latin | bigrams


def similar(a, b):
    if not a or not b:
        return False
    inter = len(a & b)
    if inter < 2:
        return False
    small = min(len(a), len(b))
    return inter / small >= 0.62 or inter / len(a | b) >= 0.42


def url_key(u):
    if not u:
        return ""
    u = re.sub(r"^https?://(www\.)?", "", u.lower()).split("#")[0]
    if "?" in u:
        base, q = u.split("?", 1)
        keep = [p for p in q.split("&") if p and not re.match(
            r"(utm_|fbclid|gclid|ref=|ref_|spm|from=|source=|share|_hs)", p)]
        u = base + ("?" + "&".join(keep) if keep else "")
    return u.rstrip("/")


GENERIC_WORDS = {"model", "models", "ai", "series", "version", "v", "gpt", "the", "of",
                 "and", "for", "top", "no", "case", "part", "chapter", "season",
                 "episode", "vol", "week", "day", "year", "pro", "max", "mini", "plus"}


def entity_keys(t):
    """抽取「模型/产品名 + 版本号」候选实体（Nano Banana 3、GPT-5、Claude 4.5…）。
    同一事件被不同媒体用不同标题报道时，靠共享实体合并成一个 story。
    """
    low = t.lower()
    toks = re.findall(r"[a-z0-9][a-z0-9.\-]*", low)
    keys = set()
    for i, w in enumerate(toks):
        if not w[0].isdigit():
            continue
        for k in (1, 2, 3):
            if i - k < 0:
                break
            words = toks[i - k:i + 1]
            if any(not x[0].isalpha() for x in words[:-1]):
                continue
            key = " ".join(words)
            specific = [x for x in words[:-1] if x not in GENERIC_WORDS]
            # 至少两个实义词，避免 "gemini 4"/"model 3" 这种"家族+代号"把不同产品并到一起
            if len(specific) >= 2 and len(key) >= 6:
                keys.add(key)
    return keys



def cluster(items):
    n = len(items)
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    urls = {}
    ents = {}
    toks = []
    for i, it in enumerate(items):
        uk = url_key(it["url"])
        if uk:
            if uk in urls:
                union(urls[uk], i)
            else:
                urls[uk] = i
        eks = entity_keys(it["title"])
        for ek in eks:
            if ek in ents:
                union(ents[ek], i)
            else:
                ents[ek] = i
        toks.append(title_tokens(it["title"]))

    for i in range(n):
        for j in range(i + 1, n):
            if similar(toks[i], toks[j]):
                union(i, j)

    groups = {}
    for i in range(n):
        groups.setdefault(find(i), []).append(items[i])
    return list(groups.values())


def has_ai_keyword(text):
    low = text.lower()
    for k in AI_KEYWORDS:
        # 英文关键词按词边界，避免 "ai" 命中 "said"
        if k.isascii():
            if re.search(rf"(?<![a-z]){re.escape(k)}(?![a-z])", low):
                return True
        elif k in low:
            return True
    return False


def score_cluster(members, radar_titles):
    tiers = [m["tier"] for m in members]
    platforms = {m["platform"] for m in members}
    langs = {m["lang"] for m in members}
    best = max(tiers)
    base = 0.0
    if 1 in tiers:
        base += 6
    elif 2 in tiers:
        base += 4
    else:
        base += 1
    base += 1.5 * (len(members) - 1)

    heat = 0.0
    for m in members:
        h = float(m.get("heat") or 0)
        p = m["platform"]
        if p == "HN":
            heat = max(heat, min(6.0, h / 60))
        elif p == "Hugging Face":
            heat = max(heat, min(5.0, h / 800))
        else:
            heat = max(heat, min(3.0, h / 7))

    bonus = 0.0
    if len(platforms) > 1:
        bonus += 2.0 * (len(platforms) - 1)
    if {"zh", "en"} <= langs:
        bonus += 3.0

    titles = " ".join(m["title"] for m in members)
    low = titles.lower()
    if any(w in low for w in LAUNCH_WORDS):
        bonus += 1.5
    if any(similar(title_tokens(titles), title_tokens(t)) for t in radar_titles):
        bonus += 4.0

    # 时效衰减
    ts_list = [parse_time(m["ts"]) for m in members if m.get("ts")]
    decay = 1.0
    if ts_list:
        newest = max(ts_list)
        age_h = (now_utc() - newest).total_seconds() / 3600
        decay = 1.0 if age_h <= 24 else 0.85

    return round((base + heat + bonus) * decay, 2), sorted(platforms), best


def keyword_hit(text, words):
    low = (text or "").lower()
    for w in words:
        if w.isascii():
            if re.search(rf"(?<![a-z]){re.escape(w)}(?![a-z])", low):
                return True
        elif w in low:
            return True
    return False


def classify(cluster):
    """给聚类打上"趣闻/骚操作"标签，供文章分栏。只看标题，
    避免正文里一句"工作流"就把硬新闻归到骚操作。"""
    title = cluster["title"]
    tags = []
    if keyword_hit(title, POLICY_WORDS):
        return tags
    if keyword_hit(title, FUN_WORDS):
        tags.append("fun")
    if keyword_hit(title, HACK_WORDS):
        tags.append("hack")
    return tags


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--window", type=int, default=int(os.environ.get("AI_DAILY_WINDOW_HOURS", "36")))
    ap.add_argument("--out", default=str(BASE / "data" / "digest.json"))
    args = ap.parse_args()
    window_h = args.window

    stats = {"ok": [], "fail": []}
    items = []

    # --- 并发拉 RSS
    def run_feed(spec):
        try:
            got = fetch_feed(spec, window_h, limit=45)
            return spec[0], got, None
        except Exception as e:
            return spec[0], [], str(e)[:120]

    with ThreadPoolExecutor(max_workers=8) as ex:
        for name, got, err in ex.map(run_feed, FEEDS):
            if err:
                stats["fail"].append(f"{name}: {err}")
            else:
                stats["ok"].append(f"{name}({len(got)})")
                items.extend(got)

    # --- 其它源
    tasks = {}

    def bg(key, fn):
        tasks[key] = ex.submit(fn)

    with ThreadPoolExecutor(max_workers=6) as ex:
        futures = {
            "hn": ex.submit(fetch_hn, window_h),
            "hf_models": ex.submit(fetch_hf_models),
            "hf_papers": ex.submit(fetch_hf_papers),
            "ph": ex.submit(fetch_producthunt, window_h),
            "gh": ex.submit(fetch_github_trending),
            "newsnow": ex.submit(fetch_newsnnow),
            "openrouter": ex.submit(fetch_openrouter),
            "radar": ex.submit(fetch_radar_brief),
            "showhn": ex.submit(fetch_showhn, window_h),
            "gh_search": ex.submit(fetch_github_search),
            "aa": ex.submit(fetch_aa_models),
            "builders_x": ex.submit(fetch_builders_x),
            "podcasts": ex.submit(fetch_builders_podcasts),
            "douyin": ex.submit(fetch_douyin),
            "reddit": ex.submit(fetch_reddit, window_h),
            "linuxdo": ex.submit(fetch_linuxdo, window_h),
            "hn_topics": ex.submit(fetch_hn_topics, window_h),
            "gh_topics": ex.submit(fetch_github_topics),
            "media_models": ex.submit(fetch_media_models),
            "agent_learning": ex.submit(fetch_agent_learning),
            "people_radar": ex.submit(fetch_people_radar),
        }
        results = {}
        for key, fut in futures.items():
            try:
                results[key] = fut.result(timeout=45)
                stats["ok"].append(f"{key}({len(results[key])})")
            except Exception as e:
                results[key] = []
                stats["fail"].append(f"{key}: {str(e)[:120]}")

    hn_items = results["hn"]
    hot_items = [m for m in results["newsnow"] if has_ai_keyword(m["title"])]
    for d in results["douyin"]:
        if has_ai_keyword(d["title"]):
            hot_items.append({
                "title": d["title"], "url": d["url"], "snippet": "", "ts": "",
                "source": "抖音热榜", "tier": 3, "lang": "zh", "cat": "hotlist",
                "platform": "抖音热榜", "heat": float(max(0, 31 - d["rank"])), "rank": d["rank"],
            })
    items.extend(hn_items)
    items.extend(hot_items)

    # --- 分类信号
    hf_models = results["hf_models"]
    new_models = [m for m in hf_models if m["new"]][:15]
    or_models = results["openrouter"]
    papers = results["hf_papers"]
    tools = results["ph"]
    gh = results["gh"]
    radar = results["radar"]
    radar_titles = [r["title"] for r in radar if r["title"]]
    showhn = results["showhn"]
    gh_search = results["gh_search"]
    aa_models = results["aa"]
    builders_x = results["builders_x"]
    podcasts = results["podcasts"]
    reddit = results["reddit"]
    linuxdo = results["linuxdo"]
    items.extend(linuxdo)
    xhs = fetch_xhs(window_h)
    hn_topics = results["hn_topics"]
    gh_topics = results["gh_topics"]
    media_models = results["media_models"]
    agent_learning = results["agent_learning"]
    people_radar = results["people_radar"]
    leaderboard = build_leaderboard(aa_models) if aa_models else {}
    gh_ai = [g for g in gh
             if has_ai_keyword((g.get("desc") or "") + " " + (g.get("repo") or ""))]
    gh_ai.sort(key=lambda g: -g.get("stars_today", 0))

    # --- 过滤与聚类
    kept = []
    for it in items:
        if it["source"] in REQUIRE_KEYWORD and not has_ai_keyword(it["title"]):
            continue
        if it["cat"] in AI_CATEGORIES or has_ai_keyword(it["title"]) or it.get("ai_tags"):
            kept.append(it)

    groups = cluster(kept)
    clusters = []
    for members in groups:
        score, platforms, best_tier = score_cluster(members, radar_titles)
        members.sort(key=lambda m: (m["tier"], -float(m.get("heat") or 0)))
        head = members[0]
        clusters.append({
            "title": head["title"],
            "url": head["url"],
            "score": score,
            "tier": best_tier,
            "platforms": platforms,
            "sources": [{"name": m["source"], "tier": m["tier"], "title": m["title"],
                         "url": m["url"], "ts": m.get("ts", ""),
                         "heat": m.get("heat", 0)} for m in members[:6]],
            "snippet": next((m["snippet"] for m in members if m.get("snippet")), ""),
            "lang": "zh" if any(m["lang"] == "zh" for m in members) else "en",
        })

    clusters.sort(key=lambda c: -c["score"])
    for c in clusters:
        c["tags"] = classify(c)
    fun = [c for c in clusters if "fun" in c["tags"]][:10]
    hacks = [c for c in clusters if "hack" in c["tags"]][:10]

    def as_card(it):
        return {"title": it["title"], "url": it["url"], "score": 0, "tier": it["tier"],
                "platforms": [it["platform"]], "tags": [], "snippet": it.get("snippet", "")[:240],
                "sources": [{"name": it["source"], "tier": it["tier"], "title": it["title"],
                             "url": it["url"], "ts": it.get("ts", ""),
                             "heat": it.get("heat", 0)}]}

    # 冷启动兜底：当日没有足够"标签命中"的聚类时，直接从热榜/专栏里捞
    seen = [c["title"] for c in fun]
    for it in hot_items + kept:
        if len(fun) >= 12:
            break
        t = title_tokens(it["title"])
        if keyword_hit(it["title"], POLICY_WORDS):
            continue
        if not any(similar(t, title_tokens(s)) for s in seen) and keyword_hit(it["title"], FUN_WORDS):
            fun.append(as_card(it))
            seen.append(it["title"])

    seen = [c["title"] for c in hacks]
    usage_sources = {"TLDR AI", "The Rundown AI", "One Useful Thing", "AI Valley",
                     "Simon Willison", "V2EX", "少数派", "linux.do"}
    for it in kept:
        if len(hacks) >= 12:
            break
        if it["source"] not in usage_sources or keyword_hit(it["title"], POLICY_WORDS):
            continue
        t = title_tokens(it["title"])
        if any(similar(t, title_tokens(s)) for s in seen):
            continue
        if keyword_hit(it["title"], HACK_WORDS):
            hacks.append(as_card(it))
            seen.append(it["title"])

    # 原始池：趣味/骚操作这类内容靠关键词命中率低，把源池直接交给写作者挑选
    def pool(items_, limit, key=lambda x: -len(x["title"])):
        out, seen_t = [], []
        for it in items_:
            t = title_tokens(it["title"])
            if any(similar(t, title_tokens(s)) for s in seen_t):
                continue
            out.append(as_card(it))
            seen_t.append(it["title"])
            if len(out) >= limit:
                break
        return out

    community_voice = pool(
        sorted([i for i in kept if i["source"] in {"V2EX", "少数派"} or i["cat"] == "hotlist"],
               key=lambda i: -float(i.get("heat") or 0)), 10) + pool(
        sorted([i for i in kept if i["source"] == "linux.do"],
               key=lambda i: -float(i.get("heat") or 0)), 6)
    fun_raw = pool([i for i in kept if i["source"] == "Google新闻趣闻"], 12)
    usage_posts = pool([i for i in kept if i["source"] in usage_sources], 16)
    cn_dev = pool([i for i in kept if i["source"] == "掘金"
                   or i["platform"] in {"掘金", "牛客"}], 12)

    agent_stack = {}
    for it in gh_topics:
        agent_stack.setdefault(it["bucket"], []).append(it)
    for it in hn_topics:
        agent_stack.setdefault(it["bucket"], []).append(it)
    for t in builders_x:
        b = bucket_of(t["text"])
        if b:
            agent_stack.setdefault(b, []).append({
                "bucket": b, "title": t["text"][:110], "url": t["url"],
                "author": t["author"], "points": t["likes"], "source": "X",
            })
    for b in list(agent_stack):
        agent_stack[b].sort(key=lambda x: -(x.get("stars") or x.get("points") or 0))
        agent_stack[b] = agent_stack[b][:10]

    ai_drama = [c for c in clusters
                if any(m["name"] in ("AI短剧",) for m in c.get("sources", []))
                or any(k in c["title"] for k in ("短剧", "微短剧"))][:8]

    digest = {
        "generated_at": now_utc().isoformat(),
        "window_hours": window_h,
        "stats": {"sources_ok": stats["ok"], "sources_fail": stats["fail"],
                  "raw_items": len(items), "kept": len(kept), "clusters": len(clusters)},
        "top": clusters[:40],
        "new_models": new_models,
        "trending_models": hf_models[:15],
        "new_openrouter_models": or_models,
        "papers": papers,
        "tools_producthunt": tools,
        "github_trending": gh,
        "hot_zh": [m for m in hot_items][:60],
        "radar_crosscheck": radar[:20],
        "model_leaderboard": leaderboard,
        "open_source_tools": {
            "github_search": gh_search[:15],
            "trending_ai": gh_ai[:12],
            "show_hn": showhn,
        },
        "fun": fun,
        "hacks": hacks,
        "community_voice": community_voice,
        "fun_raw": fun_raw,
        "usage_posts": usage_posts,
        "cn_dev": cn_dev,
        "x_posts": builders_x[:30],
        "podcasts": podcasts,
        "linuxdo": [dict(as_card(it), likes=it["likes"], replies=it["replies"],
                          views=it["views"], tags=it["tags"]) for it in linuxdo[:20]],
        "reddit": reddit[:20],
        "xhs": xhs,
        "agent_stack": agent_stack,
        "agent_learning": agent_learning,
        "people_radar": people_radar,
        "media_models": media_models,
        "ai_drama": ai_drama,
    }

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(digest, ensure_ascii=False, indent=1), encoding="utf-8")

    # 控制台摘要（供定时任务快速判断成败）
    print(f"[ok] {out}  raw={len(items)} kept={len(kept)} clusters={len(clusters)}")
    print(f"[src] ok={len(stats['ok'])} fail={len(stats['fail'])}")
    if stats["fail"]:
        print("[fail] " + "; ".join(stats["fail"]))
    print("[top5]")
    for c in clusters[:5]:
        print(f"  {c['score']:>5}  [{','.join(c['platforms'])}]  {c['title'][:70]}")


if __name__ == "__main__":
    main()
