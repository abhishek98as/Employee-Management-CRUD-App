from __future__ import annotations

import logging
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pymongo.errors import PyMongoError

from app.config import get_settings
from app.db import init_database
from app.errors import ApiError
from app.models import ErrorPayload, ErrorResponse
from app.routes import attendance_router, dashboard_router, employees_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)
logger = logging.getLogger("hrms-lite")


@asynccontextmanager
async def lifespan(app: FastAPI):
    client, database = init_database()
    app.state.mongo_client = client
    app.state.db = database

    try:
        yield
    finally:
        client.close()


settings = get_settings()
app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list or ["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_logger(request: Request, call_next):
    started = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - started) * 1000

    logger.info(
        "%s %s -> %s (%.2fms)",
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response


@app.exception_handler(ApiError)
async def api_error_handler(_: Request, exc: ApiError) -> JSONResponse:
    payload = ErrorResponse(error=ErrorPayload(code=exc.code, message=exc.message, details=exc.details))
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump(by_alias=True, mode="json"))


@app.exception_handler(RequestValidationError)
async def validation_error_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    payload = ErrorResponse(
        error=ErrorPayload(
            code="VALIDATION_ERROR",
            message="Invalid request payload.",
            details={"fields": exc.errors()},
        )
    )
    return JSONResponse(status_code=400, content=payload.model_dump(by_alias=True, mode="json"))


@app.exception_handler(PyMongoError)
async def mongodb_error_handler(_: Request, exc: PyMongoError) -> JSONResponse:
    logger.exception("Database error: %s", exc)
    payload = ErrorResponse(
        error=ErrorPayload(code="DATABASE_ERROR", message="Database operation failed.")
    )
    return JSONResponse(status_code=500, content=payload.model_dump(by_alias=True, mode="json"))


@app.exception_handler(Exception)
async def unhandled_error_handler(_: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error: %s", exc)
    payload = ErrorResponse(
        error=ErrorPayload(code="INTERNAL_SERVER_ERROR", message="Something went wrong.")
    )
    return JSONResponse(status_code=500, content=payload.model_dump(by_alias=True, mode="json"))


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(employees_router)
app.include_router(attendance_router)
app.include_router(dashboard_router)