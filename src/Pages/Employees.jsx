import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../Components/Layout";
import AlertNotification from "../Components/AlertNotification";

function Employee() {
  const navigate = useNavigate();
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  
  // Live ticking clock state
  const [time, setTime] = useState(new Date());

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  useEffect(() => {
    const user = JSON.parse(sessionStorage.getItem("loggedInUser"));
    if (user) {
      setLoggedInUser(user);
    }

    const records = JSON.parse(localStorage.getItem("attendance")) || [];
    setAttendance(records);

    // Live clock ticker
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!loggedInUser) return;
    const today = new Date().toLocaleDateString();
    const record = attendance.find(
      (r) => r.email === loggedInUser.email && r.date === today
    );
    setTodayRecord(record || null);
  }, [attendance, loggedInUser]);

  // Employee Check In
  const checkIn = () => {
    if (!loggedInUser) return;

    // Check if they have an active open shift from any day
    const openShift = attendance.find(
      (record) => record.email === loggedInUser.email && record.checkOut === "-"
    );

    if (openShift) {
      setAlertConfig({
        isOpen: true,
        title: "Active Shift Found",
        message: `You currently have an open shift from ${openShift.date}. Please check out first.`,
        type: "warning",
      });
      return;
    }

    const today = new Date().toLocaleDateString();
    const alreadyMarked = attendance.find(
      (record) => record.email === loggedInUser.email && record.date === today
    );

    if (alreadyMarked) {
      setAlertConfig({
        isOpen: true,
        title: "Check In Restricted",
        message: "You have already completed a shift today.",
        type: "warning",
      });
      return;
    }

    const newRecord = {
      name: loggedInUser.name,
      email: loggedInUser.email,
      date: today,
      checkIn: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      checkOut: "-",
    };

    const updatedAttendance = [...attendance, newRecord];
    setAttendance(updatedAttendance);
    localStorage.setItem("attendance", JSON.stringify(updatedAttendance));

    setAlertConfig({
      isOpen: true,
      title: "Checked In Success",
      message: `You have successfully checked in at ${newRecord.checkIn}. Have a productive day!`,
      type: "success",
    });
  };

  // Employee Check Out
  const checkOut = () => {
    if (!loggedInUser) return;

    let found = false;
    let closedTime = "";
    const updatedAttendance = attendance.map((record) => {
      if (record.email === loggedInUser.email && record.checkOut === "-") {
        found = true;
        closedTime = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        
        setAlertConfig({
          isOpen: true,
          title: "Checked Out Success",
          message: `Shift closed. You checked out at ${closedTime}. Have a great evening!`,
          type: "success",
        });

        return {
          ...record,
          checkOut: closedTime,
          checkOutDate: new Date().toLocaleDateString(),
        };
      }
      return record;
    });

    if (!found) {
      setAlertConfig({
        isOpen: true,
        title: "Check Out Error",
        message: "You do not have any active open shifts to check out of.",
        type: "warning",
      });
      return;
    }

    setAttendance(updatedAttendance);
    localStorage.setItem("attendance", JSON.stringify(updatedAttendance));
  };

  // Helper computations
  const activeShift = loggedInUser
    ? attendance.find((r) => r.email === loggedInUser.email && r.checkOut === "-")
    : null;

  const today = new Date().toLocaleDateString();

  const hasCompletedToday = loggedInUser
    ? attendance.some((r) => r.email === loggedInUser.email && r.date === today && r.checkOut !== "-")
    : false;

  const personalRecords = loggedInUser
    ? attendance.filter((r) => r.email === loggedInUser.email)
    : [];

  const totalPresences = personalRecords.length;
  const completedShifts = personalRecords.filter((r) => r.checkOut !== "-").length;
  
  const formattedTime = time.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  
  const formattedDate = time.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Layout title={`Hello, ${loggedInUser?.name || "Staff"}`} subtitle="Welcome back! Mark your attendance below.">
      <div className="dashboard-main-grid">
        {/* Left Side: Check In Card */}
        <div className="content-panel clock-widget">
          <h2 className="panel-title" style={{ marginBottom: "8px" }}>Ticking Console</h2>
          <div className="clock-time">{formattedTime}</div>
          <div className="clock-date">{formattedDate}</div>

          <div className="attendance-actions-card">
            {!activeShift && !hasCompletedToday ? (
              <button className="btn btn-success checkin-pulse-btn" onClick={checkIn}>
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ width: "22px", height: "22px" }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Clock In Shift
              </button>
            ) : activeShift ? (
              <button className="btn checkout-btn" onClick={checkOut}>
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ width: "22px", height: "22px" }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Clock Out Shift {activeShift.date !== today ? `(${activeShift.date})` : ""}
              </button>
            ) : (
              <div className="today-status-badge">
                <svg
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="var(--success)"
                  style={{ width: "24px", height: "24px" }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
                <span>Shift Completed Today</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Shift Status Overview */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Today's Stats Card */}
          <div className="content-panel" style={{ padding: "24px" }}>
            <h2 className="panel-title" style={{ fontSize: "16px", marginBottom: "16px" }}>
              Today's Logs
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Check In:</span>
                <span style={{ fontWeight: "600" }}>{todayRecord ? todayRecord.checkIn : "-- : --"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Check Out:</span>
                <span style={{ fontWeight: "600" }}>
                  {todayRecord && todayRecord.checkOut !== "-" ? todayRecord.checkOut : "-- : --"}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Status:</span>
                <span>
                  {activeShift ? (
                    <span className="badge badge-warning">On Shift</span>
                  ) : hasCompletedToday ? (
                    <span className="badge badge-success">Completed</span>
                  ) : (
                    <span className="badge badge-danger">Not Checked In</span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Monthly Stats */}
          <div className="content-panel" style={{ padding: "24px" }}>
            <h2 className="panel-title" style={{ fontSize: "16px", marginBottom: "16px" }}>
              My Performance
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: "16px", borderRadius: "8px" }}>
                <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Total Days</div>
                <div style={{ fontSize: "24px", fontWeight: "700", marginTop: "4px" }}>{totalPresences}</div>
              </div>
              <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: "16px", borderRadius: "8px" }}>
                <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Fully Closed</div>
                <div style={{ fontSize: "24px", fontWeight: "700", marginTop: "4px" }}>{completedShifts}</div>
              </div>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              style={{ width: "100%", marginTop: "16px" }}
              onClick={() => navigate("/attendance")}
            >
              See Personal Records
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
    </Layout>
  );
}

export default Employee;