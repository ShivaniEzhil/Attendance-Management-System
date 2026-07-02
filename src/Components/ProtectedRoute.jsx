import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles }) {
  // Session stored in sessionStorage (cleared when browser tab closes)
  const loggedInUser = JSON.parse(sessionStorage.getItem("loggedInUser"));

  if (!loggedInUser) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(loggedInUser.role)) {
    const redirectPath = loggedInUser.role === "admin" ? "/admin" : "/employee";
    return <Navigate to={redirectPath} replace />;
  }

  return children;
}

export default ProtectedRoute;
