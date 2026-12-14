"""Build the team guide: the Markdown pages in site/content and the navigation in site/site.json, into one static site.

    python -I site/build.py [--out _site] [--check]

Nothing on the built site loads from another server, and links between pages are relative, so the folder works on
GitHub Pages, behind any web server, or opened from disk.

A page can pull a file from the repository when it is built, so the guide always shows what the kit really ships:
`<!-- include: kit/.kiro/agents/test-author.md -->` inserts it as a code block.

--check fails the build on: a page in the navigation that does not exist, a page not in the navigation, a link to a
page or heading that does not exist, anything loaded from another server, or an include that finds nothing.
"""
from __future__ import annotations

import argparse
import html
import json
import re
import shutil
import sys
from pathlib import Path

import markdown

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
CONTENT = HERE / "content"
EXTENSIONS = ["tables", "attr_list", "md_in_html", "def_list", "admonition", "sane_lists", "toc",
              "pymdownx.superfences", "pymdownx.highlight", "pymdownx.tabbed", "pymdownx.details", "pymdownx.tasklist"]
CONFIG = {"toc": {"permalink": "#", "permalink_title": "Link to this section", "toc_depth": "2-3"},
          "pymdownx.highlight": {"css_class": "highlight", "guess_lang": False},
          "pymdownx.tabbed": {"alternate_style": True},
          "pymdownx.tasklist": {"custom_checkbox": True}}
INCLUDE = re.compile(r"<!--\s*include:\s*(\S+?)(?:\s+as\s+(\w+))?\s*-->")
LANGS = {".md": "markdown", ".json": "json", ".ts": "typescript", ".js": "javascript", ".feature": "gherkin", ".yml": "yaml"}


def load_site() -> dict:
    site = json.loads((HERE / "site.json").read_text(encoding="utf-8"))
    site["pages"] = [dict(p, section=s["section"]) for s in site["nav"] for p in s["pages"]]
    return site


def url_of(file: str) -> str:
    return file[:-3] + ".html"


def rel(from_url: str, to: str) -> str:
    return "../" * from_url.count("/") + to


def expand_includes(text: str, problems: list[str], page: str) -> str:
    def sub(m: re.Match) -> str:
        path = REPO / m.group(1)
        if not path.is_file():
            problems.append(f"{page}: include finds nothing: {m.group(1)}")
            return ""
        lang = m.group(2) or LANGS.get(path.suffix, "text")
        body = path.read_text(encoding="utf-8").rstrip("\n")
        fence = "````" if "```" in body else "```"
        return f'<p class="src">{html.escape(m.group(1))}</p>\n\n{fence}{lang}\n{body}\n{fence}'
    return INCLUDE.sub(sub, text)


def nav_html(site: dict, current: str) -> str:
    out = []
    for sec in site["nav"]:
        items = []
        for p in sec["pages"]:
            u = url_of(p["file"])
            cls = ' class="here" aria-current="page"' if u == current else ""
            items.append(f'<li><a{cls} href="{rel(current, u)}">{html.escape(p["nav"])}</a></li>')
        out.append(f'<p class="sec">{html.escape(sec["section"])}</p><ul>{"".join(items)}</ul>')
    return "".join(out)


def render(site: dict, page: dict, problems: list[str]) -> tuple[str, str, set[str]]:
    src = (CONTENT / page["file"]).read_text(encoding="utf-8")
    md = markdown.Markdown(extensions=EXTENSIONS, extension_configs=CONFIG)
    body = md.convert(expand_includes(src, problems, page["file"]))
    # Pages link to each other as .md (so links also work on GitHub); the site serves .html.
    body = re.sub(r'href="(?![a-z]+:|//|#)([^"#]+)\.md(#[^"]*)?"', lambda m: f'href="{m.group(1)}.html{m.group(2) or ""}"', body)
    ids = set(re.findall(r'\sid="([^"]+)"', body))
    title = page.get("title") or re.search(r"^#\s+(.+)$", src, re.M).group(1).strip()
    u = url_of(page["file"])
    order = site["pages"]
    i = order.index(page)
    prev_next = ""
    if i > 0:
        prev_next += f'<a class="prev" href="{rel(u, url_of(order[i-1]["file"]))}">← {html.escape(order[i-1]["nav"])}</a>'
    if i < len(order) - 1:
        prev_next += f'<a class="next" href="{rel(u, url_of(order[i+1]["file"]))}">{html.escape(order[i+1]["nav"])} →</a>'
    edit = f'{site["repo_url"]}/blob/main/site/content/{page["file"]}'
    doc = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} · {html.escape(site["short"])}</title>
