import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import type { AttendanceStatus, Employee, MarkAttendancePayload } from "../../types/api";

interface AttendanceFormProps {
  employees: Employee[];
  onSubmit: (payload: MarkAttendancePayload) => Promise<void>;
  isSubmitting: boolean;
}

interface FormValues {
  employeeId: string;
  date: string;
  status: AttendanceStatus;
}

const initialValues: FormValues = {
  employeeId: "",
  date: new Date().toISOString().slice(0, 10),
  status: "Present",
};

export function AttendanceForm({ employees, onSubmit, isSubmitting }: AttendanceFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};

    if (!values.employeeId) {
      nextErrors.employeeId = "Select an employee.";
    }
    if (!values.date) {
      nextErrors.date = "Date is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    await onSubmit(values);
  };

  return (
    <form className="form-grid form-grid-compact" onSubmit={handleSubmit} noValidate>
      <Select
        id="attendance-employee"
        label="Employee"
        placeholder="Choose employee"
        value={values.employeeId}
        onChange={(event) => setValues((current) => ({ ...current, employeeId: event.target.value }))}
        options={employees.map((employee) => ({
          value: employee.employeeId,
          label: `${employee.employeeId} - ${employee.fullName}`,
        }))}
        error={errors.employeeId}
      />

      <Input
        id="attendance-date"
        label="Date"
        type="date"
        value={values.date}
        onChange={(event) => setValues((current) => ({ ...current, date: event.target.value }))}
        error={errors.date}
      />

      <Select
        id="attendance-status"
        label="Status"
        value={values.status}
        onChange={(event) =>
          setValues((current) => ({ ...current, status: event.target.value as AttendanceStatus }))
        }
        options={[
          { value: "Present", label: "Present" },
          { value: "Absent", label: "Absent" },
        ]}
      />

      <div className="form-actions">
        <Button type="submit" disabled={isSubmitting || employees.length === 0}>
          {isSubmitting ? "Saving..." : "Mark Attendance"}
        </Button>
      </div>
    </form>
  );
}
