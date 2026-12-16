#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 articles/YYYY-MM-DD.md 渲染成带侧边栏（目录 + 历史）的自包含 HTML，
并可从 state.json 重建归档总览页。

用法：
    python3 scripts/render.py articles/2026-12-10.md --history state.json
    python3 scripts/render.py --hub --history state.json
产物：
    site/YYYY-MM-DD.html   单期页面（左侧目录 + 历史列表）
    site/index.html        归档总览
"""
import argparse
import html
import json
import re
import sys
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
SITE = BASE / "site"

FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%2316151a'/%3E%3Cpath d='M16 4.5l3 8.3 8.5 3.2-8.5 3.2-3 8.3-3-8.3-8.5-3.2 8.5-3.2z' fill='%23f08b52'/%3E%3C/svg%3E"

CSS = """
:root{--bg:#fbfaf8;--fg:#1c1b19;--muted:#6b6863;--line:#e4e0d9;--accent:#b4531f;--card:#fff}
@media (prefers-color-scheme:dark){
  :root{--bg:#16151a;--fg:#e8e6e1;--muted:#9b978f;--line:#302d35;--accent:#f08b52;--card:#1d1c22}
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);
  font:16px/1.75 -apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
  -webkit-font-smoothing:antialiased}
.layout{max-width:1120px;margin:0 auto;padding:48px 22px 120px;
  display:grid;grid-template-columns:236px minmax(0,1fr);gap:52px;align-items:start}
.side{position:sticky;top:32px;max-height:calc(100vh - 64px);overflow:auto;
  font-size:13.5px;line-height:1.6;padding-right:6px}
.side::-webkit-scrollbar{width:6px}
.side::-webkit-scrollbar-thumb{background:var(--line);border-radius:3px}
.side .brand{font-weight:700;letter-spacing:.14em;font-size:11px;text-transform:uppercase;margin-bottom:6px}
.side .brand a{color:var(--fg);text-decoration:none;border:0}
.side .day{color:var(--muted);font-size:12px;margin-bottom:22px;font-variant-numeric:tabular-nums}
.side h4{margin:22px 0 8px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.side nav a{display:block;color:var(--muted);text-decoration:none;border:0;padding:3px 0 3px 10px;
  border-left:2px solid transparent;transition:color .15s,border-color .15s}
.side nav a:hover{color:var(--fg);border-left-color:var(--line)}
.side nav a.active{color:var(--accent);border-left-color:var(--accent)}
.side ul{list-style:none;margin:0;padding:0}
.side ul li{margin:0 0 6px}
.side ul a{color:var(--muted);text-decoration:none;border:0;display:block}
.side ul a:hover{color:var(--fg)}
.side ul .cur{color:var(--accent);font-weight:600}
.side ul .meta{display:block;font-size:11.5px;color:var(--muted);margin-top:1px}
main{min-width:0}
h1{font-size:30px;line-height:1.35;margin:0 0 10px;letter-spacing:-.01em}
h2{font-size:20px;margin:46px 0 14px;padding-bottom:8px;border-bottom:1px solid var(--line);scroll-margin-top:24px}
h3{font-size:16.5px;margin:26px 0 8px}
p{margin:0 0 14px}
h1+p{font-size:17px;color:var(--muted)}
a{color:var(--accent);text-decoration:none;border-bottom:1px solid rgba(180,83,31,.28)}
a:hover{border-bottom-color:var(--accent)}
ul,ol{margin:0 0 16px;padding-left:22px}
li{margin:4px 0}
blockquote{margin:18px 0;padding:12px 16px;border-left:3px solid var(--accent);
  background:var(--card);color:var(--muted);font-size:15px}
code{font:.88em/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;
  background:rgba(127,127,127,.12);padding:1.5px 5px;border-radius:4px}
pre{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:14px;overflow:auto}
pre code{background:none;padding:0}
hr{border:0;border-top:1px solid var(--line);margin:36px 0}
table{width:100%;border-collapse:collapse;margin:16px 0;font-size:14.5px}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}
th{font-weight:600;color:var(--muted);font-size:12.5px;letter-spacing:.04em;text-transform:uppercase}
footer{margin-top:60px;padding-top:16px;border-top:1px solid var(--line);
  color:var(--muted);font-size:12.5px;display:flex;justify-content:space-between;gap:16px}
/* 归档总览 */
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;margin-top:26px}
.card{border:1px solid var(--line);border-radius:10px;padding:16px 18px;background:var(--card);
  transition:border-color .15s}
