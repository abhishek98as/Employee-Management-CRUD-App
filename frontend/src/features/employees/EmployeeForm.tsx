import { useState } from "react";
import type { FormEvent } from "react";

import type { CreateEmployeePayload } from "../../types/api";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

interface EmployeeFormProps {
  onSubmit: (payload: CreateEmployeePayload) => Promise<void>;
  isSubmitting: boolean;
}

interface FormValues {
  employeeId: string;
  fullName: string;
  email: string;
  department: string;
}

const initialValues: FormValues = {
  employeeId: "",
  fullName: "",
  email: "",
  department: "",
};

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function EmployeeForm({ onSubmit, isSubmitting }: EmployeeFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<Partial<FormValues>>({});

  const updateValue = (key: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const validate = (): boolean => {
    const nextErrors: Partial<FormValues> = {};

    if (!values.employeeId.trim()) {
      nextErrors.employeeId = "Employee ID is required.";
    }
    if (!values.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }
    if (!values.department.trim()) {
      nextErrors.department = "Department is required.";
    }
    if (!values.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!isValidEmail(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    await onSubmit({
      employeeId: values.employeeId.trim(),
      fullName: values.fullName.trim(),
      email: values.email.trim().toLowerCase(),
      department: values.department.trim(),
    });

    setValues(initialValues);
    setErrors({});
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <Input
        id="employee-id"
        label="Employee ID"
        placeholder="EMP-001"
        value={values.employeeId}
        onChange={(event) => updateValue("employeeId", event.target.value)}
        error={errors.employeeId}
      />
      <Input
        id="full-name"
        label="Full Name"
        placeholder="Ava Johnson"
        value={values.fullName}
        onChange={(event) => updateValue("fullName", event.target.value)}
        error={errors.fullName}
      />
      <Input
        id="email"
        type="email"
        label="Email Address"
        placeholder="ava@example.com"
        value={values.email}
        onChange={(event) => updateValue("email", event.target.value)}
        error={errors.email}
      />
      <Input
        id="department"
        label="Department"
        placeholder="Engineering"
        value={values.department}
        onChange={(event) => updateValue("department", event.target.value)}
        error={errors.department}
      />
      <div className="form-actions">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Add Employee"}
        </Button>
      </div>
    </form>
  );
}
