import { useState } from "react";

import api from "../../api/client";
import { useApi } from "../../lib/useApi";
import { ROLES, ROLE_LABELS } from "../../lib/roles";
import ConfirmDeleteModal from "../../components/ConfirmDeleteModal";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  address: "",
  role: ROLES.CUSTOMER,
};

/**
 * Unified user management page.
 * Admin can create / edit / delete users of any role (Admin, Shop Owner, Customer).
 */
const Users = () => {
  const { data, loading, error, reload } = useApi("/api/admin/users");
  const allUsers = data || [];

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  const searchText = search.trim().toLowerCase();

  const filteredUsers = allUsers.filter((user) => {
    if (roleFilter !== "ALL" && user.role !== roleFilter) return false;
    if (!searchText) return true;
    return (
      (user.name || "").toLowerCase().includes(searchText) ||
      (user.email || "").toLowerCase().includes(searchText) ||
      (user.phone || "").includes(searchText) ||
      (user.address || "").toLowerCase().includes(searchText)
    );
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleAdd = () => {
    setEditingUser(null);
    setFormData(emptyForm);
    setActionError("");
    setShowForm(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name || "",
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      address: user.address || "",
      role: user.role || ROLES.CUSTOMER,
    });
    setActionError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setActionError("");

    try {
      if (editingUser) {
        await api.put(`/api/admin/users/${editingUser.id}`, {
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          password: formData.password || null,
          role: formData.role,
        });
      } else {
        await api.post("/api/admin/users", {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          address: formData.address,
          role: formData.role,
        });
      }
      await reload();
      handleCloseForm();
    } catch (err) {
      setActionError(err.message || "Could not save this user.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (user) => {
    setDeleteError("");
    setDeleteTarget(user);
  };

  const handleDeleteCancel = () => {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteError("");
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    setActionError("");
    try {
      await api.delete(`/api/admin/users/${deleteTarget.id}`);
      await reload();
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err.message || "Could not delete this user.");
    } finally {
      setDeleting(false);
    }
  };

  const handleView = (user) => {
    setViewingUser(user);
  };

  const handleCloseView = () => {
    setViewingUser(null);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingUser(null);
    setFormData(emptyForm);
  };

  return (
    <div className="users-page">

      {/* Page Header */}
      <div className="page-header">

        <div>
          <h1>Users</h1>
          <p>Manage all users — Admins, Shop Owners, and Customers.</p>
        </div>

        <button
          className="primary-button"
          onClick={handleAdd}
        >
          + Add User
        </button>

      </div>

      {/* Search & Filter */}
      <div className="search-box" style={{ display: "flex", gap: "12px", alignItems: "center" }}>

        <input
          type="text"
          placeholder="Search users by name, email, phone or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid #ddd" }}
        >
          <option value="ALL">All Roles</option>
          <option value={ROLES.ADMIN}>Admin</option>
          <option value={ROLES.SHOP_OWNER}>Shop Owner</option>
          <option value={ROLES.CUSTOMER}>Customer</option>
        </select>

      </div>

      {(error || actionError) && (
        <p className="error-message">{actionError || error}</p>
      )}

      {/* Users Table */}
      <div className="table-container">

        <table>

          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Company</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="6" className="empty-message">
                  Loading users...
                </td>
              </tr>

            ) : filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (

                <tr key={user.id}>

                  <td>{user.name}</td>

                  <td>{user.email}</td>

                  <td>{user.phone || "—"}</td>

                  <td>{user.address || "—"}</td>

                  <td>
                    <span className={`role-badge role-${user.role?.toLowerCase()}`}>
                      {ROLE_LABELS[user.role] || user.role}
                    </span>
                  </td>

                  <td>

                    <div className="table-actions">

                      <button
                        className="view-button"
                        onClick={() => handleView(user)}
                      >
                        View
                      </button>

                      <button
                        className="edit-button"
                        onClick={() => handleEdit(user)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDeleteClick(user)}
                      >
                        Delete
                      </button>

                    </div>

                  </td>

                </tr>

              ))
            ) : (

              <tr>
                <td colSpan="6" className="empty-message">
                  No users found.
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

      {/* Add / Edit User Modal */}
      {showForm && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <h2>
                {editingUser ? "Edit User" : "Add User"}
              </h2>

              <button
                className="close-button"
                onClick={handleCloseForm}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!!editingUser}
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  {editingUser
                    ? "New Password (leave blank to keep)"
                    : "Password"}
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder={
                    editingUser
                      ? "Leave blank to keep the current password"
                      : "Enter a password"
                  }
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required={!editingUser}
                />
              </div>

              <div className="form-group">
                <label>Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value={ROLES.CUSTOMER}>Customer</option>
                  <option value={ROLES.SHOP_OWNER}>Shop Owner</option>
                  <option value={ROLES.ADMIN}>Admin</option>
                </select>
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Company</label>
                <input
                  type="text"
                  name="address"
                  placeholder="Enter company name"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>

              {actionError && (
                <p className="error-message">{actionError}</p>
              )}

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCloseForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingUser
                    ? "Save Changes"
                    : "Add User"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* View User Details Modal */}
      {viewingUser && (
        <div className="modal-overlay" onClick={handleCloseView}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Details</h2>
              <button className="close-button" onClick={handleCloseView}>
                ×
              </button>
            </div>

            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Name</span>
                <span className="detail-value">{viewingUser.name}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Email</span>
                <span className="detail-value">{viewingUser.email}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Role</span>
                <span className="detail-value">
                  <span className={`role-badge role-${viewingUser.role?.toLowerCase()}`}>
                    {ROLE_LABELS[viewingUser.role] || viewingUser.role}
                  </span>
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Phone</span>
                <span className="detail-value">{viewingUser.phone || "—"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Company</span>
                <span className="detail-value">{viewingUser.address || "—"}</span>
              </div>

              {viewingUser.createdAt && (
                <div className="detail-item">
                  <span className="detail-label">Created At</span>
                  <span className="detail-value">
                    {new Date(viewingUser.createdAt).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={handleCloseView}
              >
                Close
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  const target = viewingUser;
                  handleCloseView();
                  handleEdit(target);
                }}
              >
                Edit User
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={!!deleteTarget}
        title="Delete User"
        subject={
          deleteTarget
            ? `${deleteTarget.name} (${ROLE_LABELS[deleteTarget.role] || deleteTarget.role})`
            : "this user"
        }
        message="This will permanently remove the user account and access permissions. This action cannot be undone."
        confirmLabel="Delete User"
        deleting={deleting}
        error={deleteError}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        details={
          deleteTarget
            ? [
                { label: "Name", value: deleteTarget.name },
                { label: "Email", value: deleteTarget.email },
                { label: "Role", value: ROLE_LABELS[deleteTarget.role] || deleteTarget.role },
                { label: "Phone", value: deleteTarget.phone },
                { label: "Company", value: deleteTarget.address },
              ]
            : []
        }
      />

    </div>
  );
};

export default Users;
