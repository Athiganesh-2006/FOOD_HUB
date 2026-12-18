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

const Customers = () => {
  // GET /api/admin/customers -> UserDTO[]
  const { data, loading, error, reload } = useApi("/api/admin/customers");
  const customers = data || [];

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [viewingCustomer, setViewingCustomer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  const searchText = search.trim().toLowerCase();

  const filteredCustomers = customers.filter((customer) => {
    if (!searchText) return true;
    return (
      (customer.name || "").toLowerCase().includes(searchText) ||
      (customer.email || "").toLowerCase().includes(searchText) ||
      (customer.phone || "").includes(searchText) ||
      (customer.address || "").toLowerCase().includes(searchText)
    );
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleAdd = () => {
    setEditingCustomer(null);
    setFormData(emptyForm);
    setActionError("");
    setShowForm(true);
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);

    setFormData({
      name: customer.name || "",
      email: customer.email || "",
      password: "",
      phone: customer.phone || "",
      address: customer.address || "",
      role: customer.role || ROLES.CUSTOMER,
    });

    setActionError("");
    setShowForm(true);
  };

  // POST /api/admin/customers  |  PUT /api/admin/customers/{id}
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setActionError("");

    try {
      if (editingCustomer) {
        await api.put(`/api/admin/users/${editingCustomer.id}`, {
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
      setActionError(err.message || "Could not save this customer.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE /api/admin/customers/{id}
  const handleDeleteClick = (customer) => {
    setDeleteError("");
    setDeleteTarget(customer);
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
      setDeleteError(err.message || "Could not delete this customer.");
    } finally {
      setDeleting(false);
    }
  };

  const handleView = (customer) => {
    setViewingCustomer(customer);
  };

  const handleCloseView = () => {
    setViewingCustomer(null);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingCustomer(null);
    setFormData(emptyForm);
  };

  return (
    <div className="customers-page">

      {/* Page Header */}
      <div className="page-header">

        <div>
          <h1>Customers</h1>
          <p>Manage Q-Free customers.</p>
        </div>

        <button
          className="primary-button"
          onClick={handleAdd}
        >
          + Add Customer
        </button>

      </div>

      {/* Search */}
      <div className="search-box">

        <input
          type="text"
          placeholder="Search customers by name, email, phone or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      {(error || actionError) && (
        <p className="error-message">{actionError || error}</p>
      )}

      {/* Customer Table */}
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
                  Loading customers...
                </td>
              </tr>

            ) : filteredCustomers.length > 0 ? (
              filteredCustomers.map((customer) => (

                <tr key={customer.id}>

                  <td>{customer.name}</td>

                  <td>{customer.email}</td>

                  <td>{customer.phone || "—"}</td>

                  <td>{customer.address || "—"}</td>

                  <td>
                    <span className="role-badge">
                      {ROLE_LABELS[customer.role] || customer.role || "Customer"}
                    </span>
                  </td>

                  <td>

                    <div className="table-actions">

                      <button
                        className="view-button"
                        onClick={() => handleView(customer)}
                      >
                        View
                      </button>

                      <button
                        className="edit-button"
                        onClick={() => handleEdit(customer)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDeleteClick(customer)}
                      >
                        Delete
                      </button>

                    </div>

                  </td>

                </tr>

              ))
            ) : (

              <tr>
                <td
                  colSpan="6"
                  className="empty-message"
                >
                  No customers found.
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

      {/* Add / Edit Customer Modal */}
      {showForm && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <h2>
                {editingCustomer
                  ? "Edit Customer"
                  : "Add Customer"}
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
                  placeholder="Enter customer name"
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
                  disabled={!!editingCustomer}
                  required
                />

              </div>

              <div className="form-group">

                <label>
                  {editingCustomer
                    ? "New Password (leave blank to keep)"
                    : "Password"}
                </label>

                <input
                  type="password"
                  name="password"
                  placeholder={
                    editingCustomer
                      ? "Leave blank to keep the current password"
                      : "Enter a password"
                  }
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required={!editingCustomer}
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
                    : editingCustomer
                    ? "Save Changes"
                    : "Add Customer"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* View Customer Details Modal */}
      {viewingCustomer && (
        <div className="modal-overlay" onClick={handleCloseView}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Customer Details</h2>
              <button className="close-button" onClick={handleCloseView}>
                ×
              </button>
            </div>

            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Name</span>
                <span className="detail-value">{viewingCustomer.name}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Email</span>
                <span className="detail-value">{viewingCustomer.email}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Role</span>
                <span className="detail-value">
                  <span className="role-badge">
                    {ROLE_LABELS[viewingCustomer.role] || viewingCustomer.role || "Customer"}
                  </span>
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Phone</span>
                <span className="detail-value">{viewingCustomer.phone || "—"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Company</span>
                <span className="detail-value">{viewingCustomer.address || "—"}</span>
              </div>

              {viewingCustomer.createdAt && (
                <div className="detail-item">
                  <span className="detail-label">Created At</span>
                  <span className="detail-value">
                    {new Date(viewingCustomer.createdAt).toLocaleString()}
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
                  const target = viewingCustomer;
                  handleCloseView();
                  handleEdit(target);
                }}
              >
                Edit Customer
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={!!deleteTarget}
        title="Delete Customer"
        subject={deleteTarget?.name || "this customer"}
        message="This will permanently remove the customer account. This action cannot be undone."
        confirmLabel="Delete Customer"
        deleting={deleting}
        error={deleteError}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        details={
          deleteTarget
            ? [
                { label: "Name", value: deleteTarget.name },
                { label: "Email", value: deleteTarget.email },
                { label: "Phone", value: deleteTarget.phone },
                { label: "Company", value: deleteTarget.address },
              ]
            : []
        }
      />

    </div>
  );
};

export default Customers;
