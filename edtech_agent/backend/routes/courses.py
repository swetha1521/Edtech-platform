# ============================================================
#  routes/courses.py  –  Free courses API
# ============================================================
from fastapi import APIRouter, Query, HTTPException, UploadFile, File, Form
from typing import Optional
from backend.services.courses_service import (
    search_courses,
    get_all_courses,
    get_course_by_id,
    create_course,
    create_course_from_file,
    regenerate_course_content,
)

router = APIRouter()

@router.get("/")
def courses(
    level:    Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    limit:    int           = Query(12)
):
    return get_all_courses(level=level, category=category, limit=limit)

@router.get("/search")
def search(
    q:        str           = Query(...),
    level:    Optional[str] = Query(None),
    category: Optional[str] = Query(None)
):
    return search_courses(q, level=level, category=category)


@router.post("/")
def create_new_course(course: dict):
    try:
        return create_course(course)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/from-file")
async def create_new_course_from_file(
    file: UploadFile = File(...),
    user_id: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    name: Optional[str] = Form(None),
):
    try:
        data = await file.read()
        return await create_course_from_file(
            filename=file.filename or "uploaded_file",
            data=data,
            user={"user_id": user_id, "email": email, "name": name},
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/{course_id}/regenerate")
async def regenerate_course(course_id: str):
    try:
        return await regenerate_course_content(course_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.get("/{course_id}")
def get_course(course_id: str):
    course = get_course_by_id(course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course
