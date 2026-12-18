/**
 * Blurred-backdrop delete confirmation modal matching the View modal layout.
 * Displays a warning banner alongside `.details-grid` item details before confirming.
 */
const ConfirmDeleteModal = ({
  open,
  title = "Confirm Deletion",
  subject = "this item",
  message = "This action cannot be undone.",
  details = [],
  confirmLabel = "Delete",
  deleting = false,
  error = "",
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      onClick={() => {
        if (!deleting) onCancel();
      }}
    >
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 460 }}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <button
            type="button"
            className="close-button"
            onClick={onCancel}
            disabled={deleting}
          >
            ×
          </button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 12,
            padding: "14px 16px",
            borderRadius: 10,
            background: "#fef2f2",
            border: "1px solid #fecaca",
            marginBottom: details.length > 0 ? 16 : 20,
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              background: "#fee2e2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#dc2626"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 700, color: "#991b1b", fontSize: 14.5 }}>
              Are you sure you want to delete <strong>{subject}</strong>?
            </p>
            <p style={{ margin: "4px 0 0", color: "#b91c1c", fontSize: 13, lineHeight: 1.45 }}>
              {message}
            </p>
          </div>
        </div>

        {details.length > 0 && (
          <div className="details-grid" style={{ marginBottom: 18 }}>
            {details.map((item) => (
              <div className="detail-item" key={item.label}>
                <span className="detail-label">{item.label}</span>
                <span className="detail-value">{item.value || "—"}</span>
              </div>
            ))}
          </div>
        )}

        {error && (
          <p className="error-message" style={{ marginBottom: 14 }}>
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>

          <button
            type="button"
            className="delete-button"
            onClick={onConfirm}
            disabled={deleting}
            style={{
              background: "#dc2626",
              color: "#fff",
              border: "none",
              padding: "10px 22px",
              borderRadius: 8,
              fontWeight: 600,
              cursor: deleting ? "not-allowed" : "pointer",
              fontSize: 14,
              opacity: deleting ? 0.7 : 1,
            }}
          >
            {deleting ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
