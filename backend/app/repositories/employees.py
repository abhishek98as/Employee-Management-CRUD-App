from __future__ import annotations

from datetime import datetime, timezone

from pymongo.collection import Collection
from pymongo.database import Database
from pymongo.errors import DuplicateKeyError

from app.errors import ApiError
from app.models import EmployeeCreateRequest


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class EmployeeRepository:
    def __init__(self, database: Database) -> None:
        self.collection: Collection = database["employees"]

    def create(self, payload: EmployeeCreateRequest) -> dict:
        now = _utc_now()
        document = {
            "employee_id": payload.employee_id,
            "full_name": payload.full_name,
            "email": str(payload.email).lower(),
            "department": payload.department,
            "is_deleted": False,
            "deleted_at": None,
            "created_at": now,
            "updated_at": now,
        }

        try:
            self.collection.insert_one(document)
        except DuplicateKeyError as exc:
            message = "Employee ID already exists."
            details = exc.details or {}
            key_pattern = details.get("keyPattern", {})
            if "email" in key_pattern:
                message = "Employee email already exists."
            raise ApiError(status_code=409, code="DUPLICATE_EMPLOYEE", message=message)

        employee = self.get_by_employee_id(payload.employee_id, include_deleted=True)
        if employee is None:
            raise ApiError(status_code=500, code="EMPLOYEE_NOT_CREATED", message="Employee creation failed.")
        return employee

    def get_by_employee_id(self, employee_id: str, include_deleted: bool = False) -> dict | None:
        query: dict = {"employee_id": employee_id}
        if not include_deleted:
            query["is_deleted"] = False
        return self.collection.find_one(query, {"_id": 0})

    def list(self, include_deleted: bool = False) -> list[dict]:
        query: dict = {}
        if not include_deleted:
            query["is_deleted"] = False

        cursor = self.collection.find(query, {"_id": 0}).sort("created_at", -1)
        return list(cursor)

    def soft_delete(self, employee_id: str) -> None:
        now = _utc_now()
        result = self.collection.update_one(
            {"employee_id": employee_id, "is_deleted": False},
            {"$set": {"is_deleted": True, "deleted_at": now, "updated_at": now}},
        )

        if result.modified_count == 0:
            raise ApiError(status_code=404, code="EMPLOYEE_NOT_FOUND", message="Employee not found.")