import type {
  AttendanceListResponse,
  CreateEmployeePayload,
  DashboardStatsResponse,
  EmployeeListResponse,
  MarkAttendancePayload,
  AttendanceRecord,
  Employee,
  ApiErrorBody,
} from "../types/api";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    let code = "REQUEST_FAILED";
    let details: unknown;

    try {
      const body: ApiErrorBody = await response.json();
      if (body.error?.message) {
        message = body.error.message;
      }
      if (body.error?.code) {
        code = body.error.code;
      }
      details = body.error?.details;
    } catch {
      message = response.statusText || message;
    }

    throw new ApiClientError(response.status, code, message, details);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function buildQuery(params: Record<string, string | undefined>): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      query.set(key, value);
    }
  });

  const final = query.toString();
  return final ? `?${final}` : "";
}

export const apiClient = {
  getEmployees: () => request<EmployeeListResponse>("/api/employees"),

  createEmployee: (payload: CreateEmployeePayload) =>
    request<Employee>("/api/employees", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteEmployee: (employeeId: string) =>
    request<{ message: string }>(`/api/employees/${encodeURIComponent(employeeId)}`, {
      method: "DELETE",
    }),

  markAttendance: (payload: MarkAttendancePayload) =>
    request<AttendanceRecord>("/api/attendance", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getAttendance: (filters: { employeeId?: string; fromDate?: string; toDate?: string }) =>
    request<AttendanceListResponse>(
      `/api/attendance${buildQuery({
        employeeId: filters.employeeId,
        fromDate: filters.fromDate,
        toDate: filters.toDate,
      })}`,
    ),

  getDashboardStats: () => request<DashboardStatsResponse>("/api/dashboard"),
};