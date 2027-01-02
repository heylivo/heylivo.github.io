"""
Posts a Reel through Buffer (buffer.com, Free plan) to the heylivo Facebook Page, TikTok @heylivo or YouTube @heylivoapp.
Since 02.01.2027: Meta has restricted our own app, and TikTok has not approved one for us. Buffer may
publish to both; the channels were connected by the owner in Buffer. Instagram is NOT posted here.

Buffer downloads the video from its public URL (heylivo.com/automation/...), then the post goes out at once.
Docs: https://developers.buffer.com/llms-full.txt

Reads BUFFER_API_KEY from the environment (scopes: posts, assets and account, read and write).
Without it nothing happens. A failure is only printed - it never stops the Instagram post.
The Actions logs are public: only ids, states and links of the posts are printed.

Manual run (GitHub workflow buffer-post.yml):
    python post_buffer.py kanaele                                          shows which channels are connected
    python post_buffer.py loeschen <post_id>                               deletes a draft
    python post_buffer.py <facebook|tiktok|youtube> <public_mp4_url> <text_file> [cover_ms] [entwurf]

YouTube needs a title: promo/youtube.json (file name -> title). Videos without an entry there do not go to YouTube
(the comics 01-20 are scheduled in YouTube Studio).
"""

import json
import os
import sys
import time
from pathlib import Path

import requests

API = "https://api.buffer.com"
UPLOAD_URL = "https://uploads.buffer.com/uploads/url"
YOUTUBE_TITLES = Path(__file__).resolve().parent / "promo" / "youtube.json"


def headers() -> dict:
    return {"Authorization": f"Bearer {os.environ['BUFFER_API_KEY'].strip()}", "Content-Type": "application/json"}


def query(text: str, variables: dict | None = None) -> dict:
    resp = requests.post(API, headers=headers(), json={"query": text, "variables": variables or {}}, timeout=60)
    try:
        body = resp.json()
    except ValueError:
        body = {}
    if not resp.ok or body.get("errors"):
        messages = "; ".join(e.get("message", "") for e in body.get("errors", []))
        raise RuntimeError(f"Buffer API {resp.status_code}: {messages or 'no details'}")
    return body["data"]


def channels() -> list:
    found = []
    for org in query("query { account { organizations { id } } }")["account"]["organizations"]:
        data = query(
            "query C($id: OrganizationId!) { channels(input: { organizationId: $id }) "
            "{ id service type isDisconnected isLocked isQueuePaused } }",
            {"id": org["id"]},
        )
        found += [dict(c, organizationId=org["id"]) for c in data["channels"]]
    return found


def channel_for(service: str) -> dict:
    for channel in channels():
        if channel["service"] == service:
            if channel["isDisconnected"] or channel["isLocked"]:
                raise RuntimeError(f"{service} has to be connected again in Buffer.")
            return channel
    raise RuntimeError(f"{service} is not connected in Buffer.")


def upload(video_url: str, organization_id: str) -> str:
    resp = requests.post(
        UPLOAD_URL,
        headers={**headers(), "Prefer": "wait=50"},
        json={"url": video_url, "metadata": {"filename": video_url.rsplit("/", 1)[-1], "organizationId": organization_id}},
        timeout=90,
    )
    if resp.status_code not in (200, 201, 202):
        raise RuntimeError(f"Buffer upload {resp.status_code}: {resp.text[:300]}")
    asset = resp.json()
    for _ in range(30):
        if asset.get("status") == "ready":
            return asset["id"]
        if asset.get("status") not in ("processing", None):
            break
        time.sleep(10)
        asset = query_asset(asset["id"], organization_id)
    raise RuntimeError(f"Buffer could not read the video (state {asset.get('status')}).")


def query_asset(asset_id: str, organization_id: str) -> dict:
    data = query(
        "query A($input: AssetsInput!) { assets(input: $input) { edges { node { id status } } } }",
        {"input": {"organizationId": organization_id, "ids": [asset_id]}},
    )
    edges = data["assets"]["edges"]
    return edges[0]["node"] if edges else {"id": asset_id, "status": "processing"}


