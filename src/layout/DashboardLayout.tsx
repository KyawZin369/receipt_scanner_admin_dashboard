import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const navCls = ({ isActive }: { isActive: boolean }) =>
  isActive ? "nav-item nav-item--active" : "nav-item";

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function onLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="dash-root">
      <aside className="dash-sidebar">
        <div className="dash-brand">
          <span className="dash-brand-mark">RS</span>
          <div>
            <div className="dash-brand-title">Receipt Scanner</div>
            <div className="dash-brand-sub">Admin portal</div>
          </div>
        </div>
        <nav className="dash-nav">
          <NavLink to="/" end className={navCls}>
            Home
          </NavLink>
          <NavLink to="/income" className={navCls}>
            Income
          </NavLink>
          <NavLink to="/expenses" className={navCls}>
            Expenses
          </NavLink>
          <NavLink to="/reports" className={navCls}>
            Reports
          </NavLink>
        </nav>
        <div className="dash-sidebar-footer">
          <div className="dash-user">
            <div className="dash-user-name">{user?.username ?? "—"}</div>
            <div className="dash-user-email">{user?.email ?? ""}</div>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </aside>
      <div className="dash-main">
        <header className="dash-header">
          <h1 className="dash-header-title">Dashboard</h1>
        </header>
        <main className="dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
