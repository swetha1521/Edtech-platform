from pymongo import MongoClient
import os

MONGO_URL = os.getenv("DATABASE_URL", "mongodb://localhost:27017/edtechDB")

client = MongoClient(MONGO_URL)
db = client.get_database()
students_collection = db["students"]

# Example CRUD operations
def create_student(student_data):
    return students_collection.insert_one(student_data)

def get_student(query):
    return students_collection.find_one(query)

def update_student(query, update_data):
    return students_collection.update_one(query, {"$set": update_data})

def delete_student(query):
    return students_collection.delete_one(query)
