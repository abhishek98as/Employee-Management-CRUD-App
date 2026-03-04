import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import type { Employee } from "../../types/api";

export interface AttendanceFiltersState {
  employeeId: string;
  fromDate: string;
  toDate: string;
}

interface AttendanceFiltersProps {
  employees: Employee[];
  filters: AttendanceFiltersState;
  onApply: (next: AttendanceFiltersState) => void;
  onReset: () => void;
}

export function AttendanceFilters({ employees, filters, onApply, onReset }: AttendanceFiltersProps) {
  const [draft, setDraft] = useState<AttendanceFiltersState>(filters);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onApply(draft);
  };

  const reset = () => {
    const cleared: AttendanceFiltersState = { employeeId: "", fromDate: "", toDate: "" };
    setDraft(cleared);
    onReset();
  };

  return (
    <form className="form-grid form-grid-compact" onSubmit={handleSubmit}>
      <Select
        id="filter-employee"
        label="Employee"
        placeholder="All employees"
        value={draft.employeeId}
        onChange={(event) => setDraft((current) => ({ ...current, employeeId: event.target.value }))}
        options={employees.map((employee) => ({
          value: employee.employeeId,
          label: `${employee.employeeId} - ${employee.fullName}`,
        }))}
      />
      <Input
        id="filter-from"
        label="From Date"
        type="date"
        value={draft.fromDate}
        onChange={(event) => setDraft((current) => ({ ...current, fromDate: event.target.value }))}
      />
      <Input
        id="filter-to"
        label="To Date"
        type="date"
        value={draft.toDate}
        onChange={(event) => setDraft((current) => ({ ...current, toDate: event.target.value }))}
      />
      <div className="form-actions two-actions">
        <Button type="submit" variant="secondary">
          Apply Filters
        </Button>
        <Button type="button" variant="ghost" onClick={reset}>
          Clear
        </Button>
      </div>
    </form>
  );
}
