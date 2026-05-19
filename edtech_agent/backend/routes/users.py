from fastapi import APIRouter, HTTPException, Request
from backend.services.users_service import create_user, get_user_by_email, verify_password, record_user_login

router = APIRouter()

@router.post("/register")
def register_user(user: dict):
    if get_user_by_email(user["email"]):
        raise HTTPException(status_code=400, detail="Email already registered")
    if "role" not in user:
        user["role"] = "student"  # Default role
    result = create_user(user)
    return {"inserted_id": str(result.inserted_id), "role": user["role"]}

@router.post("/login")
def login_user(user: dict, request: Request):
    db_user = get_user_by_email(user["email"])
    if not db_user or not verify_password(user["password"], db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    client_ip = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    record_user_login(user["email"], client_ip, user_agent)

    db_user["_id"] = str(db_user["_id"])
    db_user.pop("password")
    return {"email": db_user["email"], "name": db_user.get("name"), "role": db_user.get("role", "student"), "_id": db_user["_id"]}
