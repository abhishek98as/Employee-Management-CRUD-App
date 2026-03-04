from datetime import date

from fastapi import APIRouter, Depends, Query, Response, status
from pymongo.database import Database

from app.dependencies import get_database
from app.errors import ApiError
from app.models import AttendanceListResponse, AttendanceMarkRequest, AttendanceRecord
from app.repositories import AttendanceRepository, EmployeeRepository

router = APIRouter(prefix="/api", tags=["Attendance"])


def _validate_date_range(from_date: date | None, to_date: date | None) -> None:
    if from_date and to_date and from_date > to_date:
        raise ApiError(
            status_code=400,
            code="INVALID_DATE_RANGE",
            message="fromDate cannot be after toDate.",
        )


@router.post("/attendance", response_model=AttendanceRecord, status_code=status.HTTP_201_CREATED)
def mark_attendance(
    payload: AttendanceMarkRequest,
    response: Response,
    database: Database = Depends(get_database),
) -> AttendanceRecord:
    employee_repository = EmployeeRepository(database)
    attendance_repository = AttendanceRepository(database)

    employee = employee_repository.get_by_employee_id(payload.employee_id, include_deleted=True)
    if not employee:
        raise ApiError(status_code=400, code="EMPLOYEE_NOT_FOUND", message="Employee not found.")
    if employee["is_deleted"]:
        raise ApiError(
            status_code=400,
            code="EMPLOYEE_DELETED",
            message="Cannot mark attendance for a deleted employee.",
        )

    attendance, created = attendance_repository.upsert(payload)
    if not created:
        response.status_code = status.HTTP_200_OK

    return AttendanceRecord.model_validate(attendance)


@router.get("/attendance", response_model=AttendanceListResponse)
def list_attendance(
    employee_id: str | None = Query(default=None, alias="employeeId"),
    from_date: date | None = Query(default=None, alias="fromDate"),
    to_date: date | None = Query(default=None, alias="toDate"),
    database: Database = Depends(get_database),
) -> AttendanceListResponse:
    _validate_date_range(from_date, to_date)

    attendance_repository = AttendanceRepository(database)
    items = [
        AttendanceRecord.model_validate(item)
        for item in attendance_repository.list(
            employee_id=employee_id,
            from_date=from_date,
            to_date=to_date,
        )
    ]

    return AttendanceListResponse(items=items, total=len(items))


@router.get("/employees/{employeeId}/attendance", response_model=AttendanceListResponse)
def list_attendance_for_employee(
    employeeId: str,
    from_date: date | None = Query(default=None, alias="fromDate"),
    to_date: date | None = Query(default=None, alias="toDate"),
    database: Database = Depends(get_database),
) -> AttendanceListResponse:
    _validate_date_range(from_date, to_date)

    employee_repository = EmployeeRepository(database)
    attendance_repository = AttendanceRepository(database)

    employee = employee_repository.get_by_employee_id(employeeId, include_deleted=True)
    if not employee:
        raise ApiError(status_code=404, code="EMPLOYEE_NOT_FOUND", message="Employee not found.")

    items = [
        AttendanceRecord.model_validate(item)
        for item in attendance_repository.list(
            employee_id=employeeId,
            from_date=from_date,
            to_date=to_date,
        )
    ]

    return AttendanceListResponse(items=items, total=len(items))