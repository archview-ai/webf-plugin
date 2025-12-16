#!/usr/bin/env python3
"""Build the offline OpenWebF docs snapshot used by the MCP server.

Default mode downloads docs pages from https://openwebf.com/en/docs and writes:
  webf-plugin/mcp/data/openwebf-docs.json

Offline mode can parse previously-downloaded HTML files:
  python3 scripts/update-docs.py --from-dir ../../.docfetch
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.request
from html import unescape
from html.parser import HTMLParser
from typing import Any, Dict, List, Optional, Tuple


OPENWEBF_SITE = "https://openwebf.com"
DOC_PAGES = [
    "/en/docs/learn-webf",
    "/en/docs/learn-webf/how-it-works",
    "/en/docs/learn-webf/key-features",
    "/en/docs/learn-webf/webf-go",
    "/en/docs/developer-guide/getting-started",
    "/en/docs/developer-guide/development-workflow",
    "/en/docs/developer-guide/core-concepts",
    "/en/docs/developer-guide/native-plugins",
    "/en/docs/developer-guide/testing",
    "/en/docs/developer-guide/debugging-performance",
    "/en/docs/developer-guide/deployment",
    "/en/docs/developer-guide/security",
    "/en/docs/add-webf-to-flutter/overview",
    "/en/docs/add-webf-to-flutter/getting-started",
    "/en/docs/add-webf-to-flutter/core-concepts",
    "/en/docs/add-webf-to-flutter/embedding-webf",
    "/en/docs/add-webf-to-flutter/hybrid-ui",
    "/en/docs/add-webf-to-flutter/bridge-modules",
    "/en/docs/add-webf-to-flutter/hybrid-routing",
    "/en/docs/add-webf-to-flutter/advanced-topics/api-reference",
    "/en/docs/add-webf-to-flutter/advanced-topics/performance-monitoring",
    "/en/docs/add-webf-to-flutter/advanced-topics/theming",
    "/en/docs/add-webf-to-flutter/advanced-topics/caching",
    "/en/docs/add-webf-to-flutter/deployment",
    "/en/docs/add-webf-to-flutter/store-guidelines",
]


def url_to_filename(url: str) -> str:
    return url.replace("https://", "").replace("http://", "").replace("/", "_") + ".html"


class NextraExtractor(HTMLParser):
    """Extract headings, text, and code blocks from main[data-pagefind-body=true]."""

    def __init__(self) -> None:
        super().__init__()
        self.stack: List[str] = []
        self.in_main = False
        self.main_depth: Optional[int] = None
        self.in_heading: Optional[str] = None
        self.heading_buf: List[str] = []
        self.in_code = False
        self.code_buf: List[str] = []
        self.ignore_depth: Optional[int] = None
        self.events: List[Tuple[str, Any]] = []

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, Optional[str]]]) -> None:
        attr = dict(attrs)
        self.stack.append(tag)

        if tag in ("script", "style") and self.in_main:
            self.ignore_depth = len(self.stack)
            return
        if self.ignore_depth is not None:
            return

        if tag == "main" and attr.get("data-pagefind-body") == "true" and not self.in_main:
            self.in_main = True
            self.main_depth = len(self.stack)
            return

        if not self.in_main:
            return

        if tag in ("h1", "h2", "h3", "h4"):
            self.in_heading = tag
            self.heading_buf = []
        if tag == "code" and "pre" in self.stack:
            self.in_code = True
            self.code_buf = []

    def handle_endtag(self, tag: str) -> None:
        if self.ignore_depth is not None:
            if len(self.stack) == self.ignore_depth and tag in ("script", "style"):
                self.ignore_depth = None
            if self.stack:
                self.stack.pop()
            return

        if self.in_main and self.in_heading == tag:
            text = " ".join("".join(self.heading_buf).split())
            text = unescape(text)
            if text:
                self.events.append(("heading", {"tag": tag, "text": text}))
            self.in_heading = None
            self.heading_buf = []

        if self.in_main and self.in_code and tag == "code":
            code = unescape("".join(self.code_buf)).replace("\r\n", "\n")
            code = "\n".join(line.rstrip() for line in code.split("\n")).strip("\n")
            if code:
                self.events.append(("code", {"content": code}))
            self.in_code = False
            self.code_buf = []

        if self.in_main and tag == "main" and self.main_depth == len(self.stack):
            self.in_main = False
            self.main_depth = None

        if self.stack:
            self.stack.pop()

    def handle_data(self, data: str) -> None:
        if self.ignore_depth is not None:
            return
        if not self.in_main:
            return
        if self.in_heading:
            self.heading_buf.append(data)
            return
        if self.in_code:
            self.code_buf.append(data)
            return
        text = " ".join(data.split())
        if text:
            self.events.append(("text", text))


def heading_level(tag: str) -> int:
    return {"h1": 1, "h2": 2, "h3": 3, "h4": 4}.get(tag, 0)


def parse_page(page_path: str, html: str) -> Tuple[str, List[Dict[str, Any]]]:
    extractor = NextraExtractor()
    extractor.feed(html)

    current_title: Optional[str] = None
    heading_stack: List[Tuple[int, str]] = []

    sections: List[Dict[str, Any]] = []
    current_section: Optional[Dict[str, Any]] = None

    def start_section(level: int, title: str) -> None:
        nonlocal heading_stack, current_section
        while heading_stack and heading_stack[-1][0] >= level:
            heading_stack.pop()
        heading_stack.append((level, title))

        title_path = [t for _, t in heading_stack]
        current_section = {
            "page": page_path,
            "pageUrl": f"{OPENWEBF_SITE}{page_path}",
            "titlePath": title_path,
            "level": level,
            "text": "",
            "codeBlocks": [],
        }
        sections.append(current_section)

    for kind, payload in extractor.events:
        if kind == "heading":
            level = heading_level(payload["tag"])
            title = payload["text"]
            if level == 1:
                current_title = title
            start_section(level, title)
        elif kind == "text":
            if current_section is None:
                continue
            if current_section["text"]:
                current_section["text"] += " "
            current_section["text"] += payload
        elif kind == "code":
            if current_section is None:
                continue
            current_section["codeBlocks"].append({"lang": None, "content": payload["content"]})

    if current_title is None:
        current_title = page_path

    return current_title, sections


def fetch_url(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "openwebf-doc-snapshot/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8", errors="ignore")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--from-dir",
        dest="from_dir",
        default=None,
        help="Parse previously downloaded HTML files from this directory (offline mode)",
    )
    parser.add_argument(
        "--out",
        dest="out",
        default=os.path.join(os.path.dirname(__file__), "..", "data", "openwebf-docs.json"),
        help="Output JSON path",
    )
    args = parser.parse_args()

    pages_meta: List[Dict[str, str]] = []
    all_sections: List[Dict[str, Any]] = []

    for page in DOC_PAGES:
        url = f"{OPENWEBF_SITE}{page}"
        if args.from_dir:
            filename = url_to_filename(url)
            file_path = os.path.join(args.from_dir, filename)
            if not os.path.exists(file_path):
                print(f"Missing HTML for {url}: {file_path}", file=sys.stderr)
                continue
            html = open(file_path, "r", encoding="utf-8", errors="ignore").read()
        else:
            print(f"Fetching {url}...", file=sys.stderr)
            html = fetch_url(url)

        title, sections = parse_page(page, html)
        pages_meta.append({"page": page, "url": url, "title": title})
        all_sections.extend(sections)

    for idx, section in enumerate(all_sections):
        section["id"] = f"s{idx+1:05d}"
        section["text"] = " ".join(str(section.get("text", "")).split()).strip()

    out_obj = {
        "version": 1,
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "source": {"site": f"{OPENWEBF_SITE}/en/docs", "pages": pages_meta},
        "sections": all_sections,
    }

    out_path = os.path.abspath(args.out)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(out_obj, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"Wrote {len(all_sections)} sections to {out_path}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

