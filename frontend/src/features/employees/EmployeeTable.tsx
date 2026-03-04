import type { Employee } from "../../types/api";
import { Button } from "../../components/ui/Button";
import { Table } from "../../components/ui/Table";

interface EmployeeTableProps {
  employees: Employee[];
  deletingEmployeeId: string | null;
  onDelete: (employeeId: string) => Promise<void>;
}

export function EmployeeTable({ employees, deletingEmployeeId, onDelete }: EmployeeTableProps) {
  return (
    <div className="table-wrap">
      <Table>
        <thead>
          <tr>
            <th>Employee ID</th>
            <th>Full Name</th>
            <th>Email</th>
            <th>Department</th>
            <th className="align-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => {
            const isDeleting = deletingEmployeeId === employee.employeeId;

            return (
              <tr key={employee.employeeId}>
                <td>{employee.employeeId}</td>
                <td>{employee.fullName}</td>
                <td>{employee.email}</td>
                <td>{employee.department}</td>
                <td className="align-right">
                  <Button
                    type="button"
                    variant="danger"
                    disabled={isDeleting}
                    onClick={() => void onDelete(employee.employeeId)}
                  >
                    {isDeleting ? "Deleting..." : "Delete"}
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}