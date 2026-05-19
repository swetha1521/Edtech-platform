# ============================================================
#  services/courses_service.py
#  Free course data from curated sources + RapidAPI
# ============================================================

import os
import io
import zipfile
import re
from typing import List, Dict, Optional
from datetime import datetime, timezone
from pymongo import MongoClient
from bson import ObjectId
from backend.services.openai_service import generate_course_from_content
from backend.services.youtube_service import search_youtube_videos

RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY", "")
MONGO_URL = os.getenv("DATABASE_URL", "mongodb://localhost:27017/edtechDB")

client = MongoClient(MONGO_URL)
db = client.get_database()
user_courses_collection = db["UserCourses"]

TEXT_EXTENSIONS = {
    ".txt", ".md", ".json", ".csv", ".tsv", ".yaml", ".yml",
    ".py", ".js", ".ts", ".jsx", ".tsx", ".html", ".css", ".java",
    ".c", ".cpp", ".h", ".hpp", ".go", ".rs", ".ipynb", ".sql", ".xml"
}

PDF_EXTENSIONS = {".pdf"}
DOCX_EXTENSIONS = {".docx"}
PPTX_EXTENSIONS = {".pptx"}
MEDIA_EXTENSIONS = {
    ".mp4", ".mov", ".avi", ".mkv", ".webm",
    ".mp3", ".wav", ".m4a", ".aac", ".flac",
    ".png", ".jpg", ".jpeg", ".gif", ".webp"
}

