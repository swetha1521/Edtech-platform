from datetime import datetime, timezone
import os
from typing import Any, Dict, List, Optional

from pymongo import MongoClient

MONGO_URL = os.getenv("DATABASE_URL", "mongodb://localhost:27017/edtechDB")
client = MongoClient(MONGO_URL)
db = client.get_database()

chat_collection = db["ChatHistory"]
quiz_collection = db["QuizAttempts"]
roadmap_collection = db["RoadmapHistory"]
video_search_collection = db["VideoSearchHistory"]


def _now() -> datetime:
    return datetime.now(timezone.utc)


def save_chat_history(
    message: str,
    reply: str,
    history: Optional[List[Dict[str, Any]]] = None,
    user_context: Optional[Dict[str, Any]] = None,
    ip_address: Optional[str] = None,
    user_agent: Optional[str] = None,
) -> None:
    chat_collection.insert_one(
        {
            "message": message,
            "reply": reply,
            "history": history or [],
            "user_context": user_context or {},
            "ip_address": ip_address,
            "user_agent": user_agent,
            "created_at": _now(),
        }
    )


def save_quiz_attempt(
    topic: str,
    level: str,
    questions_requested: int,
    quiz_result: Dict[str, Any],
    ip_address: Optional[str] = None,
    user_agent: Optional[str] = None,
) -> None:
    quiz_collection.insert_one(
        {
            "topic": topic,
            "level": level,
            "questions_requested": questions_requested,
            "quiz_result": quiz_result,
            "ip_address": ip_address,
            "user_agent": user_agent,
            "created_at": _now(),
        }
    )


def save_roadmap_generation(
    topic: str,
    level: str,
    roadmap_result: Dict[str, Any],
    ip_address: Optional[str] = None,
    user_agent: Optional[str] = None,
) -> None:
    roadmap_collection.insert_one(
        {
            "topic": topic,
            "level": level,
            "roadmap_result": roadmap_result,
            "ip_address": ip_address,
            "user_agent": user_agent,
            "created_at": _now(),
        }
    )


def save_video_search(
    query: str,
    level: Optional[str],
    limit: int,
    videos: List[Dict[str, Any]],
    ip_address: Optional[str] = None,
    user_agent: Optional[str] = None,
) -> None:
    video_search_collection.insert_one(
        {
            "query": query,
            "level": level,
            "limit": limit,
            "result_count": len(videos),
            "videos": videos,
            "ip_address": ip_address,
            "user_agent": user_agent,
            "created_at": _now(),
        }
    )
