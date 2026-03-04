import { useEffect, useState } from "react";

import { apiClient, ApiClientError } from "../../api/client";
import { Alert } from "../../components/ui/Alert";
import { Card } from "../../components/ui/Card";
import { Spinner } from "../../components/ui/Spinner";
import { Table } from "../../components/ui/Table";
import type { DashboardStatsResponse } from "../../types/api";

interface StatCardProps {
  label: string;
  value: number;
  accent?: "default" | "present" | "absent";
}

function StatCard({ label, value, accent = "default" }: StatCardProps) {
  return (
    <div className={`stat-card stat-card-${accent}`}>
      <span className="stat-value">{value.toLocaleString()}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function errorToMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const data = await apiClient.getDashboardStats();
        setStats(data);
      } catch (error) {
        setErrorMessage(errorToMessage(error));
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  return (
    <div className="page-grid">
      <Card title="Overview" subtitle="Real-time summary of employees and attendance across the organization.">
        {isLoading && <Spinner label="Loading dashboard..." />}
        {errorMessage && <Alert tone="error">{errorMessage}</Alert>}

        {!isLoading && stats && (
          <div className="stat-grid">
            <StatCard label="Active Employees" value={stats.totalEmployees} />
            <StatCard label="Total Records" value={stats.totalAttendanceRecords} />
            <StatCard label="Total Present Days" value={stats.totalPresentDays} accent="present" />
            <StatCard label="Total Absent Days" value={stats.totalAbsentDays} accent="absent" />
          </div>
        )}
      </Card>

      <Card title="Employee Attendance Summary" subtitle="Present and absent day counts per employee.">
        {isLoading && <Spinner label="Loading summary..." />}

        {!isLoading && stats && stats.employeeSummaries.length === 0 && (
          <div className="empty-state">
            <h3>No data yet</h3>
            <p>Add employees and mark attendance to see the summary here.</p>
          </div>
        )}

        {!isLoading && stats && stats.employeeSummaries.length > 0 && (
          <div className="table-wrap">
            <Table>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Department</th>
                  <th className="align-right">Present Days</th>
                  <th className="align-right">Absent Days</th>
                  <th className="align-right">Total Days</th>
                  <th className="align-right">Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {stats.employeeSummaries.map((emp) => {
                  const pct = emp.totalDays > 0 ? Math.round((emp.presentDays / emp.totalDays) * 100) : 0;

                  return (
                    <tr key={emp.employeeId}>
                      <td>{emp.employeeId}</td>
                      <td>{emp.fullName}</td>
                      <td>{emp.department}</td>
                      <td className="align-right">
                        <span className="status-pill status-present">{emp.presentDays}</span>
                      </td>
                      <td className="align-right">
                        {emp.absentDays > 0 ? (
                          <span className="status-pill status-absent">{emp.absentDays}</span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="align-right">{emp.totalDays}</td>
                      <td className="align-right">
                        <span className={`pct-badge ${pct >= 75 ? "pct-good" : pct >= 50 ? "pct-mid" : "pct-low"}`}>
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