# ── Curated free courses database ────────────────────────────
FREE_COURSES: List[Dict] = [
    # Python
    {"id":1,  "title":"Python for Everybody",             "platform":"Coursera",      "category":"Programming",    "level":"Beginner",     "duration":"7 weeks",  "rating":4.8, "enrolled":1500000, "url":"https://www.coursera.org/specializations/python",            "thumbnail":"https://img-c.udemycdn.com/course/480x270/567828_67d0.jpg",         "tags":["python","beginner","scripting","coding"],              "free":True, "certificate":True},
    {"id":2,  "title":"CS50: Intro to Computer Science",  "platform":"edX/Harvard",   "category":"Programming",    "level":"Beginner",     "duration":"12 weeks", "rating":4.9, "enrolled":3000000, "url":"https://cs50.harvard.edu/x",                                 "thumbnail":"https://img-c.udemycdn.com/course/480x270/2196488_8fc7_10.jpg",     "tags":["computer science","programming","c","python","beginner"],"free":True, "certificate":True},
    # ML / AI
    {"id":3,  "title":"Machine Learning Specialization",  "platform":"Coursera",      "category":"ML/AI",          "level":"Intermediate", "duration":"3 months", "rating":4.9, "enrolled":800000,  "url":"https://www.coursera.org/specializations/machine-learning-introduction", "thumbnail":"https://img-c.udemycdn.com/course/480x270/950390_270f_3.jpg","tags":["machine learning","ml","sklearn","ai","algorithms"],   "free":True, "certificate":True},
    {"id":4,  "title":"Fast.ai Practical Deep Learning", "platform":"fast.ai",       "category":"Deep Learning",  "level":"Intermediate", "duration":"8 weeks",  "rating":4.8, "enrolled":200000,  "url":"https://course.fast.ai",                                    "thumbnail":"https://img-c.udemycdn.com/course/480x270/1151962_4521_7.jpg",      "tags":["deep learning","fastai","pytorch","cnn","practical"],  "free":True, "certificate":False},
    # TensorFlow / PyTorch
    {"id":5,  "title":"Deep Learning with TensorFlow",   "platform":"TensorFlow.org","category":"Deep Learning",  "level":"Advanced",     "duration":"8 weeks",  "rating":4.7, "enrolled":500000,  "url":"https://www.tensorflow.org/tutorials",                      "thumbnail":"https://img-c.udemycdn.com/course/480x270/2741532_3f7e.jpg",        "tags":["tensorflow","keras","neural network","deep learning"], "free":True, "certificate":False},
    {"id":6,  "title":"PyTorch Deep Learning Bootcamp",  "platform":"YouTube/fCC",   "category":"Deep Learning",  "level":"Advanced",     "duration":"10 weeks", "rating":4.8, "enrolled":320000,  "url":"https://www.youtube.com/watch?v=V_xro1bcAuA",               "thumbnail":"https://img.youtube.com/vi/V_xro1bcAuA/mqdefault.jpg",             "tags":["pytorch","torch","neural","deep learning","autograd"], "free":True, "certificate":False},
    # Data Science
    {"id":7,  "title":"Data Science with Python",        "platform":"Kaggle",        "category":"Data Science",   "level":"Beginner",     "duration":"5 weeks",  "rating":4.7, "enrolled":400000,  "url":"https://www.kaggle.com/learn/python",                       "thumbnail":"https://img-c.udemycdn.com/course/480x270/1490814_bfc7.jpg",        "tags":["data science","pandas","numpy","kaggle","eda"],        "free":True, "certificate":True},
    {"id":8,  "title":"Google Data Analytics",           "platform":"Coursera",      "category":"Data Science",   "level":"Beginner",     "duration":"6 months", "rating":4.8, "enrolled":900000,  "url":"https://www.coursera.org/professional-certificates/google-data-analytics","thumbnail":"https://img-c.udemycdn.com/course/480x270/3702428_a0fc_2.jpg","tags":["data analytics","sql","tableau","excel","google"],     "free":True, "certificate":True},
    # Web Dev
    {"id":9,  "title":"The Odin Project (Full Stack)",   "platform":"theodinproject","category":"Web Dev",         "level":"Beginner",     "duration":"12 months","rating":4.9, "enrolled":700000,  "url":"https://www.theodinproject.com",                            "thumbnail":"https://img-c.udemycdn.com/course/480x270/625204_436a_3.jpg",       "tags":["web development","html","css","javascript","fullstack"],"free":True, "certificate":False},
    {"id":10, "title":"freeCodeCamp Full Stack Dev",     "platform":"freeCodeCamp",  "category":"Web Dev",         "level":"Beginner",     "duration":"6 months", "rating":4.8, "enrolled":1200000, "url":"https://www.freecodecamp.org",                              "thumbnail":"https://img-c.udemycdn.com/course/480x270/1029422_8a3d.jpg",        "tags":["web","html","css","javascript","react","nodejs"],      "free":True, "certificate":True},
    # NLP
    {"id":11, "title":"HuggingFace NLP Course",          "platform":"HuggingFace",   "category":"NLP",             "level":"Intermediate", "duration":"6 weeks",  "rating":4.8, "enrolled":250000,  "url":"https://huggingface.co/learn/nlp-course",                   "thumbnail":"https://img-c.udemycdn.com/course/480x270/2827898_b57a.jpg",        "tags":["nlp","transformers","bert","huggingface","text"],      "free":True, "certificate":False},
    # Computer Vision
    {"id":12, "title":"Computer Vision with OpenCV",     "platform":"YouTube/OpenCV","category":"Computer Vision", "level":"Intermediate", "duration":"6 weeks",  "rating":4.7, "enrolled":180000,  "url":"https://www.youtube.com/watch?v=oXlwWbU8l2o",               "thumbnail":"https://img.youtube.com/vi/oXlwWbU8l2o/mqdefault.jpg",             "tags":["computer vision","opencv","image","detection","cnn"],  "free":True, "certificate":False},
    # SQL / Database
    {"id":13, "title":"SQL for Data Science",            "platform":"Coursera/UC Davis","category":"Database",     "level":"Beginner",     "duration":"4 weeks",  "rating":4.6, "enrolled":350000,  "url":"https://www.coursera.org/learn/sql-for-data-science",       "thumbnail":"https://img-c.udemycdn.com/course/480x270/874412_a5be_2.jpg",       "tags":["sql","database","mysql","postgresql","queries"],        "free":True, "certificate":True},
    # DevOps
    {"id":14, "title":"Docker & Kubernetes for Beginners","platform":"YouTube/fCC",  "category":"DevOps",          "level":"Beginner",     "duration":"5 weeks",  "rating":4.7, "enrolled":220000,  "url":"https://www.youtube.com/watch?v=kTp5xMTvXTQ",               "thumbnail":"https://img.youtube.com/vi/kTp5xMTvXTQ/mqdefault.jpg",             "tags":["docker","kubernetes","devops","containers","mlops"],   "free":True, "certificate":False},
    # Gen AI
    {"id":15, "title":"Generative AI for Everyone",      "platform":"Coursera",      "category":"Generative AI",   "level":"Beginner",     "duration":"3 weeks",  "rating":4.7, "enrolled":400000,  "url":"https://www.coursera.org/learn/generative-ai-for-everyone", "thumbnail":"https://img-c.udemycdn.com/course/480x270/5124030_1e19_3.jpg",      "tags":["generative ai","chatgpt","llm","prompt engineering"],  "free":True, "certificate":True},
]


