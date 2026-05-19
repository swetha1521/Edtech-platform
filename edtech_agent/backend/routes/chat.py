# ============================================================
#  routes/chat.py  –  AI Chat endpoint
# ============================================================
from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import List, Dict, Optional
from backend.services.openai_service import chat_with_agent
from backend.services.activity_service import save_chat_history

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    history: List[Dict] = []
    user_context: Optional[Dict] = {}

@router.post("/")
async def chat(req: ChatRequest, request: Request):
    reply = chat_with_agent(req.message, req.history, req.user_context)
    try:
        save_chat_history(
            message=req.message,
            reply=reply,
            history=req.history,
            user_context=req.user_context,
            ip_address=request.client.host if request.client else None,
            user_agent=request.headers.get("user-agent"),
        )
    except Exception:
        # Logging failures should not break chat responses.
        pass
    return {"reply": reply, "role": "assistant"}
