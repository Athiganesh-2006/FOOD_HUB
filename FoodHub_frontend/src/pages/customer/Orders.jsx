import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../api/client";
import { useApi } from "../../lib/useApi";
import OrderTracker from "../../components/OrderTracker";
import {
  dateTime,
  inr,
  minutesLabel,
  prettyStatus,
  timeOnly,
} from "../../lib/format";

const CustomerOrders = () => {
  const navigate = useNavigate();
  const [busyCancelId, setBusyCancelId] = useState(null);
  const [cancelError, setCancelError] = useState("");
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [viewingOrder, setViewingOrder] = useState(null);

  // GET /api/customer/orders -> OrderDTO[] for the authenticated customer.
  const { data, loading, error, reload } = useApi("/api/customer/orders", {
    pollMs: 5000,
  });
  const orders = data || [];

  const handleViewOrder = (order) => {
    setViewingOrder(order);
  };

  const handleCloseView = () => {
    setViewingOrder(null);
  };

  const handleCancelClick = (order) => {
    setCancelError("");
    setOrderToCancel(order);
  };

  const handleCancelClose = () => {
    setOrderToCancel(null);
  };

  const handleConfirmCancel = async () => {
    if (!orderToCancel) return;
    setBusyCancelId(orderToCancel.id);
    setCancelError("");
    try {
      await api.post(`/api/customer/orders/${orderToCancel.id}/cancel`);
      setOrderToCancel(null);
      setViewingOrder(null);
      reload();
    } catch (e) {
      setCancelError(e.response?.data?.message || e.message || "Failed to cancel order");
    } finally {
      setBusyCancelId(null);
    }
  };

  return (
    <div className="orders-page">
      <div className="page-title orders-page-header">
        <div>
          <h1>My Campus Orders</h1>
          <p>Real-time preparation tracking across campus kitchens.</p>
        </div>

        <button className="secondary-button" onClick={reload}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "middle", marginRight: 5 }}>
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
          Refresh Status
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}
      {cancelError && <p className="error-message">{cancelError}</p>}

      {loading && orders.length === 0 ? (
        <p className="empty-message">Connecting to campus order tracking...</p>
      ) : orders.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-cart-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
          </div>
          <h2>No orders placed yet</h2>
          <p>Your orders will appear here once you place one from campus kitchens.</p>
          <button
            className="primary-button"
            onClick={() => navigate("/customer/home")}
          >
            Explore Food
          </button>
        </div>
      ) : (
        <div className="customer-orders-list">
          {orders.map((order) => {
            const formattedId = `ORD-${String(order.id).padStart(4, "0")}`;
            const isCancelled = order.orderStatus === "REJECTED";

            // Group items by shop for quick preview
            const itemsByShop = (order.items || []).reduce((acc, item) => {
              const shopKey = item.shopName || "Campus Kitchen";
              if (!acc[shopKey]) acc[shopKey] = [];
              acc[shopKey].push(item);
              return acc;
            }, {});

            const totalItemQty = (order.items || []).reduce((sum, it) => sum + (it.quantity || 1), 0);
            const kitchenNames = Object.keys(itemsByShop).join(", ");

            return (
              <div
                className="customer-order-card is-collapsed"
                key={order.id}
                onClick={() => handleViewOrder(order)}
                style={{ cursor: "pointer" }}
              >
                {/* Compact Row Strip */}
                <div className="customer-order-header is-clickable">
                  <div className="customer-order-ref-box">
                    <div className="order-ticket-tag">
                      <span className="order-ticket-prefix">REF</span>
                      <span className="order-ticket-num">#{formattedId}</span>
                    </div>
                    <div className="order-ref-meta">
                      <span className="order-timestamp">
                        {dateTime(order.placedAt || order.createdAt)}
                      </span>
                      <span className="order-items-snippet">
                        {totalItemQty} {totalItemQty === 1 ? "dish" : "dishes"} · {kitchenNames}
                      </span>
                    </div>
                  </div>

                  <div className="order-header-status">
                    <span
                      className={`status-pill ${
                        isCancelled
                          ? "status-rejected"
                          : order.fulfillmentStatus === "COMPLETED"
                          ? "status-completed"
                          : "status-active"
                      }`}
                    >
                      {isCancelled
                        ? "Cancelled / Declined"
                        : prettyStatus(order.fulfillmentStatus)}
                    </span>

                    <strong className="order-total-price">{inr(order.totalAmount)}</strong>

                    <button
                      type="button"
                      className="view-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewOrder(order);
                      }}
                      style={{
                        padding: "7px 16px",
                        borderRadius: "9999px",
                        fontWeight: 600,
                        fontSize: "13px",
                        cursor: "pointer",
                        background: "var(--primary-light)",
                        color: "var(--primary)",
                        border: "1px solid #bbf7d0",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                      <span>View</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Order Details Modal (with Blurred Backdrop) */}
      {viewingOrder && (() => {
        const formattedId = `ORD-${String(viewingOrder.id).padStart(4, "0")}`;
        const isCancellable =
          viewingOrder.fulfillmentStatus === "ORDER_PLACED" &&
          viewingOrder.orderStatus === "PENDING";
        const isCancelled = viewingOrder.orderStatus === "REJECTED";

        const itemsByShop = (viewingOrder.items || []).reduce((acc, item) => {
          const shopKey = item.shopName || "Campus Kitchen";
          if (!acc[shopKey]) acc[shopKey] = [];
          acc[shopKey].push(item);
          return acc;
        }, {});

        return (
          <div className="modal-overlay" onClick={handleCloseView}>
            <div
              className="modal"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: 620, width: "100%", maxHeight: "90vh", overflowY: "auto" }}
            >
              {/* Modal Header */}
              <div className="modal-header" style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div className="order-ticket-tag">
                    <span className="order-ticket-prefix">REF</span>
                    <span className="order-ticket-num">#{formattedId}</span>
                  </div>
                  <span
                    className={`status-pill ${
                      isCancelled
                        ? "status-rejected"
                        : viewingOrder.fulfillmentStatus === "COMPLETED"
                        ? "status-completed"
                        : "status-active"
                    }`}
                  >
                    {isCancelled
                      ? "Cancelled / Declined"
                      : prettyStatus(viewingOrder.fulfillmentStatus)}
                  </span>
                </div>

                <button className="close-button" onClick={handleCloseView}>
                  ×
                </button>
              </div>

              {/* Order Meta Strip */}
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 14px",
                background: "#f8fafc",
                borderRadius: 8,
                border: "1px solid #e2e8f0",
                marginBottom: 18,
                fontSize: 13,
              }}>
                <span style={{ color: "#64748b" }}>
                  Placed on: <strong style={{ color: "#0f172a" }}>{dateTime(viewingOrder.placedAt || viewingOrder.createdAt)}</strong>
                </span>
                <span style={{ color: "#64748b" }}>
                  Payment: <strong style={{ color: "#16a34a" }}>{viewingOrder.paymentStatus || "PAID"}</strong>
                </span>
              </div>

              {/* Fulfillment Timeline Tracker (Unless Cancelled) */}
              {!isCancelled ? (
                <div className="order-body" style={{ marginBottom: 20 }}>
                  <div className="order-tracking">
                    <OrderTracker order={viewingOrder} />

                    <p className="order-estimate" style={{ marginTop: 12 }}>
                      Preparation time estimate:{" "}
                      <strong>{minutesLabel(viewingOrder.estimatedPrepMinutes)}</strong>
                      {viewingOrder.estimatedReadyAt && (
                        <>
                          {" · pickup around "}
                          <strong>{timeOnly(viewingOrder.estimatedReadyAt)}</strong>
                        </>
                      )}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="order-cancelled-notice" style={{ marginBottom: 20 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="15" y1="9" x2="9" y2="15"></line>
                    <line x1="9" y1="9" x2="15" y2="15"></line>
                  </svg>
                  <span>This order was cancelled and refunded.</span>
                </div>
              )}

              {/* Participating Kitchens & Sub-orders */}
              <div className="order-suborders-container" style={{ marginBottom: 20 }}>
                <span className="suborders-label">
                  PARTICIPATING KITCHENS ({Object.keys(itemsByShop).length})
                </span>

                {Object.entries(itemsByShop).map(([shopName, shopItems], sIdx) => {
                  const shopSubtotal = shopItems.reduce(
                    (sum, it) => sum + Number(it.price || 0) * it.quantity,
                    0
                  );
                  const itemStatus = shopItems[0]?.itemStatus || viewingOrder.orderStatus;

                  return (
                    <div className="order-shop-group" key={shopName} style={{ marginBottom: 12 }}>
                      <div className="order-shop-group-header">
                        <div className="shop-group-left">
                          <span className="shop-group-idx">KITCHEN {sIdx + 1}</span>
                          <strong>{shopName}</strong>
                        </div>

                        <div className="shop-group-right">
                          <span className={`item-status-tag status-${(itemStatus || "PENDING").toLowerCase()}`}>
                            {itemStatus === "ACCEPTED"
                              ? "Accepted by Kitchen"
                              : itemStatus === "REJECTED"
                              ? "Declined"
                              : itemStatus === "COMPLETED"
                              ? "Fulfilled"
                              : "Awaiting Acceptance"}
                          </span>
                          <span className="shop-group-subtotal">{inr(shopSubtotal)}</span>
                        </div>
                      </div>

                      {/* Items under this shop */}
                      <div className="order-shop-items-list">
                        {shopItems.map((item) => (
                          <div className="order-shop-item-row" key={item.id}>
                            <span className="item-name-qty">
                              {item.foodName} × {item.quantity}
                            </span>
                            <strong className="item-total-price">
                              {inr(Number(item.price) * item.quantity)}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Total Summary Row */}
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 16px",
                borderRadius: 8,
                background: "#f1f5f9",
                marginBottom: 20,
              }}>
                <span style={{ fontWeight: 600, fontSize: 14, color: "#334155" }}>
                  Total Paid:
                </span>
                <strong style={{ fontSize: 18, color: "var(--primary)" }}>
                  {inr(viewingOrder.totalAmount)}
                </strong>
              </div>

              {/* Modal Actions */}
              <div className="modal-actions" style={{ justifyContent: "space-between" }}>
                <div>
                  {isCancellable && (
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleCancelClick(viewingOrder)}
                      style={{
                        background: "#fee2e2",
                        color: "#dc2626",
                        border: "1px solid #fecaca",
                        padding: "9px 18px",
                        borderRadius: 8,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontSize: 13,
                      }}
                    >
                      Cancel Order
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCloseView}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Cancel Order Confirmation Modal (with blurred background & view details) */}
      {orderToCancel && (
        <div className="modal-overlay" onClick={handleCancelClose}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="modal-header">
              <h2>Cancel Order</h2>
              <button className="close-button" onClick={handleCancelClose}>
                ×
              </button>
            </div>

            {/* Warning Callout */}
            <div style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
              padding: "14px 16px",
              borderRadius: 10,
              background: "#fef2f2",
              border: "1px solid #fecaca",
              marginBottom: 16,
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 2 }}>
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <div>
                <strong style={{ color: "#991b1b", fontSize: 14 }}>
                  Are you sure you want to cancel this order?
                </strong>
                <p style={{ margin: "4px 0 0", color: "#b91c1c", fontSize: 13, lineHeight: 1.4 }}>
                  Once cancelled, preparation will stop and your payment will be refunded.
                </p>
              </div>
            </div>

            {/* Order Details (Same style as the View modal) */}
            <div className="details-grid" style={{ marginBottom: 20 }}>
              <div className="detail-item">
                <span className="detail-label">Order Reference</span>
                <span className="detail-value" style={{ fontWeight: 700, color: "var(--primary)" }}>
                  #ORD-{String(orderToCancel.id).padStart(4, "0")}
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Placed At</span>
                <span className="detail-value">
                  {dateTime(orderToCancel.placedAt || orderToCancel.createdAt)}
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Total Amount</span>
                <span className="detail-value" style={{ fontWeight: 700, color: "#16a34a" }}>
                  {inr(orderToCancel.totalAmount)}
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Items ({orderToCancel.items?.length || 0})</span>
                <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 6 }}>
                  {(orderToCancel.items || []).map((it) => (
                    <div
                      key={it.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: 13.5,
                        background: "#f8fafc",
                        padding: "6px 10px",
                        borderRadius: 6,
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      <span>
                        <strong>{it.foodName}</strong> × {it.quantity}{" "}
                        <span style={{ color: "#64748b", fontSize: 12 }}>({it.shopName})</span>
                      </span>
                      <strong style={{ color: "var(--text)" }}>
                        {inr(Number(it.price) * it.quantity)}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {cancelError && (
              <p className="error-message" style={{ marginBottom: 16 }}>{cancelError}</p>
            )}

            {/* Modal Actions */}
            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={handleCancelClose}
                disabled={busyCancelId === orderToCancel.id}
              >
                Keep Order
              </button>

              <button
                type="button"
                className="delete-button"
                onClick={handleConfirmCancel}
                disabled={busyCancelId === orderToCancel.id}
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: 8,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                {busyCancelId === orderToCancel.id ? "Cancelling..." : "Yes, Cancel Order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerOrders;