def _serialize_user_course(course: Dict) -> Dict:
    modules = _normalize_modules(course.get("modules") or [])
    if not modules:
        title = str(course.get("title") or "Uploaded Course").strip()
        tags = [str(t).strip() for t in (course.get("tags") or []) if str(t).strip()]
        modules = _fallback_modules(title, tags)

    return {
        "id": str(course.get("_id")),
        "title": course.get("title"),
        "platform": course.get("platform", "User Submitted"),
        "category": course.get("category", "General"),
        "level": course.get("level", "Beginner"),
        "duration": course.get("duration", "Self-paced"),
        "rating": course.get("rating", 0),
        "enrolled": course.get("enrolled", 0),
        "url": course.get("url", ""),
        "thumbnail": course.get("thumbnail", ""),
        "tags": course.get("tags", []),
        "free": bool(course.get("free", True)),
        "certificate": bool(course.get("certificate", False)),
        "description": course.get("description", "") or "Course generated from uploaded material.",
        "modules": modules,
        "recommended_videos": course.get("recommended_videos", []),
        "created_by": course.get("created_by", {}),
        "source": "user",
        "created_at": course.get("created_at"),
    }


def _normalize_modules(modules: List[Dict]) -> List[Dict]:
    normalized: List[Dict] = []
    for i, module in enumerate(modules or [], start=1):
        if not isinstance(module, dict):
            continue

        title = str(module.get("title", "")).strip() or f"Module {i}"
        objectives = [str(x).strip() for x in (module.get("objectives") or []) if str(x).strip()]
        lessons = [str(x).strip() for x in (module.get("lessons") or []) if str(x).strip()]

        normalized.append({
            "module_no": int(module.get("module_no", i) or i),
            "title": title,
            "objectives": objectives[:5],
            "lessons": lessons[:8],
        })

    return normalized[:8]


def _fallback_modules(title: str, tags: List[str]) -> List[Dict]:
    primary = tags[0] if tags else title
    return [
        {
            "module_no": 1,
            "title": f"Foundations of {primary}",
            "objectives": ["Understand core concepts", "Set up learning environment"],
            "lessons": ["Introduction", "Core terminology", "Hands-on setup"],
        },
        {
            "module_no": 2,
            "title": f"Applied {primary}",
            "objectives": ["Implement practical workflows", "Build confidence with exercises"],
            "lessons": ["Guided practice", "Mini assignments", "Common mistakes"],
        },
        {
            "module_no": 3,
            "title": "Project and Next Steps",
            "objectives": ["Complete a mini project", "Plan advanced learning path"],
            "lessons": ["Project walkthrough", "Evaluation checklist", "Next roadmap"],
        },
    ]


def _get_user_courses(level: Optional[str] = None, category: Optional[str] = None) -> List[Dict]:
    query = {}
    if level:
        query["level"] = {"$regex": f"^{level}$", "$options": "i"}
    if category:
        query["category"] = {"$regex": category, "$options": "i"}
    return [_serialize_user_course(c) for c in user_courses_collection.find(query).sort("created_at", -1)]