.card:hover{border-color:var(--accent)}
.card a{color:var(--fg);text-decoration:none;border:0;font-weight:600;line-height:1.45;display:block}
.card .d{font-size:12px;color:var(--muted);margin-bottom:6px;font-variant-numeric:tabular-nums}
.card .w{font-size:12px;color:var(--muted);margin-top:8px}
@media(max-width:900px){
  .layout{grid-template-columns:1fr;gap:26px;padding:28px 18px 80px}
  .side{position:static;max-height:none;border-bottom:1px solid var(--line);padding-bottom:18px}
  .side nav{columns:2;column-gap:18px}
  h1{font-size:24px}
}
"""


def inline(text):
    text = html.escape(text, quote=False)
    text = re.sub(r"`([^`]+)`", lambda m: f"<code>{m.group(1)}</code>", text)
    text = re.sub(r"\[([^\]]+)\]\((https?://[^\s)]+)\)",
                  lambda m: f'<a href="{m.group(2)}" target="_blank" rel="noopener">{m.group(1)}</a>',
                  text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\*\w])\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", text)
    return text


def render_table(rows):
    head, body = rows[0], rows[2:]
    out = ["<table><thead><tr>"] + [f"<th>{inline(c)}</th>" for c in head] + ["</tr></thead><tbody>"]
    for r in body:
        out.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>")
    out.append("</tbody></table>")
    return "\n".join(out)


def md_to_html(md):
    lines = md.split("\n")
    out, i = [], 0
    while i < len(lines):
        raw = lines[i].rstrip()

        if raw.startswith("```"):
            lang = raw.strip("`").strip()
            buf = []
            i += 1
            while i < len(lines) and not lines[i].startswith("```"):
                buf.append(lines[i])
                i += 1
            i += 1
            cls = f' class="language-{lang}"' if lang else ""
            out.append(f"<pre><code{cls}>{html.escape(chr(10).join(buf))}</code></pre>")
            continue

        if re.match(r"^\|.*\|$", raw) and i + 1 < len(lines) and re.match(r"^\|[\s:\-|]+\|$", lines[i + 1]):
            rows = []
            while i < len(lines) and re.match(r"^\|.*\|$", lines[i]):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            out.append(render_table(rows))
            continue

        m = re.match(r"^(#{1,4})\s+(.*)$", raw)
        if m:
            lvl = len(m.group(1))
            out.append(f"<h{lvl}>{inline(m.group(2))}</h{lvl}>")
            i += 1
            continue

        if re.match(r"^---+$", raw):
            out.append("<hr>")
            i += 1
            continue

        if raw.startswith(">"):
            buf = []
            while i < len(lines) and lines[i].startswith(">"):
                buf.append(lines[i].lstrip("> ").rstrip())
                i += 1
            out.append(f"<blockquote>{inline(' '.join(buf))}</blockquote>")
            continue

        if re.match(r"^\s*([-*]|\d+\.)\s+", raw):
            ordered = bool(re.match(r"^\s*\d+\.\s+", raw))
            tag = "ol" if ordered else "ul"
            buf = []
            while i < len(lines) and re.match(r"^\s*([-*]|\d+\.)\s+", lines[i].rstrip()):
                buf.append(re.sub(r"^\s*([-*]|\d+\.)\s+", "", lines[i].rstrip()))
                i += 1
            out.append(f"<{tag}>" + "".join(f"<li>{inline(x)}</li>" for x in buf) + f"</{tag}>")
            continue

        if not raw.strip():
            i += 1
            continue

        buf = []
        while i < len(lines) and lines[i].strip() and not re.match(
                r"^(#{1,4}\s|```|---+$|>|\s*([-*]|\d+\.)\s+|\|)", lines[i].rstrip()):
            buf.append(lines[i].strip())
            i += 1
        if buf:
            out.append(f"<p>{inline(' '.join(buf))}</p>")
    return "\n".join(out)


def add_anchors(body):
    """给 h2 加 sec-N 锚点，返回 (新 body, [(id, 文本), ...])。"""
    toc = []

    def repl(m):
        text = m.group(1)
        idx = len(toc) + 1
        sid = f"sec-{idx}"
        toc.append((sid, re.sub(r"<[^>]+>", "", text)))
        return f'<h2 id="{sid}">{text}</h2>'

    body = re.sub(r"<h2>(.*?)</h2>", repl, body)
    return body, toc


def load_history(path):
    try:
        d = json.loads(Path(path).read_text(encoding="utf-8"))
    except Exception:
        d = {}
    issues = d.get("issues") or []
    issues.sort(key=lambda x: x.get("date", ""), reverse=True)
    return d, issues


def load_public_history(path):
    try:
        d = json.loads(Path(path).read_text(encoding="utf-8"))
    except Exception:
        d = {}
    issues = d.get("issues") or []
    issues.sort(key=lambda x: x.get("date", ""), reverse=True)
    return d, issues


def public_issues(issues):
    return [{
        "date": it.get("date", ""),
        "title": it.get("title", ""),
        "words": it.get("words", 0),
        "url": f"{it.get('date', '')}.html",
    } for it in issues]


def sidebar(day, toc, issues, hub_url, current_date):
    rows = []
    for t in toc:
        rows.append(f'<a href="#{t[0]}">{html.escape(t[1])}</a>')
    hist = []
    for it in issues[:10]:
        cls = "cur" if it.get("date") == current_date else ""
        hist.append(f'<li><a class="{cls}" href="{it.get("url", "#")}">'
                    f'{it.get("date", "")[5:]} · {html.escape((it.get("title") or "")[:22])}</a></li>')
    more = f'<li><a href="{hub_url}">全部归档 →</a></li>' if hub_url else ""
    return f"""<aside class="side">

