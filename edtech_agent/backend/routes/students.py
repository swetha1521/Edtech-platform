from fastapi import APIRouter, HTTPException, Request
from ..services.students_service import create_student, get_student, update_student, delete_student

router = APIRouter()

@router.post("/students/")
def add_student(student: dict):
    result = create_student(student)
    return {"inserted_id": str(result.inserted_id)}

@router.get("/students/")
def fetch_student(query: dict):
    student = get_student(query)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    student["_id"] = str(student["_id"])
    return student

@router.put("/students/")
def modify_student(query: dict, update_data: dict):
    result = update_student(query, update_data)
    return {"matched_count": result.matched_count, "modified_count": result.modified_count}

@router.delete("/students/")
def remove_student(query: dict):
    result = delete_student(query)
    return {"deleted_count": result.deleted_count}
