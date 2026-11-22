"""Verify crawlable routes and resources in the static marketing export."""
import json
from html.parser import HTMLParser
from pathlib import Path
import sys
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(sys.argv[1])
ORIGIN = "https://pestflow.my"


class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.canonical = []
        self.alternates = {}
        self.resources = []
        self.heading_count = 0
        self.schemas = []
        self.schema = None
        self.feed(file.read_text())

    def handle_starttag(self, tag, pairs):
        attrs = dict(pairs)
        if tag == "h1":
            self.heading_count += 1
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical.append(attrs.get("href"))
        if tag == "link" and attrs.get("hreflang"):
            self.alternates[attrs["hreflang"]] = attrs["href"]
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.schema = []
        if tag in {"img", "script", "source"} and attrs.get("src"):
            self.resources.append(attrs["src"])
        if tag in {"a", "link"} and attrs.get("href"):
            self.resources.append(attrs["href"])

    def handle_data(self, data):
        if self.schema is not None:
            self.schema.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.schema is not None:
            self.schemas.append(json.loads("".join(self.schema)))
            self.schema = None


def resolve(path):
    file = ROOT / unquote(path).lstrip("/")
    return file / "index.html" if file.is_dir() else file


sitemap = ElementTree.parse(ROOT / "sitemap.xml")
urls = [item.text for item in sitemap.findall(".//{*}loc")]
assert urls and len(urls) == len(set(urls))
pages = {}
for url in urls:
    file = resolve(urlsplit(url).path)
    assert file.is_file(), url
    page = Page(file)
    pages[url] = page
    assert page.canonical == [url], (url, page.canonical)
    assert page.heading_count == 1 and page.schemas, url
    for resource in page.resources:
        target = urlsplit(urljoin(url, resource))
        if target.scheme == "https" and target.netloc == "pestflow.my":
            assert not target.path.startswith("/_next/"), (url, target.path)
            assert resolve(target.path).is_file(), (url, target.path)
for url, page in pages.items():
    for alt in page.alternates.values():
        assert alt in pages and url in pages[alt].alternates.values(), (url, alt)
assert "feral-columns" in (ROOT / "index.html").read_text()
assert resolve("/brand/").is_file()
print(f"Verified {len(urls)} sitemap pages, internal URLs, assets, canonical tags and JSON-LD")
