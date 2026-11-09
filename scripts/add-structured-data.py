#!/usr/bin/env python3
"""Add SEO structured data to PestFlow landing pages.

For each page this inserts, inside the existing `<!-- seo-meta:start/end -->` block:
  - BreadcrumbList   (nested routes)
  - FAQPage          (ONLY where the page already shows visible <details> FAQs)
  - SoftwareApplication (commercial category pages)

The FAQPage schema is generated from the VISIBLE <details>/<summary> markup, so the
questions and answers always match what a visitor can actually read. Never marks up
questions that are not on the page.

Idempotent: a page that already contains the schema type is skipped.
"""

import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# route -> (breadcrumb trail, is_commercial)
PAGES = {
    "product":                                  (["PestFlow", "Product"], False),
    "workflow":                                 (["PestFlow", "Workflow"], False),
    "pricing":                                  (["PestFlow", "Pricing"], True),
    "compliance":                               (["PestFlow", "Compliance"], False),
    "pest-control-software-malaysia":           (["PestFlow", "Pest Control Software", "Malaysia"], True),
    "commercial-pest-control-software":         (["PestFlow", "Pest Control Software", "Commercial"], True),
    "pest-control-scheduling-software":         (["PestFlow", "Pest Control Software", "Scheduling"], True),
    "pest-control-software-small-business":     (["PestFlow", "Pest Control Software", "Small Business"], True),
    "pest-control-technician-app":              (["PestFlow", "Pest Control Software", "Technician App"], True),
}

BASE = "https://pestflow.my"


def slug_to_url(trail):
    """Map a breadcrumb trail to URLs. The middle entry is the category page."""
    out = [BASE + "/"]
    for part in trail[1:]:
        if part == "Pest Control Software":
            out.append(f"{BASE}/pest-control-software/")
        elif part == "Malaysia":
            out.append(f"{BASE}/pest-control-software-malaysia/")
        elif part == "Commercial":
            out.append(f"{BASE}/commercial-pest-control-software/")
        elif part == "Scheduling":
            out.append(f"{BASE}/pest-control-scheduling-software/")
        elif part == "Small Business":
            out.append(f"{BASE}/pest-control-software-small-business/")
        elif part == "Technician App":
            out.append(f"{BASE}/pest-control-technician-app/")
        else:
            out.append(f"{BASE}/{part.lower()}/")
    return out


def extract_faqs(html):
    """Pull visible question/answer pairs out of <details><summary>Q</summary>A</details>."""
    faqs = []
    pattern = re.compile(
        r"<details\b[^>]*>\s*<summary[^>]*>(.*?)</summary>(.*?)</details>",
        re.I | re.S,
    )
    for m in pattern.finditer(html):
        question = re.sub(r"<[^>]+>", "", m.group(1)).strip()
        answer_html = m.group(2)
        # keep it readable: drop tags, collapse whitespace, decode the common entities
        answer = re.sub(r"<[^>]+>", " ", answer_html)
        answer = (answer.replace("&amp;", "&").replace("&nbsp;", " ")
                      .replace("&quot;", '"').replace("&#39;", "'")
                      .replace("&lt;", "<").replace("&gt;", ">"))
        answer = re.sub(r"\s+", " ", answer).strip()
        if question and answer:
            faqs.append((question, answer))
    return faqs


def ld(obj):
    return (
        '<script type="application/ld+json">'
        + json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
        + "</script>"
    )


def build_breadcrumb(trail):
    urls = slug_to_url(trail)
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": i + 1,
                "name": name,
                "item": urls[i],
            }
            for i, name in enumerate(trail)
        ],
    }


def build_faqpage(faqs):
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": q,
                "acceptedAnswer": {"@type": "Answer", "text": a},
            }
            for q, a in faqs
        ],
    }


def build_software_app(page, title, description):
    return {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": "PestFlow",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web, Android, iOS",
        "description": description,
        "url": f"{BASE}/{page}/",
        "featureList": [
            "Lead and enquiry management",
            "Quotations with digital signatures",
            "Recurring contract scheduling",
            "Technician mobile workflow",
            "GPS attendance verification",
            "Visit evidence with photos and findings",
            "Treatment and chemical dosage records",
            "Bait station and device tracking",
            "Service reports",
            "Invoicing and payment tracking",
        ],
        "offers": {
            "@type": "AggregateOffer",
            "priceCurrency": "MYR",
            "lowPrice": "199",
            "highPrice": "999",
            "offerCount": "3",
        },
    }


def meta_value(html, pattern, default=""):
    m = re.search(pattern, html, re.I | re.S)
    return m.group(1).strip() if m else default


def main():
    changed = []

    for page, (trail, commercial) in PAGES.items():
        path = os.path.join(ROOT, page, "index.html")
        if not os.path.exists(path):
            print(f"SKIP  {page}: no index.html")
            continue

        html = open(path, encoding="utf-8").read()

        start_tag = "<!-- seo-meta:start -->"
        end_tag = "<!-- seo-meta:end -->"
        i = html.find(start_tag)
        j = html.find(end_tag)
        if i == -1 or j == -1:
            print(f"SKIP  {page}: no seo-meta markers")
            continue

        title = meta_value(html, r"<title>(.*?)</title>", page)
        desc = meta_value(html, r'<meta name="description" content="(.*?)"', "")

        blocks = []

        # Breadcrumb — skip if already present
        if '"BreadcrumbList"' not in html:
            blocks.append(ld(build_breadcrumb(trail)))

        # FAQPage — only from visible <details> markup
        faqs = extract_faqs(html)
        if faqs and '"FAQPage"' not in html:
            blocks.append(ld(build_faqpage(faqs)))

        # SoftwareApplication — commercial pages only
        if commercial and '"SoftwareApplication"' not in html:
            blocks.append(ld(build_software_app(page, title, desc)))

        if not blocks:
            print(f"NOOP  {page}: already complete")
            continue

        insert_at = j
        html = html[:insert_at] + "\n  " + "\n  ".join(blocks) + "\n  " + html[insert_at:]
        open(path, "w", encoding="utf-8").write(html)

        kinds = [json.loads(b.split(">", 1)[1].rsplit("<", 1)[0])["@type"] for b in blocks]
        print(f"OK    {page}: +{', '.join(kinds)}" + (f" ({len(faqs)} FAQ)" if "FAQPage" in kinds else ""))
        changed.append(page)

    print(f"\n{len(changed)} pages updated: {', '.join(changed) if changed else 'none'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
