import { NavLink, Outlet } from "react-router-dom";

function navClassName({ isActive }: { isActive: boolean }) {
  return isActive ? "nav-link nav-link-active" : "nav-link";
}

export function AppShell() {
  return (
    <div className="shell">
      <header className="shell-header">
        <div className="shell-brand">
          <p className="shell-eyebrow">Internal Tool</p>
          <h1>HRMS Lite</h1>
        </div>
        <nav className="shell-nav" aria-label="Main">
          <NavLink to="/dashboard" className={navClassName}>
            Dashboard
          </NavLink>
          <NavLink to="/employees" className={navClassName}>
            Employees
          </NavLink>
          <NavLink to="/attendance" className={navClassName}>
            Attendance
          </NavLink>
        </nav>
      </header>
      <main className="shell-main">
        <Outlet />
      </main>
    </div>
  );
}