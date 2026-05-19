# ============================================================
#  EdTech Agent - FastAPI Backend
#  Run: uvicorn main:app --reload --port 8000
# ============================================================

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# Allow running this file directly: `python main.py` from `backend/`.
if __package__ is None or __package__ == "":
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))


from backend.routes.chat import router as chat_router
from backend.routes.courses import router as courses_router
from backend.routes.youtube import router as youtube_router
from backend.routes.quiz import router as quiz_router
from backend.routes.roadmap import router as roadmap_router
from backend.routes.students import router as students_router
from backend.routes.users import router as users_router

load_dotenv()

app = FastAPI(
    title="EdTech Agent API",
    description="AI-powered EdTech platform with OpenAI, YouTube & course APIs",
    version="1.0.0"
)

# ── CORS ──────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────

app.include_router(chat_router,     prefix="/api/chat",     tags=["Chat"])
app.include_router(courses_router,  prefix="/api/courses",  tags=["Courses"])
app.include_router(youtube_router,  prefix="/api/youtube",  tags=["YouTube"])
app.include_router(quiz_router,     prefix="/api/quiz",     tags=["Quiz"])
app.include_router(roadmap_router,  prefix="/api/roadmap",  tags=["Roadmap"])
app.include_router(students_router, prefix="/api/students", tags=["Students"])
app.include_router(users_router, prefix="/api/users", tags=["Users"])

@app.get("/")
def root():
    return {"message": "EdTech Agent API is running!", "version": "1.0.0"}

@app.get("/api/health")
def health():
    return {"status": "healthy", "openai": bool(os.getenv("OPENAI_API_KEY"))}