def create_course(course_data: Dict) -> Dict:
    title = str(course_data.get("title", "")).strip()
    if not title:
        raise ValueError("Course title is required")

    payload = {
        "title": title,
        "description": str(course_data.get("description", "")).strip(),
        "modules": _normalize_modules(course_data.get("modules") or []),
        "recommended_videos": course_data.get("recommended_videos", []) if isinstance(course_data.get("recommended_videos", []), list) else [],
        "platform": str(course_data.get("platform", "User Submitted")).strip() or "User Submitted",
        "category": str(course_data.get("category", "General")).strip() or "General",
        "level": str(course_data.get("level", "Beginner")).strip() or "Beginner",
        "duration": str(course_data.get("duration", "Self-paced")).strip() or "Self-paced",
        "url": str(course_data.get("url", "")).strip(),
        "thumbnail": str(course_data.get("thumbnail", "")).strip(),
        "tags": [str(t).strip() for t in (course_data.get("tags") or []) if str(t).strip()],
        "free": bool(course_data.get("free", True)),
        "certificate": bool(course_data.get("certificate", False)),
        "rating": float(course_data.get("rating", 0) or 0),
        "enrolled": int(course_data.get("enrolled", 0) or 0),
        "created_by": {
            "user_id": course_data.get("user_id"),
            "email": course_data.get("email"),
            "name": course_data.get("name"),
        },
        "source_file": course_data.get("source_file") if isinstance(course_data.get("source_file"), dict) else None,
        "source_text_excerpt": str(course_data.get("source_text_excerpt", "")).strip()[:20000],
        "created_at": datetime.now(timezone.utc),
    }

    result = user_courses_collection.insert_one(payload)
    created = user_courses_collection.find_one({"_id": result.inserted_id})
    return _serialize_user_course(created)


def _extract_text_from_pdf(data: bytes) -> str:
    text = ""
    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(data))
        pages = []
        for page in reader.pages[:20]:
            pages.append(page.extract_text() or "")
        text = "\n".join(pages)
    except Exception:
        text = ""

    if len(text.strip()) >= 80:
        return text

    # Fallback for PDFs where parser support is unavailable or weak.
    # This heuristic extracts visible string fragments from PDF streams.
    try:
        raw = data.decode("latin-1", errors="ignore")
        candidates = re.findall(r"\(([^\)]{3,400})\)", raw)
        cleaned = []
        for chunk in candidates:
            c = chunk.replace("\\n", " ").replace("\\r", " ").strip()
            if re.search(r"[A-Za-z]", c):
                cleaned.append(c)
        if cleaned:
            return " ".join(cleaned)
    except Exception:
        pass

    return ""


