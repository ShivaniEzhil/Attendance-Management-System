import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AlertNotification from "../Components/AlertNotification";
import { loginUser } from "../api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  // Redirect if already logged in (session persists within the tab)
  useEffect(() => {
    const loggedInUser = JSON.parse(sessionStorage.getItem("loggedInUser"));
    if (loggedInUser) {
      navigate(loggedInUser.role === "admin" ? "/admin" : "/employee");
    }
  }, [navigate]);

  const doLogin = async (emailVal, passwordVal) => {
    setLoading(true);
    try {
      const data = await loginUser(emailVal, passwordVal);
      // Store only the logged-in user object in sessionStorage
      sessionStorage.setItem("loggedInUser", JSON.stringify(data.user));
      navigate(data.user.role === "admin" ? "/admin" : "/employee");
    } catch (err) {
      setAlertConfig({
        isOpen: true,
        title: "Login Failed",
        message: err.message,
        type: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    if (e) e.preventDefault();

    if (!email || !password) {
      setAlertConfig({
        isOpen: true,
        title: "Fields Required",
        message: "Please enter both email and password.",
        type: "warning",
      });
      return;
    }

    await doLogin(email, password);
  };

  const handleDemoLogin = async (role) => {
    const creds =
      role === "admin"
        ? { email: "admin@gmail.com", password: "admin123" }
        : { email: "employee@gmail.com", password: "employee123" };

    setEmail(creds.email);
    setPassword(creds.password);
    await doLogin(creds.email, creds.password);
  };

  return (
    <div className="login-page-bg">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">A</div>
          <h1>Attendance Portal</h1>
          <p>Sign in to manage your daily attendance logs</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-field">
            <input
              type="email"
              className="input-control"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="form-field">
            <input
              type="password"
              className="input-control"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ marginTop: "10px" }}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="demo-credentials-helper">
          <div className="demo-helper-title">Quick Demo Login</div>
          <div className="demo-buttons-group">
            <button
              className="demo-btn"
              onClick={() => handleDemoLogin("admin")}
              disabled={loading}
            >
              Demo Admin
            </button>
            <button
              className="demo-btn"
              onClick={() => handleDemoLogin("employee")}
              disabled={loading}
            >
              Demo Staff
            </button>
          </div>
        </div>
      </div>

      <AlertNotification
        isOpen={alertConfig.isOpen}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onConfirm={() => setAlertConfig({ ...alertConfig, isOpen: false })}
      />
    </div>
  );
}

export default Login;