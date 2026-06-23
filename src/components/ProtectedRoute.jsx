import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedRoute({ allowedRoles }) {
  const authToken = localStorage.getItem("authToken"); // manager/employee
  const adminToken = localStorage.getItem("token");    // admin
  const role = localStorage.getItem("role");
  const location = useLocation();

  // ✅ No token at all
  if (!authToken && !adminToken) {
    if (location.pathname.startsWith("/admin")) {
      return <Navigate to="/admin-login" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  // ✅ Role check
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;