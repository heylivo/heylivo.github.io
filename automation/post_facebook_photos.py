"""
Posts one photo post (one or more pictures with a text) to the heylivo Facebook Page, by hand via
the GitHub workflow facebook-photos.yml. The Reels have their own script (post_facebook.py).

Facebook fetches the pictures from their public URL (heylivo.com/automation/...). They are first
uploaded unpublished, then one post with all of them is created. "draft" saves the post where only
the Page admins see it (Meta Business Suite > Content > Drafts).

The same text is never published twice: the latest posts of the Page are checked first.
Reads FACEBOOK_PAGE_TOKEN from the environment. The Actions logs are public - never print the token.

Usage:
    python post_facebook_photos.py <text_file> <image_url> [<image_url> ...] [--draft]
"""

import json
import os
import sys

import requests

from post_facebook import GRAPH, PAGE_ID, token_hint


def call(method: str, path: str, token: str, **fields) -> dict:
    kind = "params" if method == "get" else "data"
    resp = getattr(requests, method)(f"{GRAPH}/{path}", **{kind: {**fields, "access_token": token}}, timeout=60)
    if not resp.ok:
        raise RuntimeError(f"{method.upper()} {path.split('?')[0]}: {resp.status_code} {resp.text}")
    return resp.json()


def same_text(a: str, b: str) -> bool:
    return " ".join(a.split()) == " ".join(b.split())


def already_posted(text: str, token: str) -> str | None:
    posts = call("get", f"{PAGE_ID}/published_posts", token, fields="id,message,permalink_url", limit=50)
    for post in posts.get("data", []):
        if same_text(post.get("message", ""), text):
            return post.get("permalink_url") or post["id"]
    return None


def post_photos(text: str, image_urls: list[str], token: str, draft: bool = False) -> str:
    for url in image_urls:
        resp = requests.head(url, allow_redirects=True, timeout=30)
        if resp.status_code != 200 or not resp.headers.get("content-type", "").startswith("image/"):
            raise RuntimeError(f"Picture not reachable: {url} ({resp.status_code})")
    if not draft:
        existing = already_posted(text, token)
        if existing:
            raise RuntimeError(f"This text is already on the Page: {existing}")

    upload = {"published": "false", **({"temporary": "true"} if draft else {})}
    photo_ids = [call("post", f"{PAGE_ID}/photos", token, url=url, **upload)["id"] for url in image_urls]
    post = {"message": text, "attached_media": json.dumps([{"media_fbid": i} for i in photo_ids])}
    if draft:
        post.update({"published": "false", "unpublished_content_type": "DRAFT"})
    post_id = call("post", f"{PAGE_ID}/feed", token, **post)["id"]
    if draft:
        print(f"Facebook: draft saved, post_id={post_id} (only visible in Meta Business Suite)")
        return post_id

    # Is it really there, with the whole text and every picture?
    print(f"Facebook: published, post_id={post_id}")
    seen = call("get", post_id, token, fields="message,is_published,permalink_url,attachments{subattachments.limit(20){type},type}")
    found = seen.get("attachments", {}).get("data", [{}])[0]
    pictures = len(found.get("subattachments", {}).get("data", [])) or (1 if found else 0)
    print(f"Address: {seen.get('permalink_url')}")
    print(f"Text complete: {same_text(seen.get('message', ''), text)}, pictures: {pictures} of {len(image_urls)}")
    return post_id


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--draft"]
    if len(args) < 2:
        print("Usage: python post_facebook_photos.py <text_file> <image_url> [<image_url> ...] [--draft]")
        sys.exit(1)
    page_token = os.environ.get("FACEBOOK_PAGE_TOKEN", "")
    if not page_token:
        print("No FACEBOOK_PAGE_TOKEN - nothing posted to Facebook.")
        sys.exit(1)
    with open(args[0], encoding="utf-8") as f:
        post_text = f.read().strip()
    try:
        post_photos(post_text, args[1:], page_token, draft="--draft" in sys.argv[1:])
    except Exception as error:
        print(f"Facebook post failed: {str(error).replace(page_token, '***')}")
        print(token_hint(page_token))
        sys.exit(1)
