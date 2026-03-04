import type { AttendanceRecord, Employee } from "../../types/api";
import { Table } from "../../components/ui/Table";

interface AttendanceTableProps {
  records: AttendanceRecord[];
  employees: Employee[];
}

function employeeLabel(employeeId: string, employees: Employee[]): string {
  const employee = employees.find((item) => item.employeeId === employeeId);
  if (!employee) {
    return employeeId;
  }

  return `${employee.fullName} (${employee.employeeId})`;
}

export function AttendanceTable({ records, employees }: AttendanceTableProps) {
  return (
    <div className="table-wrap">
      <Table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Employee</th>
            <th>Status</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={`${record.employeeId}-${record.date}`}>
              <td>{record.date}</td>
              <td>{employeeLabel(record.employeeId, employees)}</td>
              <td>
                <span
                  className={
                    record.status === "Present" ? "status-pill status-present" : "status-pill status-absent"
                  }
                >
                  {record.status}
                </span>
              </td>
              <td>{new Date(record.updatedAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}