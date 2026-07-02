import { useNavigate, useLocation } from "react-router-dom";
import React, { useEffect, useState } from "react";

function Layout({ children, title, subtitle }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState({ name: "User", role: "employee" });
  const [greeting, setGreeting] = useState("Welcome");

  useEffect(() => {
    // Read from sessionStorage — set on login, cleared on logout
    const loggedInUser = JSON.parse(sessionStorage.getItem("loggedInUser"));
    if (loggedInUser) {
      setUser(loggedInUser);
    }

    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("loggedInUser");
    navigate("/");
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const todayStr = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-section">
          <div className="logo-icon">A</div>
          <span className="logo-text">AMS Portal</span>
        </div>

        <div className="user-profile-badge">
          <div className="profile-avatar">{getInitials(user.name)}</div>
          <div className="profile-info">
            <span className="profile-name" title={user.name}>{user.name}</span>
            <span className="profile-role badge">{user.role}</span>
          </div>
        </div>

        <nav className="nav-links">
          {user.role === "admin" ? (
            <>
              <div
                className={`nav-item ${location.pathname === "/admin" ? "active" : ""}`}
                onClick={() => navigate("/admin")}
              >
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Dashboard
              </div>
              <div
                className={`nav-item ${location.pathname === "/users" ? "active" : ""}`}
                onClick={() => navigate("/users")}
              >
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                User Management
              </div>
            </>
          ) : (
            <div
              className={`nav-item ${location.pathname === "/employee" ? "active" : ""}`}
              onClick={() => navigate("/employee")}
            >
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Dashboard
            </div>
          )}

          <div
            className={`nav-item ${location.pathname === "/attendance" ? "active" : ""}`}
            onClick={() => navigate("/attendance")}
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Attendance Logs
          </div>
        </nav>

        <div className="logout-btn-container">
          <button className="logout-btn" onClick={handleLogout}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="page-header">
          <div className="header-title-section">
            <h1>{title || `${greeting}, ${user.name}`}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <div className="header-actions">
            <span className="system-date-badge">{todayStr}</span>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}

export default Layout;
