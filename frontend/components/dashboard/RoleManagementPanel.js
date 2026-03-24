import { useState } from "react";

export function RoleManagementPanel({ users = [], currentUserRole, onUpdateRole }) {
  const [busyEmail, setBusyEmail] = useState("");

  async function handleChange(email, role) {
    try {
      setBusyEmail(email);
      await onUpdateRole?.(email, role);
    } finally {
      setBusyEmail("");
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Role Management</h2>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Current Role</th>
              <th>Change Role</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={3} className="empty-row">
                  No users available
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.email}>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge ${user.role}`}>{user.role}</span>
                  </td>
                  <td>
                    {currentUserRole === "admin" ? (
                      <select
                        defaultValue={user.role}
                        disabled={busyEmail === user.email}
                        onChange={(e) => handleChange(user.email, e.target.value)}
                      >
                        <option value="admin">admin</option>
                        <option value="operator">operator</option>
                        <option value="viewer">viewer</option>
                      </select>
                    ) : (
                      <span className="muted-text">Admin only</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

