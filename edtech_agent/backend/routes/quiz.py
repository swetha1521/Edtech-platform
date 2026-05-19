# ============================================================
#  routes/quiz.py  –  AI-generated quiz API
# ============================================================
from fastapi import APIRouter, Query, Request
from backend.services.openai_service import generate_quiz
from backend.services.activity_service import save_quiz_attempt

router = APIRouter()

@router.get("/generate")
async def quiz(
    request:  Request,
    topic:    str = Query(...),
    level:    str = Query("beginner"),
    questions:int = Query(5)
):
    result = generate_quiz(topic, level, questions)
    try:
        save_quiz_attempt(
            topic=topic,
            level=level,
            questions_requested=questions,
            quiz_result=result,
            ip_address=request.client.host if request.client else None,
            user_agent=request.headers.get("user-agent"),
        )
    except Exception:
        pass
    return result
