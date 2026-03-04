import { useCallback, useEffect, useState } from "react";

import { apiClient, ApiClientError } from "../../api/client";
import { Alert } from "../../components/ui/Alert";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Spinner } from "../../components/ui/Spinner";
import type { AttendanceRecord, Employee, MarkAttendancePayload } from "../../types/api";
import { AttendanceFilters, type AttendanceFiltersState } from "./AttendanceFilters";
import { AttendanceForm } from "./AttendanceForm";
import { AttendanceTable } from "./AttendanceTable";

function errorToMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}

const defaultFilters: AttendanceFiltersState = {
  employeeId: "",
  fromDate: "",
  toDate: "",
};

export function AttendancePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [filters, setFilters] = useState<AttendanceFiltersState>(defaultFilters);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);
  const [isLoadingRecords, setIsLoadingRecords] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadEmployees = useCallback(async () => {
    setIsLoadingEmployees(true);

    try {
      const response = await apiClient.getEmployees();
      setEmployees(response.items);
    } finally {
      setIsLoadingEmployees(false);
    }
  }, []);

  const loadAttendance = useCallback(async (nextFilters: AttendanceFiltersState) => {
    setIsLoadingRecords(true);

    try {
      const response = await apiClient.getAttendance({
        employeeId: nextFilters.employeeId || undefined,
        fromDate: nextFilters.fromDate || undefined,
        toDate: nextFilters.toDate || undefined,
      });
      setRecords(response.items);
    } finally {
      setIsLoadingRecords(false);
    }
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      setErrorMessage(null);

      try {
        await Promise.all([loadEmployees(), loadAttendance(defaultFilters)]);
      } catch (error) {
        setErrorMessage(errorToMessage(error));
      }
    };

    void bootstrap();
  }, [loadAttendance, loadEmployees]);

  const handleMarkAttendance = async (payload: MarkAttendancePayload) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await apiClient.markAttendance(payload);
      await loadAttendance(filters);
      setSuccessMessage("Attendance saved successfully.");
    } catch (error) {
      setErrorMessage(errorToMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyFilters = async (nextFilters: AttendanceFiltersState) => {
    if (nextFilters.fromDate && nextFilters.toDate && nextFilters.fromDate > nextFilters.toDate) {
      setErrorMessage("From Date cannot be after To Date.");
      return;
    }

    setErrorMessage(null);
    setFilters(nextFilters);

    try {
      await loadAttendance(nextFilters);
    } catch (error) {
      setErrorMessage(errorToMessage(error));
    }
  };

  const handleResetFilters = async () => {
    setErrorMessage(null);
    setFilters(defaultFilters);

    try {
      await loadAttendance(defaultFilters);
    } catch (error) {
      setErrorMessage(errorToMessage(error));
    }
  };

  return (
    <div className="page-grid">
      <Card title="Mark Attendance" subtitle="Capture daily status for each employee.">
        {isLoadingEmployees ? (
          <Spinner label="Loading employees..." />
        ) : employees.length === 0 ? (
          <EmptyState
            title="No employees available"
            description="Create employees first, then return here to track attendance."
          />
        ) : (
          <AttendanceForm employees={employees} onSubmit={handleMarkAttendance} isSubmitting={isSubmitting} />
        )}
      </Card>

      <Card title="Attendance Records" subtitle="Review and filter historical attendance entries.">
        {errorMessage ? <Alert tone="error">{errorMessage}</Alert> : null}
        {successMessage ? <Alert tone="success">{successMessage}</Alert> : null}

        <AttendanceFilters
          employees={employees}
          filters={filters}
          onApply={(nextFilters) => void handleApplyFilters(nextFilters)}
          onReset={() => void handleResetFilters()}
        />

        {isLoadingRecords ? <Spinner label="Loading attendance records..." /> : null}

        {!isLoadingRecords && records.length === 0 ? (
          <EmptyState
            title="No attendance records"
            description="Mark attendance to see records listed here."
          />
        ) : null}

        {!isLoadingRecords && records.length > 0 ? (
          <AttendanceTable records={records} employees={employees} />
        ) : null}
      </Card>
    </div>
  );
}
