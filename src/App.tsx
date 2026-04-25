import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import { DashboardLayout } from "./layout/DashboardLayout";
import { ExpensesTablePage } from "./pages/ExpensesTablePage";
import { HomeDashboard } from "./pages/HomeDashboard";
import { IncomeTablePage } from "./pages/IncomeTablePage";
import { LoginPage } from "./pages/LoginPage";
import { ReportsPage } from "./pages/ReportsPage";

function ProtectedLayout() {
  const { token, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="login-page">
        <div className="panel muted">Checking session…</div>
      </div>
    );
  }
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <DashboardLayout />;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<ProtectedLayout />}>
        <Route index element={<HomeDashboard />} />
        <Route path="income" element={<IncomeTablePage />} />
        <Route path="expenses" element={<ExpensesTablePage />} />
        <Route path="reports" element={<ReportsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
