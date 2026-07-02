import React, { useEffect, useState } from "react";
import Layout from "../Components/Layout";
import AlertNotification from "../Components/AlertNotification";

function Attendance() {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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
  }, []);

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
        title: "Already Marked",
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
      title: "Check In Success",
      message: `Checked in successfully at ${newRecord.checkIn}.`,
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

    setAlertConfig({
      isOpen: true,
      title: "Check Out Success",
      message: `Checked out successfully at ${closedTime}.`,
      type: "success",
    });
  };

  // Filter logic
  let recordsToDisplay = loggedInUser?.role === "admin"
    ? attendance
    : attendance.filter((r) => r.email === loggedInUser?.email);

  // Apply search query (admin only)
  if (loggedInUser?.role === "admin" && searchQuery) {
    recordsToDisplay = recordsToDisplay.filter(
      (r) =>
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  // Apply date filter
  if (dateFilter) {
    const [year, month, day] = dateFilter.split("-");
    const formattedFilterDate = new Date(year, month - 1, day).toLocaleDateString();
    recordsToDisplay = recordsToDisplay.filter((r) => r.date === formattedFilterDate);
  }

  // Apply status filter
  if (statusFilter !== "all") {
    recordsToDisplay = recordsToDisplay.filter((r) => {
      if (statusFilter === "active") return r.checkOut === "-";
      if (statusFilter === "completed") return r.checkOut !== "-";
      return true;
    });
  }

  // Export CSV Handler
  const handleExportCSV = () => {
    if (recordsToDisplay.length === 0) {
      setAlertConfig({
        isOpen: true,
        title: "No Data",
        message: "There are no attendance records to export based on current filters.",
        type: "warning",
      });
      return;
    }

    const headers = ["Name", "Email", "Date", "Check In", "Check Out"];
    const csvRows = [headers.join(",")];

    recordsToDisplay.forEach((r) => {
      csvRows.push(
        [
          `"${r.name.replace(/"/g, '""')}"`,
          `"${r.email.replace(/"/g, '""')}"`,
          `"${r.date}"`,
          `"${r.checkIn}"`,
          `"${r.checkOut}"`,
        ].join(",")
      );
    });

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Attendance_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasActiveShift = () => {
    if (!loggedInUser) return false;
    return attendance.some((r) => r.email === loggedInUser.email && r.checkOut === "-");
  };

  const hasCompletedToday = () => {
    if (!loggedInUser) return false;
    const today = new Date().toLocaleDateString();
    return attendance.some((r) => r.email === loggedInUser.email && r.date === today && r.checkOut !== "-");
  };

  return (
    <Layout title="Attendance Logs" subtitle="Search and audit registered check-in records">
      {/* Employee Quick Actions */}
      {loggedInUser?.role === "employee" && (
        <div className="content-panel" style={{ marginBottom: "32px", padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: 700 }}>Quick Punch</h3>
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                className="btn btn-success btn-sm"
                onClick={checkIn}
                disabled={hasActiveShift() || hasCompletedToday()}
              >
                Check In
              </button>
              <button
                className="btn btn-sm checkout-btn"
                style={{ padding: "6px 12px", fontSize: "13px" }}
                onClick={checkOut}
                disabled={!hasActiveShift()}
              >
                Check Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters Area */}
      <div className="content-panel">
        <div className="filters-bar">
          <div style={{ display: "flex", gap: "16px", flexGrow: 1, flexWrap: "wrap" }}>
            {loggedInUser?.role === "admin" && (
              <div className="search-input-wrapper">
                <svg
                  className="search-icon"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  style={{ width: "18px", height: "18px" }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  className="input-control"
                  placeholder="Search staff name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}

            <input
              type="date"
              className="input-control"
              style={{ width: "180px" }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />

            <select
              className="input-control"
              style={{ width: "180px" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Shifts</option>
              <option value="active">Active (On Shift)</option>
              <option value="completed">Completed (Closed)</option>
            </select>
          </div>

          <div className="filter-actions">
            {(searchQuery || dateFilter || statusFilter !== "all") && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchQuery("");
                  setDateFilter("");
                  setStatusFilter("all");
                }}
              >
                Clear Filters
              </button>
            )}
            <button className="btn btn-primary btn-sm" onClick={handleExportCSV}>
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ width: "16px", height: "16px", marginRight: "4px" }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>
          </div>
        </div>

        {/* Table View */}
        <div className="table-responsive">
          {recordsToDisplay.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Email</th>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recordsToDisplay.map((record, index) => (
                  <tr key={index}>
                    <td style={{ fontWeight: 600 }}>{record.name}</td>
                    <td>{record.email}</td>
                    <td>{record.date}</td>
                    <td>
                      <span className="badge badge-success">{record.checkIn}</span>
                    </td>
                    <td>
                      <span className={record.checkOut === "-" ? "" : "badge badge-employee"}>
                        {record.checkOut} {record.checkOutDate && record.checkOutDate !== record.date ? `(${record.checkOutDate})` : ""}
                      </span>
                    </td>
                    <td>
                      {record.checkOut === "-" ? (
                        <span className="badge badge-warning">On Shift</span>
                      ) : (
                        <span className="badge badge-success">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
              No attendance logs found matching the filters.
            </div>
          )}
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

export default Attendance;