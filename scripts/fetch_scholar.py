"""Fetch Google Scholar profile statistics into assets/data/scholar.json.

Run daily by .github/workflows/scholar.yml. Google Scholar has no API and sometimes
blocks automated requests; when a fetch fails or looks wrong, the previous file is
kept so the site never shows empty or broken numbers.
"""
import json
import os
import re
import sys
import time
import urllib.request
from datetime import datetime, timezone

from bs4 import BeautifulSoup

USER = os.environ.get("SCHOLAR_USER", "ahEc590AAAAJ")
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "data", "scholar.json")
PROFILE = f"https://scholar.google.com/citations?user={USER}&hl=en"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/128.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
}


def get(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read()


def to_int(text):
    digits = re.sub(r"[^\d]", "", text or "")
    return int(digits) if digits else 0


def parse_profile(html):
    soup = BeautifulSoup(html, "html.parser")
    table = soup.find("table", id="gsc_rsb_st")
    if table is None:
        raise ValueError("citation table not found (blocked or layout changed)")
    cells = [to_int(td.text) for td in table.find_all("td", class_="gsc_rsb_std")]
    if len(cells) < 6:
        raise ValueError("unexpected citation table")
    since_header = table.find_all("th", class_="gsc_rsb_sth")
    since_year = to_int(since_header[-1].text) if since_header else None

    years = [to_int(y.text) for y in soup.find_all("span", class_="gsc_g_t")]
    per_year = {str(y): 0 for y in years}
    for bar in soup.find_all("a", class_="gsc_g_a"):
        z = re.search(r"z-index:\s*(\d+)", bar.get("style", ""))
        value = bar.find("span", class_="gsc_g_al")
        if z and value and int(z.group(1)) <= len(years):
            per_year[str(years[-int(z.group(1))])] = to_int(value.text)

    return {
        "citations": {"all": cells[0], "since": cells[1], "since_year": since_year},
        "h_index": {"all": cells[2], "since": cells[3]},
        "i10_index": {"all": cells[4], "since": cells[5]},
        "cites_per_year": per_year,
    }


def parse_papers(html):
    soup = BeautifulSoup(html, "html.parser")
    papers = []
    for row in soup.find_all("tr", class_="gsc_a_tr"):
        link = row.find("a", class_="gsc_a_at")
        if link is None:
            continue
        cites = row.find("a", class_="gsc_a_ac")
        year = row.find("span", class_="gsc_a_h")
        papers.append({
            "title": " ".join(link.text.split()),
            "citations": to_int(cites.text if cites else ""),
            "year": to_int(year.text if year else "") or None,
            "url": "https://scholar.google.com" + link.get("href", "") if link.get("href") else None,
        })
    return papers


def fetch():
    # The stats and paper list are available in one response for small profiles.
    page = get(PROFILE + "&pagesize=100")
    profile = parse_profile(page)
    papers = parse_papers(page)
    if not papers or not any(p["url"] and f"user={USER}" in p["url"] for p in papers):
        raise ValueError("missing publications or unexpected profile")
    while len(papers) % 100 == 0 and len(papers) < 400:
        time.sleep(3)
        more = parse_papers(get(PROFILE + f"&cstart={len(papers)}&pagesize=100"))
        if not more:
            break
        papers.extend(more)
    profile["papers"] = papers
    return profile


def main():
    previous = None
    if os.path.exists(OUT):
        with open(OUT, encoding="utf-8") as fh:
            previous = json.load(fh)

    try:
        data = fetch()
    except Exception as exc:
        print(f"Scholar fetch failed, keeping previous data: {exc}")
        return 0

    total = data["citations"]["all"]
    if total <= 0 or (previous and total < 0.7 * previous["citations"]["all"]):
        print(f"Implausible citation total {total}, keeping previous data")
        return 0

    data["source"] = f"https://scholar.google.com/citations?user={USER}"
    if previous and {k: v for k, v in previous.items() if k != "updated_at"} == data:
        print("No change since last update")
        return 0
    data["updated_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    print(f"citations={total} h={data['h_index']['all']} papers={len(data['papers'])}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
