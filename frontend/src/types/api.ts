export type AttendanceStatus = "Present" | "Absent";

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface Employee {
  employeeId: string;
  fullName: string;
  email: string;
  department: string;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeListResponse {
  items: Employee[];
  total: number;
}

export interface CreateEmployeePayload {
  employeeId: string;
  fullName: string;
  email: string;
  department: string;
}

export interface AttendanceRecord {
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceListResponse {
  items: AttendanceRecord[];
  total: number;
}

export interface MarkAttendancePayload {
  employeeId: string;
  date: string;
  status: AttendanceStatus;
}

export interface EmployeeSummary {
  employeeId: string;
  fullName: string;
  department: string;
  presentDays: number;
  absentDays: number;
  totalDays: number;
}

export interface DashboardStatsResponse {
  totalEmployees: number;
  totalAttendanceRecords: number;
  totalPresentDays: number;
  totalAbsentDays: number;
  employeeSummaries: EmployeeSummary[];
}