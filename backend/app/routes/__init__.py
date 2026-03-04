from app.routes.attendance import router as attendance_router
from app.routes.dashboard import router as dashboard_router
from app.routes.employees import router as employees_router

__all__ = ["attendance_router", "dashboard_router", "employees_router"]