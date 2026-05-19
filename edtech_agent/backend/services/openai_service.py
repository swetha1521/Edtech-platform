# ============================================================
#  services/openai_service.py
#  Gemini powered EdTech AI Agent
# ============================================================

import json
import os
from typing import Dict, List

from google import genai

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
_GENAI_CLIENT = None


SYSTEM_PROMPT = """
You are EduAgent, an expert AI-powered EdTech assistant.
You help students find the best FREE learning resources: courses, videos, roadmaps, and quizzes.

Your personality:
- Friendly, encouraging, and clear
- You speak like a knowledgeable senior developer/mentor
- You always recommend FREE resources first
- You give structured, actionable responses

Your capabilities:
1. Suggest free courses (Coursera, Udemy free, freeCodeCamp, Kaggle, YouTube)
2. Recommend YouTube tutorials and playlists
3. Generate personalized learning roadmaps
4. Create quiz questions to test knowledge
5. Explain any technical concept clearly
6. Track and suggest next steps based on the user's level

Always end your response with a helpful follow-up question or suggestion.
"""


def _client() -> genai.Client:
    global _GENAI_CLIENT
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is missing. Set it in backend/.env")
    if _GENAI_CLIENT is None:
        _GENAI_CLIENT = genai.Client(api_key=GEMINI_API_KEY)
    return _GENAI_CLIENT


def _clean_json_text(text: str) -> str:
    return text.replace("```json", "").replace("```", "").strip()


def chat_with_agent(user_message: str, conversation_history: List[Dict], user_context: Dict = None) -> str:
    """Send a message to the EdTech AI agent and get a response."""
    system = SYSTEM_PROMPT
    if user_context:
        level = user_context.get("level", "beginner")
        interests = user_context.get("interests", [])
        system += f"\n\nStudent context: level={level}, interests={', '.join(interests)}"

    history_lines = []
    for msg in conversation_history[-10:]:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        label = "User" if role == "user" else "Assistant"
        history_lines.append(f"{label}: {content}")

    prompt = (
        f"{system}\n\n"
        f"Conversation so far:\n" + ("\n".join(history_lines) if history_lines else "(none)") + "\n\n"
        f"User: {user_message}\n"
        "Assistant:"
    )

    client = _client()
    response = client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
    return (response.text or "").strip()


def generate_quiz(topic: str, level: str = "beginner", num_questions: int = 5) -> Dict:
    """Generate quiz questions in JSON format."""
    prompt = f"""
Generate {num_questions} multiple-choice quiz questions about "{topic}" for a {level} level student.

Return ONLY valid JSON in this exact format:
{{
  "topic": "{topic}",
  "level": "{level}",
  "questions": [
    {{
      "id": 1,
      "question": "Question text here?",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "correct": "A",
      "explanation": "Brief explanation"
    }}
  ]
}}
"""
    client = _client()
    response = client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
    return json.loads(_clean_json_text(response.text or "{}"))


def generate_roadmap(topic: str, level: str = "beginner") -> Dict:
    """Generate a personalized learning roadmap in JSON format."""
    prompt = f"""
Create a detailed learning roadmap for "{topic}" starting from {level} level.

Return ONLY valid JSON in this format:
{{
  "topic": "{topic}",
  "level": "{level}",
  "total_weeks": 12,
  "phases": [
    {{
      "phase": 1,
      "title": "Phase name",
      "duration": "2 weeks",
      "skills": ["skill1", "skill2"],
      "resources": [
        {{"type": "course", "title": "Resource title", "platform": "Platform", "url": "https://...", "free": true}},
        {{"type": "video", "title": "Video title", "channel": "Channel", "url": "https://youtube.com/...", "free": true}}
      ],
      "project": "Mini project"
    }}
  ],
  "final_project": "Capstone project idea",
  "career_paths": ["Job role 1", "Job role 2"]
}}
"""
    client = _client()
    response = client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
    return json.loads(_clean_json_text(response.text or "{}"))


def explain_concept(concept: str, level: str = "beginner") -> str:
    """Explain a technical concept clearly with examples."""
    prompt = f"""
Explain "{concept}" to a {level} level student.

Structure:
1. Simple analogy
2. Technical explanation
3. Code example (if applicable)
4. Real-world use case
5. What to learn next
"""
    client = _client()
    response = client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
    return (response.text or "").strip()


def generate_course_from_content(file_name: str, content: str) -> Dict:
    """Generate course metadata from uploaded file content."""
    preview = (content or "")[:12000]
    prompt = f"""
You are given the content of an uploaded learning material file.

File name: {file_name}
Content preview:
{preview}

Create a course object from this material.
Return ONLY valid JSON in this exact format:
{{
  "title": "Course title",
  "description": "2-4 line summary",
  "category": "Programming",
  "level": "Beginner",
  "duration": "4 weeks",
  "platform": "User Uploaded",
  "tags": ["tag1", "tag2", "tag3"],
  "modules": [
    {{
      "module_no": 1,
      "title": "Module title",
      "objectives": ["objective 1", "objective 2"],
      "lessons": ["lesson 1", "lesson 2", "lesson 3"]
    }}
  ]
}}

Rules:
- level must be one of: Beginner, Intermediate, Advanced
- keep title under 80 characters
- tags must be concise and relevant
- return 3 to 6 modules
"""
    client = _client()
    response = client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
    return json.loads(_clean_json_text(response.text or "{}"))
