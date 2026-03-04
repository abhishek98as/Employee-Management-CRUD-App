from __future__ import annotations

from pymongo import ASCENDING, MongoClient
from pymongo.database import Database
from pymongo.server_api import ServerApi

from app.config import get_settings


def init_database() -> tuple[MongoClient, Database]:
    settings = get_settings()
    client = MongoClient(
        settings.mongodb_uri,
        server_api=ServerApi("1"),
        serverSelectionTimeoutMS=5000,
    )
    database = client[settings.db_name]

    employees = database["employees"]
    attendance = database["attendance"]

    employees.create_index([("employee_id", ASCENDING)], unique=True, name="uq_employees_employee_id")
    employees.create_index([("email", ASCENDING)], unique=True, name="uq_employees_email")

    attendance.create_index(
        [("employee_id", ASCENDING), ("date", ASCENDING)],
        unique=True,
        name="uq_attendance_employee_date",
    )
    attendance.create_index([("date", ASCENDING)], name="idx_attendance_date")

    return client, database
