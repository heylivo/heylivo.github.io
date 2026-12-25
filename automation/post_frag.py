"""
Posts the images listed in frag/frag.csv ("what Frag Livo can do") to the heylivo Instagram
account: per run the newest row whose date has come (Europe/Berlin) and that has nothing in
"Gepostet" yet. The media id is written back, the workflow commits it, so nothing is posted
twice. Older rows that were left over are marked "ausgelassen <date>".

To stop the series, delete the open rows: the normal daily post then runs on those days again.
Images and texts: frag/bauen.mjs and frag/texte.json. Instagram only, no Facebook.

Reads INSTAGRAM_USER_ID and INSTAGRAM_ACCESS_TOKEN from the environment.

Usage:
    python post_frag.py             # post what is due
    python post_frag.py 2026-12-27  # only show what would be posted on that date
"""

import csv
import os
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

FRAG_CSV = Path(__file__).resolve().parent / "frag" / "frag.csv"
IMAGE_BASE = "https://heylivo.com/automation/frag/"
FIELDS = ["Datum", "Bild", "Text", "Gepostet"]


def pick(rows: list[dict], today: str) -> dict | None:
    due = sorted((r for r in rows if r["Datum"] <= today and not r["Gepostet"].strip()), key=lambda r: r["Datum"])
    for old in due[:-1]:
        old["Gepostet"] = f"ausgelassen {today}"
    return due[-1] if due else None


if __name__ == "__main__":
    only_show = len(sys.argv) > 1
    today = sys.argv[1] if only_show else datetime.now(ZoneInfo("Europe/Berlin")).date().isoformat()
    with open(FRAG_CSV, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    row = pick(rows, today)
    if not row:
        print(f"Nothing due on {today}.")
        sys.exit(0)
    if not (FRAG_CSV.parent / row["Bild"]).exists():
        sys.exit(f"Image is missing: {row['Bild']}")
    if only_show:
        print(f"{today}: {row['Bild']} (planned {row['Datum']}), {len(row['Text'])} characters")
        sys.exit(0)

    from post_instagram import create_container, publish, wait_until_ready
    from post_promo import wait_for_url

    ig_user_id = os.environ["INSTAGRAM_USER_ID"]
    token = os.environ["INSTAGRAM_ACCESS_TOKEN"]
    wait_for_url(IMAGE_BASE + row["Bild"])
    container_id = create_container(ig_user_id, token, IMAGE_BASE + row["Bild"], row["Text"])
    wait_until_ready(container_id, token)
    row["Gepostet"] = publish(ig_user_id, token, container_id)
    with open(FRAG_CSV, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS, quoting=csv.QUOTE_ALL, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print(f"Published {row['Bild']}. media_id={row['Gepostet']}")
