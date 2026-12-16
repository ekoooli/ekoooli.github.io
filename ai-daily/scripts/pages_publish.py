#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Publish a sanitized AI Daily copy into a GitHub Pages checkout."""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

PUBLIC_DIR = "ai-daily"
PRIVATE_PATHS = {"browser-profile", "browser-profile-linuxdo", "credentials.json", "data", "state.json"}
SENSITIVE_PATTERNS = (
    ("loopback address", re.compile("127\\.0\\.0\\.1(?::\\d+)?")),
    ("artifact localhost URL", re.compile(r"localhost:\d+/a/")),
    ("XHS authenticated query", re.compile(r"xsec_" + r"token\s*=")),
    ("XHS secret placeholder", re.compile(r"\{\{SECRET_")),
    ("password placeholder", re.compile(r"\{\{PASSWORD_")),
)
XHS_TOKEN = re.compile(r"([?&])xsec_" + r"token=[^&\s)\"']*&?")


def sanitize_markdown(text):
    text = XHS_TOKEN.sub("?", text)
    text = re.sub(r"\?&", "?", text)
    text = re.sub(r"\?([)\s])", r"\1", text)
    text = re.sub(r"&xsec_source=pc_search", "", text)
    text = re.sub(r"\?xsec_source=pc_search", "", text)
    return text


def validate_public_tree(root):
    root = Path(root)
    for private in PRIVATE_PATHS:
        if (root / private).exists():
            raise ValueError(f"private path included: {private}")
    for path in root.rglob("*"):
        if not path.is_file() or path.is_symlink():
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        for label, pattern in SENSITIVE_PATTERNS:
            if pattern.search(content):
                raise ValueError(f"{label} found in {path.relative_to(root)}")
    return True


def copy_tree(source, destination):
    if destination.exists():
        shutil.rmtree(destination)
    shutil.copytree(source, destination, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))


def run(command, cwd):
    subprocess.run(command, cwd=str(cwd), check=True)


def publish(source, checkout, push=False):
    source = Path(source).resolve()
    checkout = Path(checkout).resolve()
    public = checkout / PUBLIC_DIR
    if not (checkout / ".git").exists():
        raise ValueError(f"not a git checkout: {checkout}")
    branch = subprocess.check_output(
        ["git", "branch", "--show-current"], cwd=str(checkout), text=True
    ).strip()
    if branch != "gh-pages":
        raise ValueError(f"expected gh-pages branch, got {branch}")

    public.mkdir(parents=True, exist_ok=True)
    for name in ("README.md", "PROMPT.md", "credentials.example.json"):
        shutil.copy2(source / name, public / name)
    (public / ".gitignore").write_text(
        "__pycache__/\n*.py[cod]\ncredentials.json\nbrowser-profile/\nbrowser-profile-linuxdo/\nplaywright/.auth/\ndata/\nstate.json\n",
        encoding="utf-8",
    )
    for name in ("articles", "scripts"):
        copy_tree(source / name, public / name)
    for local_script in ("xhs.py", "linuxdo.py"):
        target = public / "scripts" / local_script
        if target.exists():
            target.unlink()

    site = public / "site"
    site.mkdir(parents=True, exist_ok=True)
    for path in site.glob("*.html"):
        path.unlink()
    for article in sorted((public / "articles").glob("*.md")):
        article.write_text(sanitize_markdown(article.read_text(encoding="utf-8")), encoding="utf-8")

    local_state = json.loads((source / "state.json").read_text(encoding="utf-8"))
    issues = []
    for issue in local_state.get("issues", []):
        issues.append({
            "date": issue["date"],
            "title": issue["title"],
            "words": issue.get("words", 0),
            "url": f"{issue['date']}.html",
        })
    public_history = site / "issues.json"
    public_history.write_text(json.dumps({"issues": issues}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    renderer = public / "scripts" / "render.py"
    for article in sorted((public / "articles").glob("*.md")):
        run([sys.executable, "-I", str(renderer), str(article), "--history", str(public_history), "--public"], checkout)
    run([sys.executable, "-I", str(renderer), "--hub", "--history", str(public_history), "--public"], checkout)
    validate_public_tree(public)

    if not push:
        return
    run(["git", "add", "ai-daily"], checkout)
    staged_status = subprocess.check_output(["git", "status", "--porcelain"], cwd=str(checkout), text=True).splitlines()
    unexpected_status = [line for line in staged_status if line[3:].strip() and not line[3:].startswith("ai-daily/")]
    if unexpected_status:
        raise ValueError("working tree contains changes outside ai-daily/: " + ", ".join(unexpected_status))
    changed = subprocess.check_output(["git", "diff", "--cached", "--name-only"], cwd=str(checkout), text=True).splitlines()
    unexpected = [path for path in changed if not path.startswith("ai-daily/")]
    if unexpected:
        raise ValueError("staged files outside ai-daily/: " + ", ".join(unexpected))
    if not changed:
        print("[ok] no Pages changes to publish")
        return
    date = max(issue["date"] for issue in issues)
    run(["git", "commit", "-m", f"docs(ai-daily): publish {date}"], checkout)
    run(["git", "push", "origin", "gh-pages"], checkout)
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=str(checkout), text=True).strip()
    print(f"[ok] pushed {commit}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", default=str(Path(__file__).resolve().parent.parent))
    parser.add_argument("--checkout", required=True, help="gh-pages checkout")
    parser.add_argument("--push", action="store_true", help="commit and push changes")
    args = parser.parse_args()
    try:
        publish(args.source, args.checkout, args.push)
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        print(f"[fail] {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
