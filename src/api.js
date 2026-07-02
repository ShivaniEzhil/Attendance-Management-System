/**
 * api.js
 * Centralized API helper for all backend calls.
 * Base URL automatically uses Vite proxy in dev, direct URL in prod.
 */

const BASE_URL = "/api";

/**
 * apiFetch - wrapper around fetch with JSON handling and error surfacing.
 * @param {string} endpoint  - path after /api  e.g. "/login"
 * @param {object} options   - standard fetch options (method, body, etc.)
 * @returns {Promise<any>}   - parsed JSON response
 */
export async function apiFetch(endpoint, options = {}) {
  const config = {
    headers: { "Content-Type": "application/json" },
    ...options,
  };

  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    // Throw the server's error message so callers can display it
    throw new Error(data.error || "An unexpected error occurred.");
  }

  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const loginUser = (email, password) =>
  apiFetch("/login", { method: "POST", body: { email, password } });

// ── Users ─────────────────────────────────────────────────────────────────────
export const fetchUsers     = ()         => apiFetch("/users");
export const createUser     = (data)     => apiFetch("/users", { method: "POST", body: data });
export const updateUser     = (id, data) => apiFetch(`/users/${id}`, { method: "PUT", body: data });
export const deleteUser     = (id)       => apiFetch(`/users/${id}`, { method: "DELETE" });

// ── Attendance ────────────────────────────────────────────────────────────────
export const fetchAttendance = (userId, role) =>
  apiFetch(`/attendance?userId=${userId}&role=${role}`);

export const checkInAPI = (userId, name) =>
  apiFetch("/attendance/checkin", { method: "POST", body: { userId, name } });

export const checkOutAPI = (userId) =>
  apiFetch("/attendance/checkout", { method: "PUT", body: { userId } });
