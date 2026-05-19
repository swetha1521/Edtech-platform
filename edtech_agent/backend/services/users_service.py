from pymongo import MongoClient
import os
from datetime import datetime, timezone
import bcrypt
from passlib.context import CryptContext
from passlib.exc import UnknownHashError

MONGO_URL = os.getenv("DATABASE_URL", "mongodb://localhost:27017/edtechDB")
client = MongoClient(MONGO_URL)
db = client.get_database()
users_collection = db["Users"]
login_history_collection = db["UserLoginHistory"]

# Use pbkdf2_sha256 to avoid bcrypt backend compatibility issues and 72-byte limits.
pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

def create_user(user_data):
    user_data["email"] = user_data["email"].strip().lower()
    user_data["password"] = pwd_context.hash(user_data["password"])
    user_data["created_at"] = datetime.now(timezone.utc)
    user_data["login_count"] = 0
    return users_collection.insert_one(user_data)

def get_user_by_email(email):
    return users_collection.find_one({"email": email.strip().lower()})

def verify_password(plain_password, hashed_password):
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except (ValueError, UnknownHashError):
        # Fallback for legacy bcrypt hashes that may already exist in the DB.
        if isinstance(hashed_password, str) and hashed_password.startswith("$2"):
            try:
                return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
            except ValueError:
                return False
        return False

def record_user_login(email, ip_address=None, user_agent=None):
    email = email.strip().lower()
    logged_in_at = datetime.now(timezone.utc)
    user_doc = users_collection.find_one({"email": email}, {"_id": 1})
    user_id = str(user_doc["_id"]) if user_doc else None

    users_collection.update_one(
        {"email": email},
        {
            "$set": {
                "last_login_at": logged_in_at,
                "last_login_ip": ip_address,
                "last_user_agent": user_agent,
            },
            "$inc": {"login_count": 1},
            "$push": {
                "login_history": {
                    "logged_in_at": logged_in_at,
                    "ip": ip_address,
                    "user_agent": user_agent,
                }
            },
        },
    )

    # Keep a dedicated per-login audit trail as separate documents.
    login_history_collection.insert_one(
        {
            "user_id": user_id,
            "email": email,
            "ip": ip_address,
            "user_agent": user_agent,
            "logged_in_at": logged_in_at,
        }
    )
