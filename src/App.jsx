import { Routes, Route } from "react-router-dom";
import Login from "./Pages/login";
import Admin from "./Pages/Admin";
import Employees from "./Pages/Employees";
import User from "./Pages/User";
import Attendance from "./Pages/Attendance";
import ProtectedRoute from "./Components/ProtectedRoute";

function App() {
  // No localStorage seeding — users are stored in PostgreSQL
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Admin />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee"
        element={
          <ProtectedRoute allowedRoles={["employee"]}>
            <Employees />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <User />
          </ProtectedRoute>
        }
      />
      <Route
        path="/attendance"
        element={
          <ProtectedRoute allowedRoles={["admin", "employee"]}>
            <Attendance />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;