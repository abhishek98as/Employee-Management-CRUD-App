from __future__ import annotations

from datetime import date, datetime, timezone

from pymongo.collection import Collection
from pymongo.database import Database

from app.errors import ApiError
from app.models import AttendanceMarkRequest


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class AttendanceRepository:
    def __init__(self, database: Database) -> None:
        self.collection: Collection = database["attendance"]

    def upsert(self, payload: AttendanceMarkRequest) -> tuple[dict, bool]:
        now = _utc_now()
        target_date = payload.date.isoformat()
        query = {"employee_id": payload.employee_id, "date": target_date}

        result = self.collection.update_one(
            query,
            {
                "$set": {
                    "status": payload.status.value,
                    "updated_at": now,
                },
                "$setOnInsert": {
                    "employee_id": payload.employee_id,
                    "date": target_date,
                    "created_at": now,
                },
            },
            upsert=True,
        )

        record = self.collection.find_one(query, {"_id": 0})
        if record is None:
            raise ApiError(
                status_code=500,
                code="ATTENDANCE_UPSERT_FAILED",
                message="Attendance update failed.",
            )

        return record, bool(result.upserted_id)

    def list(
        self,
        employee_id: str | None = None,
        from_date: date | None = None,
        to_date: date | None = None,
    ) -> list[dict]:
        query: dict = {}

        if employee_id:
            query["employee_id"] = employee_id

        if from_date or to_date:
            date_query: dict = {}
            if from_date:
                date_query["$gte"] = from_date.isoformat()
            if to_date:
                date_query["$lte"] = to_date.isoformat()
            query["date"] = date_query

        cursor = self.collection.find(query, {"_id": 0}).sort([("date", -1), ("employee_id", 1)])
        return list(cursor)