<div class="brand"><a href="{hub_url or '#'}">AI DAILY</a></div>
<div class="day">{day}</div>
<h4>本期目录</h4>
<nav>{''.join(rows)}</nav>
<h4>历史日报</h4>
<ul>{''.join(hist)}{more}</ul>
</aside>"""


def render_day(src, history_file, hub_url, public=False):
    md = src.read_text(encoding="utf-8")
    date = src.stem
    m = re.search(r"^#\s+(.+)$", md, re.M)
    title = m.group(1).strip() if m else f"AI 日报 {date}"
    body_md = re.sub(r"^#\s+.+\n", "", md, count=1)
    counted = re.sub(r"\]\(https?://[^)\s]+\)", "]", body_md)
    words = len(re.findall(r"[\u4e00-\u9fff]", counted)) + len(re.findall(r"[A-Za-z0-9]+", counted))

    body, toc = add_anchors(md_to_html(body_md))
    _, issues = load_public_history(history_file) if public else load_history(history_file) if history_file else ({}, [])
    if public:
        issues = public_issues(issues)
    page = f"""<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" type="image/svg+xml" href="{FAVICON}">
<title>{html.escape(title)}</title><style>{CSS}</style></head><body>
<div class="layout">
{sidebar(date, toc, issues, hub_url, date)}
<main>
<header class="top"></header>
<h1>{html.escape(title)}</h1>
{body}
<footer><span>自动生成于 {datetime.now():%Y-%m-%d %H:%M}</span><span>{words} 字</span></footer>
</main></div></body></html>
"""
    SITE.mkdir(parents=True, exist_ok=True)
    out = SITE / f"{date}.html"
    out.write_text(page, encoding="utf-8")
    print(f"[ok] {out}  ({words} 字, {len(toc)} 个目录项)")
    return words, title


def render_hub(history_file, public=False):
    _, issues = load_public_history(history_file) if public else load_history(history_file)
    if public:
        issues = public_issues(issues)
    cards = []
    for it in issues:
        cards.append(f"""<div class="card">
<div class="d">{it.get('date','')}</div>
<a href="{it.get('url','#')}">{html.escape(it.get('title') or '')}</a>
<div class="w">{it.get('words','')} 字</div></div>""")
    page = f"""<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" type="image/svg+xml" href="{FAVICON}">
<title>AI 日报 · 归档</title><style>{CSS}</style></head><body>
<div class="layout" style="grid-template-columns:1fr">
<main>
<h1>AI 日报 · 归档</h1>
<p>共 {len(issues)} 期。每期都是独立页面，左侧有目录与历史列表。</p>
<div class="cards">{''.join(cards)}</div>
</main></div></body></html>
"""
    out = SITE / "index.html"
    out.write_text(page, encoding="utf-8")
    print(f"[ok] {out}  ({len(issues)} 期)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("article", nargs="?", help="articles/YYYY-MM-DD.md")
    ap.add_argument("--hub", action="store_true", help="重建归档总览页")
    ap.add_argument("--history", default=str(BASE / "state.json"))
    ap.add_argument("--public", action="store_true", help="使用公开归档数据和相对链接")
    args = ap.parse_args()

    d, _ = load_public_history(args.history) if args.public else load_history(args.history)
    hub_url = "./" if args.public else d.get("hub_url", "")

    if args.hub:
        render_hub(args.history, public=args.public)
        return
    if not args.article:
        sys.exit("usage: render.py articles/YYYY-MM-DD.md [--history state.json] [--public] | render.py --hub [--history state.json] [--public]")
    render_day(Path(args.article), args.history, hub_url, public=args.public)


if __name__ == "__main__":
    main()