def wait_until_sent(post_id: str, timeout: int = 420) -> dict:
    post: dict = {}
    for _ in range(timeout // 15):
        post = query(
            "query P($id: PostId!) { post(input: { id: $id }) { status externalLink error { message } } }", {"id": post_id}
        )["post"]
        if post["status"] in ("sent", "error"):
            break
        time.sleep(15)
    return post


def youtube_title(file_name: str) -> str | None:
    return json.loads(YOUTUBE_TITLES.read_text(encoding="utf-8")).get(file_name)


def post_video(service: str, video_url: str, text: str, cover_ms: int = 0, ai: bool = True, draft: bool = False) -> str | None:
    if not os.environ.get("BUFFER_API_KEY", "").strip():
        print(f"No BUFFER_API_KEY - nothing posted to {service}.")
        return None
    try:
        channel = channel_for(service)
        video: dict = {"id": upload(video_url, channel["organizationId"])}
        if service == "tiktok":
            if cover_ms:
                video["metadata"] = {"thumbnailOffset": cover_ms}
            # Our own product: TikTok wants it disclosed ("Promotional content")
            metadata = {"tiktok": {"isAiGenerated": ai, "isBrandOrganic": True}}
        elif service == "youtube":
            title = youtube_title(video_url.rsplit("/", 1)[-1])
            if not title:
                raise RuntimeError("no title in promo/youtube.json")
            # Category 23 = Comedy
            metadata = {"youtube": {"title": title, "categoryId": "23", "type": "short", "privacy": "public", "madeForKids": False, "isAiGenerated": ai}}
        else:
            metadata = {"facebook": {"type": "reel"}}
        result = query(
            "mutation M($input: CreatePostInput!) { createPost(input: $input) { __typename "
            "... on PostActionSuccess { post { id status } } ... on MutationError { message } } }",
            {
                "input": {
                    "channelId": channel["id"],
                    "text": text,
                    "schedulingType": "automatic",
                    "mode": "shareNow",
                    "saveToDraft": draft,
                    "assets": [{"video": video}],
                    "metadata": metadata,
                }
            },
        )["createPost"]
        if not result.get("post"):
            raise RuntimeError(result.get("message", "no post created"))
        post_id = result["post"]["id"]
        if draft:
            print(f"Buffer: draft for {service} saved, id={post_id}")
            return post_id
        post = wait_until_sent(post_id)
        if post.get("status") == "error":
            raise RuntimeError((post.get("error") or {}).get("message", "publishing failed"))
        print(f"Buffer: {service} {video_url} id={post_id} status={post.get('status')} {post.get('externalLink') or ''}")
        return post_id
    except Exception as error:
        print(f"Buffer post to {service} failed (Instagram is not affected): {error}")
        return None


if __name__ == "__main__":
    args = sys.argv[1:]
    if args == ["kanaele"]:
        if not os.environ.get("BUFFER_API_KEY", "").strip():
            sys.exit("BUFFER_API_KEY is empty.")
        for c in channels():
            print(f"{c['service']} ({c['type']}): getrennt={c['isDisconnected']} gesperrt={c['isLocked']} angehalten={c['isQueuePaused']}")
        sys.exit(0)
    if len(args) == 2 and args[0] == "loeschen":
        # Only drafts, never something already published
        status = query("query P($id: PostId!) { post(input: { id: $id }) { status } }", {"id": args[1]})["post"]["status"]
        if status != "draft":
            sys.exit(f"Not a draft ({status}) - nothing deleted.")
        result = query(
            "mutation D($id: PostId!) { deletePost(input: { id: $id }) { __typename ... on MutationError { message } } }", {"id": args[1]}
        )["deletePost"]
        print("Buffer: " + result["__typename"], result.get("message", ""))
        sys.exit(0 if "message" not in result else 1)
    if len(args) < 3 or args[0] not in ("facebook", "tiktok", "youtube"):
        sys.exit("Usage: python post_buffer.py <facebook|tiktok|youtube> <public_mp4_url> <text_file> [cover_ms] [entwurf]")
    with open(args[2], encoding="utf-8") as f:
        caption = f.read().strip()
    cover = next((int(a) for a in args[3:] if a.isdigit()), 0)
    if not post_video(args[0], args[1], caption, cover, draft="entwurf" in args[3:]):
        sys.exit(1)
