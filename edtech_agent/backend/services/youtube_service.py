# ============================================================
#  services/youtube_service.py
#  Fetch free tutorial videos using YouTube Data API v3
# ============================================================

import os
import httpx
from typing import List, Dict, Optional

YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY")
YOUTUBE_BASE    = "https://www.googleapis.com/youtube/v3"

# Curated free EdTech channels (always prioritize these)
EDTECH_CHANNELS = {
    "UCVhQ2NnY5Rsf6sTgo3Db0Mg": "freeCodeCamp",
    "UCs1Qdm-fMnNbW1h-jqvHLNQ": "Sentdex",
    "UCWX3ygdOPBMnKWEVjCLlhYA": "Corey Schafer",
    "UCCTVrRjP6fW0sKTDVm6J5yQ": "Programming with Mosh",
    "UCbmNph6atAoGfqLoCL_duAg": "Traversy Media",
    "UC8butISFwT-Wl7EV0hUK0BQ": "freeCodeCamp.org",
}


async def search_youtube_videos(
    query: str,
    max_results: int = 6,
    level: Optional[str] = None
) -> List[Dict]:
    """
    Search YouTube for free educational videos.
    
    Args:
        query: Search query (e.g. "Python for beginners tutorial")
        max_results: Number of videos to return
        level: beginner / intermediate / advanced
    
    Returns:
        List of video objects with title, channel, url, thumbnail, duration
    """
    if not YOUTUBE_API_KEY:
        return _mock_videos(query)

    level_suffix = f" {level} tutorial" if level else " tutorial free"
    search_query = f"{query}{level_suffix}"

    params = {
        "part": "snippet",
        "q": search_query,
        "type": "video",
        "videoCategoryId": "27",       # Education category
        "maxResults": max_results,
        "relevanceLanguage": "en",
        "videoEmbeddable": "true",
        "key": YOUTUBE_API_KEY,
        "order": "relevance",
    }

    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{YOUTUBE_BASE}/search", params=params)
        data = resp.json()

    if "items" not in data:
        return _mock_videos(query)

    video_ids = [item["id"]["videoId"] for item in data["items"] if "videoId" in item.get("id", {})]

    # Get video details (duration, views, likes)
    details = await _get_video_details(video_ids)

    videos = []
    for item in data["items"]:
        vid_id = item.get("id", {}).get("videoId")
        if not vid_id:
            continue
        snippet = item["snippet"]
        detail  = details.get(vid_id, {})
        videos.append({
            "id":          vid_id,
            "title":       snippet["title"],
            "channel":     snippet["channelTitle"],
            "description": snippet["description"][:150] + "...",
            "thumbnail":   snippet["thumbnails"]["medium"]["url"],
            "url":         f"https://www.youtube.com/watch?v={vid_id}",
            "embed_url":   f"https://www.youtube.com/embed/{vid_id}",
            "duration":    detail.get("duration", "N/A"),
            "views":       detail.get("views", "N/A"),
            "published":   snippet["publishedAt"][:10],
            "free":        True,
        })

    return videos


async def _get_video_details(video_ids: List[str]) -> Dict:
    """Fetch duration and view count for a list of video IDs."""
    if not video_ids or not YOUTUBE_API_KEY:
        return {}

    params = {
        "part":  "contentDetails,statistics",
        "id":    ",".join(video_ids),
        "key":   YOUTUBE_API_KEY,
    }

    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{YOUTUBE_BASE}/videos", params=params)
        data = resp.json()

    details = {}
    for item in data.get("items", []):
        vid_id   = item["id"]
        raw_dur  = item["contentDetails"]["duration"]     # e.g. PT1H23M45S
        views    = item["statistics"].get("viewCount", "0")
        details[vid_id] = {
            "duration": _parse_duration(raw_dur),
            "views":    f"{int(views):,}",
        }
    return details


def _parse_duration(iso: str) -> str:
    """Convert ISO 8601 duration (PT1H23M45S) to human-readable (1h 23m)."""
    import re
    h = re.search(r"(\d+)H", iso)
    m = re.search(r"(\d+)M", iso)
    s = re.search(r"(\d+)S", iso)
    parts = []
    if h: parts.append(f"{h.group(1)}h")
    if m: parts.append(f"{m.group(1)}m")
    if s and not h: parts.append(f"{s.group(1)}s")
    return " ".join(parts) or "N/A"


def _mock_videos(query: str) -> List[Dict]:
    """Return mock videos when API key is not set (for development)."""
    return [
        {
            "id":          "dQw4w9WgXcQ",
            "title":       f"{query} - Full Free Course for Beginners",
            "channel":     "freeCodeCamp.org",
            "description": f"Complete free course on {query}. Learn everything from basics to advanced.",
            "thumbnail":   "https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg",
            "url":         "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "embed_url":   "https://www.youtube.com/embed/dQw4w9WgXcQ",
            "duration":    "4h 20m",
            "views":       "2,500,000",
            "published":   "2024-01-15",
            "free":        True,
        },
        {
            "id":          "rfscVS0vtbw",
            "title":       f"Learn {query} in 2 Hours - Crash Course",
            "channel":     "Programming with Mosh",
            "description": f"Quick crash course on {query} with practical examples.",
            "thumbnail":   "https://img.youtube.com/vi/rfscVS0vtbw/mqdefault.jpg",
            "url":         "https://www.youtube.com/watch?v=rfscVS0vtbw",
            "embed_url":   "https://www.youtube.com/embed/rfscVS0vtbw",
            "duration":    "2h 05m",
            "views":       "1,200,000",
            "published":   "2024-03-10",
            "free":        True,
        },
    ]
