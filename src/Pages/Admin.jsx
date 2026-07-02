import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../Components/Layout";

function Admin() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    absentToday: 0,
    attendanceRate: 0,
  });
  const [recentLogs, setRecentLogs] = useState([]);

  useEffect(() => {
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const attendance = JSON.parse(localStorage.getItem("attendance")) || [];
    
    const employees = users.filter((u) => u.role === "employee");
    const totalEmpCount = employees.length;

    const today = new Date().toLocaleDateString();
    
    // Get unique check-ins for today
    const todayRecords = attendance.filter((record) => record.date === today);
    const presentCount = new Set(todayRecords.map((r) => r.email)).size;
    const absentCount = Math.max(0, totalEmpCount - presentCount);
    
    const rate = totalEmpCount > 0 ? Math.round((presentCount / totalEmpCount) * 100) : 0;

    setStats({
      totalEmployees: totalEmpCount,
      presentToday: presentCount,
      absentToday: absentCount,
      attendanceRate: rate,
    });

    // Get 5 most recent records
    const sortedAttendance = [...attendance].reverse().slice(0, 5);
    setRecentLogs(sortedAttendance);
  }, []);

  return (
    <Layout title="Admin Command Center" subtitle="Real-time system health and attendance insights">
      {/* Metrics Row */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-header">
            <span className="stat-title">Total Staff</span>
            <div className="stat-icon-wrapper">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <span className="stat-value">{stats.totalEmployees}</span>
          <span className="stat-desc">Registered employees</span>
        </div>

        <div className="stat-card success">
          <div className="stat-header">
            <span className="stat-title">Present Today</span>
            <div className="stat-icon-wrapper">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <span className="stat-value">{stats.presentToday}</span>
          <span className="stat-desc">Checked-in employees</span>
        </div>

        <div className="stat-card danger">
          <div className="stat-header">
            <span className="stat-title">Absent Today</span>
            <div className="stat-icon-wrapper">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <span className="stat-value">{stats.absentToday}</span>
          <span className="stat-desc">Staff pending check-in</span>
        </div>

        <div className="stat-card info">
          <div className="stat-header">
            <span className="stat-title">Turnout Rate</span>
            <div className="stat-icon-wrapper">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
          <span className="stat-value">{stats.attendanceRate}%</span>
          <span className="stat-desc">Attendance ratio today</span>
        </div>
      </div>

      {/* Main Sections Grid */}
      <div className="dashboard-main-grid">
        {/* Left Side: Recent Logs Panel */}
        <div className="content-panel">
          <div className="content-panel-header">
            <h2 className="panel-title">Recent Attendance Activity</h2>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate("/attendance")}>
              View All logs
            </button>
          </div>

          <div className="table-responsive">
            {recentLogs.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Date</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLogs.map((log, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600 }}>{log.name}</td>
                      <td>{log.date}</td>
                      <td>
                        <span className="badge badge-success">{log.checkIn}</span>
                      </td>
                      <td>
                        {log.checkOut === "-" ? (
                          <span className="badge badge-warning">Active Shift</span>
                        ) : (
                          <span className="badge badge-employee">
                            {log.checkOut} {log.checkOutDate && log.checkOutDate !== log.date ? `(${log.checkOutDate})` : ""}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ textAlign: "center", padding: "32px", color: "var(--text-muted)" }}>
                No attendance logs registered in the system yet.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Quick Management Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div className="content-panel" style={{ padding: "24px" }}>
            <h2 className="panel-title" style={{ marginBottom: "16px", fontSize: "16px" }}>
              Quick Navigation
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <button
                className="btn btn-primary"
                style={{ width: "100%", justifyContent: "flex-start" }}
                onClick={() => navigate("/users")}
              >
                <svg
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  style={{ width: "20px", marginRight: "8px" }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Manage Employees
              </button>
              <button
                className="btn btn-secondary"
                style={{ width: "100%", justifyContent: "flex-start" }}
                onClick={() => navigate("/attendance")}
              >
                <svg
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  style={{ width: "20px", marginRight: "8px" }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                Detailed Logs
              </button>
            </div>
          </div>

          <div
            className="content-panel"
            style={{
              padding: "24px",
              background: "linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(79, 70, 229, 0.05) 100%)",
              borderColor: "rgba(99, 102, 241, 0.2)",
            }}
          >
            <h3 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "8px" }}>System Note</h3>
            <p style={{ fontSize: "12px", color: "var(--text-secondary)", lineHeight: "1.5" }}>
              To test the employee workflow, create an employee account in the User Management section,
              or log out and use the <strong>Demo Staff</strong> button.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Admin;