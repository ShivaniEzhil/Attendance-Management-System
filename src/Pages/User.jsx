import React, { useState, useEffect } from "react";
import Layout from "../Components/Layout";
import AlertNotification from "../Components/AlertNotification";

function Users() {
  const [users, setUsers] = useState([]);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee",
  });
  const [editingId, setEditingId] = useState(null);

  // Custom modal states
  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
    confirmCallback: null,
  });
  
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  useEffect(() => {
    fetchUsers();

    const user = JSON.parse(sessionStorage.getItem("loggedInUser"));
    if (user) {
      setLoggedInUser(user);
    }
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/users");
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setNewUser({
      ...newUser,
      [e.target.name]: e.target.value,
    });
  };

  const saveUser = async (e) => {
    e.preventDefault();

    if (
      !newUser.name ||
      !newUser.email ||
      (!editingId && !newUser.password)
    ) {
      setAlertConfig({
        isOpen: true,
        title: "Incomplete Fields",
        message: "Please fill in all the fields.",
        type: "warning",
      });
      return;
    }

    try {
      let response;

      if (editingId) {
        response = await fetch(`http://localhost:5000/api/users/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newUser),
        });
      } else {
        response = await fetch("http://localhost:5000/api/users", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newUser),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      await fetchUsers();

      setAlertConfig({
        isOpen: true,
        title: editingId ? "User Updated" : "User Created",
        message: editingId
          ? "User updated successfully."
          : "User created successfully.",
        type: "success",
      });

      setEditingId(null);

      setNewUser({
        name: "",
        email: "",
        password: "",
        role: "employee",
      });
    } catch (err) {
      setAlertConfig({
        isOpen: true,
        title: "Error",
        message: err.message,
        type: "danger",
      });
    }
  };

  // Edit User
  const editUser = (user) => {
    setNewUser({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
    });
    setEditingId(user.id);
  };

  // Cancel Edit
  const cancelEdit = () => {
    setEditingId(null);
    setNewUser({
      name: "",
      email: "",
      password: "",
      role: "employee",
    });
  };

  // Delete User Confirmation
  const requestDelete = (user) => {
    if (user.role === "admin") {
      setAlertConfig({
        isOpen: true,
        title: "Action Forbidden",
        message: "Administrator accounts cannot be deleted to ensure system stability.",
        type: "danger",
      });
      return;
    }

    if (loggedInUser && user.id === loggedInUser.id) {
      setAlertConfig({
        isOpen: true,
        title: "Action Forbidden",
        message: "You cannot delete your own logged-in administrator account.",
        type: "danger",
      });
      return;
    }

    setConfirmConfig({
      isOpen: true,
      title: "Delete User?",
      message: `Are you sure you want to permanently delete the profile for ${user.name}? This will revoke their portal access.`,
      onConfirm: () => performDelete(user.id),
    });
  };

  // Perform Delete
  const performDelete = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/users/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error);
      }

      await fetchUsers();

      setConfirmConfig({
        isOpen: false,
        title: "",
        message: "",
        onConfirm: null,
      });

      setAlertConfig({
        isOpen: true,
        title: "User Deleted",
        message: data.message,
        type: "success",
      });
    } catch (err) {
      setAlertConfig({
        isOpen: true,
        title: "Error",
        message: err.message,
        type: "danger",
      });
    }
  };

  // Search filter
  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout title="User Management" subtitle="Create, edit, and inspect active employee records">
      {/* Form Panel: Create / Edit User */}
      <div className="content-panel" style={{ marginBottom: "32px" }}>
        <h2 className="panel-title" style={{ marginBottom: "20px" }}>
          {editingId ? `Modify User Details: ${newUser.name}` : "Create New User Profile"}
        </h2>

        <form onSubmit={saveUser}>
          <div className="form-group-row">
            <div className="form-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                className="input-control"
                placeholder="e.g. John Doe"
                value={newUser.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                className="input-control"
                placeholder="e.g. john@company.com"
                value={newUser.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label>Security Password</label>
              <input
                type="password"
                name="password"
                className="input-control"
                placeholder="Enter password"
                value={newUser.password}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label>System Role</label>
              <select
                name="role"
                className="input-control"
                value={newUser.role}
                onChange={handleChange}
              >
                <option value="employee">Employee / Staff</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              {editingId ? "Update Profile" : "Register Profile"}
            </button>
          </div>
        </form>
      </div>

      {/* Profiles List Panel */}
      <div className="content-panel">
        <div className="content-panel-header">
          <h2 className="panel-title">Registered Accounts</h2>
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
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="table-responsive">
          {filteredUsers.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Profile Name</th>
                  <th>Email</th>
                  <th>System Role</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td style={{ fontWeight: 600 }}>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge badge-${user.role}`}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ marginRight: "8px" }}
                        onClick={() => editUser(user)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => requestDelete(user)}
                        disabled={user.role === "admin"}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
              {searchQuery ? "No search results match your criteria." : "No registered user profiles."}
            </div>
          )}
        </div>
      </div>

      {/* Info/Success Alerts */}
      <AlertNotification
        isOpen={alertConfig.isOpen}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onConfirm={() => setAlertConfig({ ...alertConfig, isOpen: false })}
      />

      {/* Confirmation Alerts */}
      <AlertNotification
        isOpen={confirmConfig.isOpen}
        title={confirmConfig.title}
        message={confirmConfig.message}
        type="danger"
        confirmText="Confirm Delete"
        cancelText="Keep User"
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
      />
    </Layout>
  );
}

export default Users;