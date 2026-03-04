from __future__ import annotations

from datetime import date, datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


def to_camel(value: str) -> str:
    parts = value.split("_")
    return parts[0] + "".join(part.capitalize() for part in parts[1:])


class CamelModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True, alias_generator=to_camel)


class AttendanceStatus(str, Enum):
    PRESENT = "Present"
    ABSENT = "Absent"


class EmployeeCreateRequest(CamelModel):
    employee_id: str = Field(min_length=2, max_length=40, pattern=r"^[A-Za-z0-9_-]+$")
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    department: str = Field(min_length=2, max_length=80)

    @field_validator("employee_id", "full_name", "department", mode="before")
    @classmethod
    def trim_text(cls, value: str) -> str:
        if not isinstance(value, str):
            return value
        return value.strip()


class EmployeeRecord(CamelModel):
    employee_id: str
    full_name: str
    email: EmailStr
    department: str
    is_deleted: bool
    deleted_at: datetime | None
    created_at: datetime
    updated_at: datetime


class EmployeeListResponse(CamelModel):
    items: list[EmployeeRecord]
    total: int


class AttendanceMarkRequest(CamelModel):
    employee_id: str = Field(min_length=2, max_length=40, pattern=r"^[A-Za-z0-9_-]+$")
    date: date
    status: AttendanceStatus

    @field_validator("employee_id", mode="before")
    @classmethod
    def trim_employee_id(cls, value: str) -> str:
        if not isinstance(value, str):
            return value
        return value.strip()


class AttendanceRecord(CamelModel):
    employee_id: str
    date: str
    status: AttendanceStatus
    created_at: datetime
    updated_at: datetime


class AttendanceListResponse(CamelModel):
    items: list[AttendanceRecord]
    total: int


class MessageResponse(CamelModel):
    message: str


class ErrorPayload(CamelModel):
    code: str
    message: str
    details: dict | list | None = None


class ErrorResponse(CamelModel):
    error: ErrorPayload


class EmployeeSummary(CamelModel):
    employee_id: str
    full_name: str
    department: str
    present_days: int
    absent_days: int
    total_days: int


class DashboardStatsResponse(CamelModel):
    total_employees: int
    total_attendance_records: int
    total_present_days: int
    total_absent_days: int
    employee_summaries: list[EmployeeSummary]