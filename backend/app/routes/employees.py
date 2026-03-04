from fastapi import APIRouter, Depends, Query, status
from pymongo.database import Database

from app.dependencies import get_database
from app.models import EmployeeCreateRequest, EmployeeListResponse, EmployeeRecord, MessageResponse
from app.repositories import EmployeeRepository

router = APIRouter(prefix="/api/employees", tags=["Employees"])


@router.post("", response_model=EmployeeRecord, status_code=status.HTTP_201_CREATED)
def create_employee(
    payload: EmployeeCreateRequest,
    database: Database = Depends(get_database),
) -> EmployeeRecord:
    repository = EmployeeRepository(database)
    employee = repository.create(payload)
    return EmployeeRecord.model_validate(employee)


@router.get("", response_model=EmployeeListResponse)
def list_employees(
    include_deleted: bool = Query(default=False, alias="includeDeleted"),
    database: Database = Depends(get_database),
) -> EmployeeListResponse:
    repository = EmployeeRepository(database)
    items = [EmployeeRecord.model_validate(item) for item in repository.list(include_deleted=include_deleted)]
    return EmployeeListResponse(items=items, total=len(items))


@router.delete("/{employeeId}", response_model=MessageResponse)
def delete_employee(
    employeeId: str,
    database: Database = Depends(get_database),
) -> MessageResponse:
    repository = EmployeeRepository(database)
    repository.soft_delete(employeeId)
    return MessageResponse(message="Employee deleted successfully.")