<meta name="description" content="{html.escape(page.get("description", site["description"]))}">
<link rel="stylesheet" href="{rel(u, "assets/site.css")}"><link rel="icon" href="{rel(u, "assets/mark.svg")}">
</head><body>
<header class="top"><a class="brand" href="{rel(u, "index.html")}"><img src="{rel(u, "assets/mark.svg")}" alt="" width="28" height="28"><span>{html.escape(site["short"])}</span></a>
<button class="menu" type="button" aria-controls="nav" aria-expanded="false">Menu</button>
<a class="repo" href="{site["repo_url"]}">GitHub</a></header>
<div class="wrap"><nav id="nav" aria-label="Guide">{nav_html(site, u)}</nav>
<main>{body}<footer class="pn">{prev_next}</footer><p class="edit"><a href="{edit}">Edit this page on GitHub</a></p></main></div>
<script src="{rel(u, "assets/site.js")}"></script></body></html>"""
    return u, doc, ids


def check_links(built: dict[str, tuple[str, set[str]]], problems: list[str]) -> None:
    for u, (doc, _) in built.items():
        for attr, target in re.findall(r'\s(href|src)="([^"]+)"', doc):
            if target.startswith(("http://", "https://", "//")):
                if attr == "src" or re.search(rf'<link[^>]+href="{re.escape(target)}"', doc):
                    problems.append(f"{u}: loads from another server: {target}")
                continue
            if target.startswith("mailto:"):
                continue
            path, _, anchor = target.partition("#")
            dest = u if not path else str(Path(u).parent.joinpath(path)).replace("\\", "/")
            dest = re.sub(r"(^|/)\./", r"\1", dest)
            while "/../" in dest or dest.startswith("../"):
                dest = re.sub(r"[^/]+/\.\./", "", dest, count=1) if not dest.startswith("../") else dest[3:]
            if dest.startswith("assets/"):
                if not (HERE / dest).exists():
                    problems.append(f"{u}: missing asset {target}")
                continue
            if dest not in built:
                problems.append(f"{u}: link to a page that does not exist: {target}")
            elif anchor and anchor not in built[dest][1]:
                problems.append(f"{u}: link to a heading that does not exist: {target}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="_site")
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()
    site = load_site()
    problems: list[str] = []
    files = {p["file"] for p in site["pages"]}
    for p in site["pages"]:
        if not (CONTENT / p["file"]).is_file():
            problems.append(f"site.json names a page that does not exist: {p['file']}")
    for f in CONTENT.rglob("*.md"):
        if f.relative_to(CONTENT).as_posix() not in files:
            problems.append(f"page not in the navigation: {f.relative_to(CONTENT).as_posix()}")
    if problems:
        print("\n".join(problems))
        return 1
    out = Path(args.out).resolve()
    shutil.rmtree(out, ignore_errors=True)
    built: dict[str, tuple[str, set[str]]] = {}
    for p in site["pages"]:
        u, doc, ids = render(site, p, problems)
        built[u] = (doc, ids)
        (out / u).parent.mkdir(parents=True, exist_ok=True)
        (out / u).write_text(doc, encoding="utf-8")
    shutil.copytree(HERE / "assets", out / "assets")
    (out / ".nojekyll").write_text("", encoding="utf-8")
    check_links(built, problems)
    if problems and args.check:
        print("FAIL\n" + "\n".join(f"  - {x}" for x in problems))
        return 1
    print(f"Built {len(built)} pages into {out}" + (" (checked)" if args.check else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
