# ============================================================
#  routes/youtube.py  –  YouTube video search API
# ============================================================
from fastapi import APIRouter, Query, Request
from typing import Optional
from backend.services.youtube_service import search_youtube_videos
from backend.services.activity_service import save_video_search

router = APIRouter()

@router.get("/search")
async def search_videos(
    request: Request,
    q:       str           = Query(..., description="Search query"),
    level:   Optional[str] = Query(None),
    limit:   int           = Query(6)
):
    videos = await search_youtube_videos(q, max_results=limit, level=level)
    try:
        save_video_search(
            query=q,
            level=level,
            limit=limit,
            videos=videos,
            ip_address=request.client.host if request.client else None,
            user_agent=request.headers.get("user-agent"),
        )
    except Exception:
        pass
    return {"videos": videos, "total": len(videos)}
