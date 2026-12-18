import { useState } from "react";

import api from "../../api/client";
import { useApi } from "../../lib/useApi";
import ImageUploader from "../../components/ImageUploader";

const MyShop = () => {
  // GET /api/shop-owner/shop -> the owner's own shop (resolved from JWT)
  const { data: shop, loading, error, reload } = useApi("/api/shop-owner/shop");

  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    address: "",
    description: "",
    imageUrl: "",
  });

  // PATCH /api/shop-owner/shop/toggle -> OPEN <-> CLOSED
  const handleToggle = async () => {
    setBusy(true);
    setActionError("");
    try {
      await api.patch("/api/shop-owner/shop/toggle");
      await reload();
    } catch (e) {
      setActionError(e.message || "Could not update the shop status.");
    } finally {
      setBusy(false);
    }
  };

  const handleOpenEdit = () => {
    if (!shop) return;
    setEditForm({
      name: shop.name || "",
      phone: shop.phone || "",
      address: shop.address || "",
      description: shop.description || "",
      imageUrl: shop.imageUrl || "",
    });
    setActionError("");
    setShowEditModal(true);
  };

  const handleCloseEdit = () => {
    setShowEditModal(false);
  };

  const handleSaveShop = async (e) => {
    e.preventDefault();
    setSaving(true);
    setActionError("");

    try {
      await api.put("/api/shop-owner/shop", {
        name: editForm.name,
        phone: editForm.phone,
        address: editForm.address,
        description: editForm.description,
        imageUrl: editForm.imageUrl || null,
      });
      await reload();
      handleCloseEdit();
    } catch (err) {
      setActionError(err.message || "Failed to update shop details.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="my-shop-page">
        <p className="empty-message">Loading your shop...</p>
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="my-shop-page">
        <div className="empty-message">
          <h2>No shop found</h2>
          <p>{error || "There is no shop assigned to your account yet."}</p>
        </div>
      </div>
    );
  }

  const isOpen = shop.availability === "OPEN";

  return (
    <div className="my-shop-page">

      <div className="page-title shop-page-header">
        <div>
          <h1>My Shop</h1>
          <p>Manage your shop branding, photos, and information.</p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className="secondary-button"
            onClick={handleOpenEdit}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
            Edit Details & Photo
          </button>

          <button
            className="primary-button"
            onClick={handleToggle}
            disabled={busy}
          >
            {busy ? "Updating..." : isOpen ? "Close Shop" : "Open Shop"}
          </button>
        </div>
      </div>

      {actionError && <p className="error-message">{actionError}</p>}

      <div className="my-shop-card" style={{ padding: 0, overflow: "hidden" }}>

        {/* Shop Cover Banner Image */}
        <div
          style={{
            height: "220px",
            background: shop.imageUrl
              ? `url('${shop.imageUrl}') center/cover no-repeat`
              : "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
            position: "relative",
            display: "flex",
            alignItems: "flex-end",
            padding: "20px 30px",
          }}
        >
          {!shop.imageUrl && (
            <div style={{ color: "#fff", opacity: 0.9, fontSize: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              No cover photo uploaded yet. Click "Edit Details & Photo" to add one.
            </div>
          )}

          <div
            style={{
              position: "absolute",
              right: "20px",
              bottom: "20px",
              background: "rgba(15,23,42,0.75)",
              backdropFilter: "blur(6px)",
              color: "#fff",
              padding: "6px 14px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
            onClick={handleOpenEdit}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
              <circle cx="12" cy="13" r="4"></circle>
            </svg>
            Change Cover Photo
          </div>
        </div>

        <div style={{ padding: "30px 40px" }}>

          <div className="shop-header">
            <div>
              <h2>{shop.name}</h2>
              <span className={isOpen ? "status-active" : "status-inactive"}>
                {isOpen ? "Open" : "Closed"}
              </span>
            </div>
          </div>

          <div className="shop-details">
            <div className="shop-detail">
              <span>Owner Name</span>
              <strong>{shop.shopOwnerName || "—"}</strong>
            </div>

            <div className="shop-detail">
              <span>Email</span>
              <strong>{shop.shopOwnerEmail || "—"}</strong>
            </div>

            <div className="shop-detail">
              <span>Phone</span>
              <strong>{shop.phone || "—"}</strong>
            </div>

            <div className="shop-detail">
              <span>Address</span>
              <strong>{shop.address || "—"}</strong>
            </div>

            <div className="shop-detail" style={{ gridColumn: "1 / -1" }}>
              <span>Description</span>
              <strong>{shop.description || "—"}</strong>
            </div>
          </div>

        </div>

      </div>

      {/* Edit Shop & Photo Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={handleCloseEdit}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "520px" }}>
            <div className="modal-header">
              <h2>Edit Shop & Photo</h2>
              <button className="close-button" onClick={handleCloseEdit}>
                ×
              </button>
            </div>

            <form onSubmit={handleSaveShop}>

              <ImageUploader
                value={editForm.imageUrl}
                onChange={(url) => setEditForm({ ...editForm, imageUrl: url })}
                folder="shops"
                label="Shop Cover Photo / Logo"
                helperText="Upload banner or store photo (16:9 recommended, max 5MB)"
                aspectRatio="16/9"
              />

              <div className="form-group">
                <label>Shop Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Address / Location</label>
                <input
                  type="text"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Shop Description</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows={3}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCloseEdit}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Shop Changes"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default MyShop;
