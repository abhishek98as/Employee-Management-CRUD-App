from fastapi import APIRouter, Depends
from pymongo.database import Database

from app.dependencies import get_database
from app.models import DashboardStatsResponse, EmployeeSummary

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardStatsResponse)
def get_dashboard_stats(database: Database = Depends(get_database)) -> DashboardStatsResponse:
    employees_col = database["employees"]
    attendance_col = database["attendance"]

    total_employees = employees_col.count_documents({"is_deleted": False})
    total_attendance_records = attendance_col.count_documents({})

    pipeline = [
        {
            "$group": {
                "_id": "$employee_id",
                "present_days": {"$sum": {"$cond": [{"$eq": ["$status", "Present"]}, 1, 0]}},
                "absent_days": {"$sum": {"$cond": [{"$eq": ["$status", "Absent"]}, 1, 0]}},
                "total_days": {"$sum": 1},
            }
        }
    ]

    attendance_by_employee = {doc["_id"]: doc for doc in attendance_col.aggregate(pipeline)}

    total_present_days = sum(doc["present_days"] for doc in attendance_by_employee.values())
    total_absent_days = sum(doc["absent_days"] for doc in attendance_by_employee.values())

    active_employees = list(
        employees_col.find({"is_deleted": False}, {"_id": 0, "employee_id": 1, "full_name": 1, "department": 1}).sort(
            "created_at", -1
        )
    )

    summaries = []
    for emp in active_employees:
        stats = attendance_by_employee.get(emp["employee_id"], {"present_days": 0, "absent_days": 0, "total_days": 0})
        summaries.append(
            EmployeeSummary(
                employee_id=emp["employee_id"],
                full_name=emp["full_name"],
                department=emp["department"],
                present_days=stats["present_days"],
                absent_days=stats["absent_days"],
                total_days=stats["total_days"],
            )
        )

    return DashboardStatsResponse(
        total_employees=total_employees,
        total_attendance_records=total_attendance_records,
        total_present_days=total_present_days,
        total_absent_days=total_absent_days,
        employee_summaries=summaries,
    )
