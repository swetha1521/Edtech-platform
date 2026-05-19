# ============================================================
#  routes/roadmap.py  –  AI-generated learning roadmap API
# ============================================================
from fastapi import APIRouter, Query, Request
from backend.services.openai_service import generate_roadmap
from backend.services.activity_service import save_roadmap_generation

router = APIRouter()

@router.get("/generate")
async def roadmap(
    request: Request,
    topic: str = Query(...),
    level: str = Query("beginner")
):
    result = generate_roadmap(topic, level)
    try:
        save_roadmap_generation(
            topic=topic,
            level=level,
            roadmap_result=result,
            ip_address=request.client.host if request.client else None,
            user_agent=request.headers.get("user-agent"),
        )
    except Exception:
        pass
    return result