def _modules_from_extracted_text(text: str, title: str) -> List[Dict]:
    words = [w for w in re.split(r"\s+", text or "") if w]
    if len(words) < 120:
        return []

    chunk_size = max(120, min(220, len(words) // 4))
    chunks = [words[i:i + chunk_size] for i in range(0, min(len(words), 900), chunk_size)]

    modules: List[Dict] = []
    for idx, chunk in enumerate(chunks[:5], start=1):
        sample = " ".join(chunk[:40])
        key_terms = [t for t in re.findall(r"[A-Za-z][A-Za-z0-9+#.-]{3,}", sample)][:3]
        label = " / ".join(key_terms) if key_terms else f"Core Concepts {idx}"
        modules.append({
            "module_no": idx,
            "title": f"{title} - {label}",
            "objectives": [
                f"Understand concepts covered in module {idx}",
                "Apply the ideas through examples",
            ],
            "lessons": [
                f"Lesson 1: {label}",
                "Lesson 2: Worked examples",
                "Lesson 3: Practice and recap",
            ],
        })

    return modules


def _extract_text_from_office_xml(data: bytes, internal_path: str) -> str:
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as zf:
            raw = zf.read(internal_path).decode("utf-8", errors="ignore")
        text = re.sub(r"<[^>]+>", " ", raw)
        return text
    except Exception:
        return ""


def _build_fallback_content(filename: str) -> str:
    stem = os.path.splitext(filename or "uploaded_file")[0]
    topic = re.sub(r"[_\-.]+", " ", stem).strip() or "uploaded material"
    return (
        f"This uploaded file appears to be media or non-text content. "
        f"Generate a practical beginner-friendly course around: {topic}. "
        f"Include modules, outcomes, and project ideas."
    )


def extract_text_from_file_bytes(filename: str, data: bytes) -> str:
    ext = os.path.splitext((filename or "").lower())[1]

    if ext in PDF_EXTENSIONS:
        text = _extract_text_from_pdf(data)
    elif ext in DOCX_EXTENSIONS:
        text = _extract_text_from_office_xml(data, "word/document.xml")
    elif ext in PPTX_EXTENSIONS:
        text = _extract_text_from_office_xml(data, "ppt/slides/slide1.xml")
    elif ext in TEXT_EXTENSIONS:
        text = data.decode("utf-8", errors="ignore")
    else:
        text = data.decode("utf-8", errors="ignore")

    if len((text or "").strip()) < 40 and ext in MEDIA_EXTENSIONS:
        text = _build_fallback_content(filename)

    text = text.replace("\x00", " ")
    text = re.sub(r"\s+", " ", text).strip()
    return text[:20000]


async def _recommend_videos_from_course(ai_course: Dict) -> List[Dict]:
    title = str(ai_course.get("title", "")).strip()
    level = str(ai_course.get("level", "Beginner")).strip() or "Beginner"
    tags = [str(t).strip() for t in (ai_course.get("tags") or []) if str(t).strip()]

    queries = [title] if title else []
    for tag in tags[:3]:
        queries.append(f"{tag} tutorial")

    seen = set()
    videos: List[Dict] = []
    for query in queries[:4]:
        if not query:
            continue
        results = await search_youtube_videos(query=query, max_results=3, level=level)
        for video in results:
            vid = video.get("id")
            if not vid or vid in seen:
                continue
            seen.add(vid)
            videos.append(video)
            if len(videos) >= 6:
                return videos

    return videos


async def create_course_from_file(filename: str, data: bytes, user: Dict) -> Dict:
    extracted_text = extract_text_from_file_bytes(filename, data)
    if len(extracted_text) < 40:
        extracted_text = _build_fallback_content(filename)

    ai_course = generate_course_from_content(filename, extracted_text)
    modules = _normalize_modules(ai_course.get("modules") or [])
    if not modules:
        modules = _modules_from_extracted_text(
            extracted_text,
            str(ai_course.get("title") or os.path.splitext(filename)[0]),
        )
    if not modules:
        tags = [str(t).strip() for t in (ai_course.get("tags") or []) if str(t).strip()]
        modules = _fallback_modules(str(ai_course.get("title") or os.path.splitext(filename)[0]), tags)

    recommended_videos = await _recommend_videos_from_course(ai_course)
    payload = {
        "title": ai_course.get("title") or os.path.splitext(filename)[0],
        "description": ai_course.get("description") or "Course created from uploaded file content.",
        "modules": modules,
        "category": ai_course.get("category") or "Programming",
        "level": ai_course.get("level") or "Beginner",
        "duration": ai_course.get("duration") or "Self-paced",
        "platform": ai_course.get("platform") or "User Uploaded",
        "tags": ai_course.get("tags") or [],
        "url": recommended_videos[0].get("url", "") if recommended_videos else "",
        "thumbnail": "",
        "recommended_videos": recommended_videos,
        "free": True,
        "user_id": user.get("user_id"),
        "email": user.get("email"),
        "name": user.get("name"),
        "source_file": {
            "filename": filename,
            "size_bytes": len(data),
        },
        "source_text_excerpt": extracted_text,
    }
    return create_course(payload)


def _build_regeneration_text(course: Dict) -> str:
    stored = str(course.get("source_text_excerpt", "")).strip()
    if len(stored) >= 80:
        return stored

    title = str(course.get("title", "")).strip()
    description = str(course.get("description", "")).strip()
    tags = [str(t).strip() for t in (course.get("tags") or []) if str(t).strip()]
    existing_modules = _normalize_modules(course.get("modules") or [])

    module_lines = []
    for module in existing_modules[:6]:
        line = f"Module {module.get('module_no')}: {module.get('title', '')}"
        lessons = module.get("lessons") or []
        if lessons:
            line += f" | lessons: {', '.join(lessons[:4])}"
        module_lines.append(line)

    parts = [
        f"Course title: {title}",
        f"Description: {description}",
        f"Tags: {', '.join(tags)}" if tags else "",
        "Existing modules:\n" + "\n".join(module_lines) if module_lines else "",
        "Generate a better module-wise course structure with objectives and lessons.",
    ]
    merged = "\n".join([p for p in parts if p]).strip()
    return merged[:20000]


async def regenerate_course_content(course_id: str) -> Dict:
    if not ObjectId.is_valid(course_id):
        raise ValueError("Invalid course id")

    db_course = user_courses_collection.find_one({"_id": ObjectId(course_id)})
    if not db_course:
        raise ValueError("Course not found")

    source_file = db_course.get("source_file") or {}
    file_name = str(source_file.get("filename") or f"{db_course.get('title', 'course')}.txt")
    regeneration_text = _build_regeneration_text(db_course)
    ai_course = generate_course_from_content(file_name, regeneration_text)

    modules = _normalize_modules(ai_course.get("modules") or [])
    if not modules:
        modules = _modules_from_extracted_text(
            regeneration_text,
            str(ai_course.get("title") or db_course.get("title") or "Uploaded Course"),
        )
    if not modules:
        tags = [str(t).strip() for t in (ai_course.get("tags") or db_course.get("tags") or []) if str(t).strip()]
        modules = _fallback_modules(str(ai_course.get("title") or db_course.get("title") or "Uploaded Course"), tags)

    recommended_videos = await _recommend_videos_from_course(ai_course)

    update_doc = {
        "title": ai_course.get("title") or db_course.get("title"),
        "description": ai_course.get("description") or db_course.get("description") or "Course generated from uploaded material.",
        "category": ai_course.get("category") or db_course.get("category") or "Programming",
        "level": ai_course.get("level") or db_course.get("level") or "Beginner",
        "duration": ai_course.get("duration") or db_course.get("duration") or "Self-paced",
        "platform": ai_course.get("platform") or db_course.get("platform") or "User Uploaded",
        "tags": ai_course.get("tags") or db_course.get("tags") or [],
        "modules": modules,
        "recommended_videos": recommended_videos,
        "url": (recommended_videos[0].get("url", "") if recommended_videos else str(db_course.get("url") or "")),
        "source_text_excerpt": regeneration_text,
    }

    user_courses_collection.update_one(
        {"_id": ObjectId(course_id)},
        {"$set": update_doc}
    )

    refreshed = user_courses_collection.find_one({"_id": ObjectId(course_id)})
    return _serialize_user_course(refreshed)


def search_courses(
    query: str,
    level: Optional[str] = None,
    category: Optional[str] = None,
    limit: int = 6
) -> List[Dict]:
    """Smart search courses by query, level and category."""
    q = query.lower()
    scored = []

    for course in FREE_COURSES:
        score = 0
        # Tag match (highest weight)
        for tag in course["tags"]:
            if tag in q or q in tag:
                score += 3
        # Title match
        if any(word in course["title"].lower() for word in q.split()):
            score += 2
        # Category match
        if category and category.lower() in course["category"].lower():
            score += 2
        # Level match
        if level and level.lower() == course["level"].lower():
            score += 1
        if score > 0:
            scored.append((score, course))

    # Search user-created courses too.
    for course in _get_user_courses(level=level, category=category):
        score = 0
        tags = course.get("tags") or []
        for tag in tags:
            tag_lower = str(tag).lower()
            if tag_lower in q or q in tag_lower:
                score += 3
        title = str(course.get("title", "")).lower()
        if any(word in title for word in q.split()):
            score += 2
        if category and category.lower() in str(course.get("category", "")).lower():
            score += 2
        if level and level.lower() == str(course.get("level", "")).lower():
            score += 1
        if score > 0:
            scored.append((score, course))

    # Sort by score then rating
    scored.sort(key=lambda x: (x[0], x[1]["rating"]), reverse=True)
    return [c for _, c in scored[:limit]]


def get_all_courses(
    level: Optional[str] = None,
    category: Optional[str] = None,
    limit: int = 12
) -> List[Dict]:
    """Get all courses with optional filters."""
    courses = FREE_COURSES
    if level:
        courses = [c for c in courses if c["level"].lower() == level.lower()]
    if category:
        courses = [c for c in courses if category.lower() in c["category"].lower()]
    combined = _get_user_courses(level=level, category=category) + sorted(courses, key=lambda x: x["rating"], reverse=True)
    return combined[:limit]


def get_course_by_id(course_id: str) -> Optional[Dict]:
    if course_id.isdigit():
        numeric_id = int(course_id)
        for c in FREE_COURSES:
            if c["id"] == numeric_id:
                return c

    if ObjectId.is_valid(course_id):
        course = user_courses_collection.find_one({"_id": ObjectId(course_id)})
        if course:
            return _serialize_user_course(course)

    return None
