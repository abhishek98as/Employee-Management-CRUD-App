import { useCallback, useEffect, useState } from "react";

import { apiClient, ApiClientError } from "../../api/client";
import { Alert } from "../../components/ui/Alert";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Spinner } from "../../components/ui/Spinner";
import type { CreateEmployeePayload, Employee } from "../../types/api";
import { EmployeeForm } from "./EmployeeForm";
import { EmployeeTable } from "./EmployeeTable";

function errorToMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}

export function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingEmployeeId, setDeletingEmployeeId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadEmployees = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await apiClient.getEmployees();
      setEmployees(response.items);
    } catch (error) {
      setErrorMessage(errorToMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  const handleCreateEmployee = async (payload: CreateEmployeePayload) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await apiClient.createEmployee(payload);
      await loadEmployees();
      setSuccessMessage("Employee created successfully.");
    } catch (error) {
      setErrorMessage(errorToMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEmployee = async (employeeId: string) => {
    const confirmed = window.confirm(`Delete employee ${employeeId}?`);
    if (!confirmed) {
      return;
    }

    setDeletingEmployeeId(employeeId);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await apiClient.deleteEmployee(employeeId);
      await loadEmployees();
      setSuccessMessage("Employee deleted successfully.");
    } catch (error) {
      setErrorMessage(errorToMessage(error));
    } finally {
      setDeletingEmployeeId(null);
    }
  };

  return (
    <div className="page-grid">
      <Card title="Add Employee" subtitle="Capture core employee details for HR operations.">
        <EmployeeForm onSubmit={handleCreateEmployee} isSubmitting={isSubmitting} />
      </Card>

      <Card title="Employee Directory" subtitle="All active employees in the organization.">
        {errorMessage ? <Alert tone="error">{errorMessage}</Alert> : null}
        {successMessage ? <Alert tone="success">{successMessage}</Alert> : null}

        {isLoading ? <Spinner label="Loading employees..." /> : null}

        {!isLoading && employees.length === 0 ? (
          <EmptyState
            title="No employees yet"
            description="Add your first employee to start tracking attendance."
          />
        ) : null}

        {!isLoading && employees.length > 0 ? (
          <EmployeeTable
            employees={employees}
            deletingEmployeeId={deletingEmployeeId}
            onDelete={handleDeleteEmployee}
          />
        ) : null}
      </Card>
    </div>
  );
}
