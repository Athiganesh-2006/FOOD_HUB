import { useState } from "react";

import api from "../../api/client";
import { useApi } from "../../lib/useApi";
import {
  dateTime,
  inr,
  minutesLabel,
  prettyStatus,
  timeOnly,
} from "../../lib/format";

// Next fulfillment transitions
const NEXT_ACTION = {
  ORDER_PLACED: { status: "PREPARING", label: "Start Kitchen Preparation" },
  PREPARING: { status: "READY_FOR_PICKUP", label: "Mark Ready for Pickup" },
  READY_FOR_PICKUP: { status: "COMPLETED", label: "Handover to Customer" },
};

const Orders = () => {
  // GET /api/shop-owner/orders — polls every 5 seconds for live orders
  const { data, loading, error, reload } = useApi("/api/shop-owner/orders", {
    pollMs: 5000,
  });
  const orders = data || [];

  const [activeTab, setActiveTab] = useState("ALL");
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");

  // Counts for filter tabs
  const pendingCount = orders.filter(
    (o) =>
      o.orderStatus === "PENDING" ||
      o.fulfillmentStatus === "ORDER_PLACED" ||
      o.items?.some((i) => i.itemStatus === "PENDING")
  ).length;

  const preparingCount = orders.filter(
    (o) => o.fulfillmentStatus === "PREPARING" && o.orderStatus !== "REJECTED"
  ).length;

  const readyCount = orders.filter(
    (o) => o.fulfillmentStatus === "READY_FOR_PICKUP" && o.orderStatus !== "REJECTED"
  ).length;

  const completedCount = orders.filter(
    (o) => o.fulfillmentStatus === "COMPLETED" || o.orderStatus === "COMPLETED"
  ).length;

  // Filtered list based on active tab
  const filteredOrders = orders.filter((order) => {
    if (activeTab === "PENDING") {
      return (
        order.orderStatus === "PENDING" ||
        order.fulfillmentStatus === "ORDER_PLACED" ||
        order.items?.some((i) => i.itemStatus === "PENDING")
      );
    }
    if (activeTab === "PREPARING") {
      return order.fulfillmentStatus === "PREPARING" && order.orderStatus !== "REJECTED";
    }
    if (activeTab === "READY") {
      return order.fulfillmentStatus === "READY_FOR_PICKUP" && order.orderStatus !== "REJECTED";
    }
    if (activeTab === "COMPLETED") {
      return order.fulfillmentStatus === "COMPLETED" || order.orderStatus === "COMPLETED";
    }
    return true;
  });

  // Accept Order
  const handleAcceptOrder = async (order) => {
    setBusyId(order.id);
    setActionError("");
    try {
      // Accept each order item belonging to this shop
      for (const item of order.items || []) {
        await api.patch(
          `/api/shop-owner/orders/items/${item.id}/status`,
          null,
          { params: { status: "ACCEPTED" } }
        );
      }
      await reload();
    } catch (e) {
      setActionError(e.message || "Failed to accept order.");
    } finally {
      setBusyId(null);
    }
  };

  // Reject Order
  const handleRejectOrder = async (order) => {
    const confirm = window.confirm(
      `Are you sure you want to decline Order #ORD-${String(order.id).padStart(4, "0")}?`
    );
    if (!confirm) return;

    setBusyId(order.id);
    setActionError("");
    try {
      for (const item of order.items || []) {
        await api.patch(
          `/api/shop-owner/orders/items/${item.id}/status`,
          null,
          { params: { status: "REJECTED" } }
        );
      }
      await reload();
    } catch (e) {
      setActionError(e.message || "Failed to reject order.");
    } finally {
      setBusyId(null);
    }
  };

  // Advance Kitchen Fulfillment: ORDER_PLACED -> PREPARING -> READY_FOR_PICKUP -> COMPLETED
  const advance = async (orderId, status) => {
    setBusyId(orderId);
    setActionError("");
    try {
      await api.patch(
        `/api/shop-owner/orders/${orderId}/fulfillment`,
        null,
        { params: { status } }
      );
      await reload();
    } catch (e) {
      setActionError(e.message || "Could not update the order status.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="orders-page">

      {/* Header Bar */}
      <div className="page-title orders-page-header">
        <div>
          <h1>Kitchen Orders & Fulfillment</h1>
          <p>Real-time order ticket display and kitchen queue.</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "12px", color: "#16a34a", fontWeight: "600" }}>
            ● Live Sync (5s)
          </span>
          <button className="secondary-button" onClick={reload}>
            ↻ Refresh
          </button>
        </div>
      </div>

      {actionError && <p className="error-message">{actionError}</p>}

      {/* Order Status Filter Tabs */}
      <div className="orders-filter-tabs">
        <button
          className={`order-filter-tab ${activeTab === "ALL" ? "active" : ""}`}
          onClick={() => setActiveTab("ALL")}
        >
          All Tickets
          <span className="tab-badge">{orders.length}</span>
        </button>

        <button
          className={`order-filter-tab ${activeTab === "PENDING" ? "active" : ""}`}
          onClick={() => setActiveTab("PENDING")}
        >
          <span className="tab-indicator indicator-amber"></span>
          Action Needed
          <span className="tab-badge">{pendingCount}</span>
        </button>

        <button
          className={`order-filter-tab ${activeTab === "PREPARING" ? "active" : ""}`}
          onClick={() => setActiveTab("PREPARING")}
        >
          <span className="tab-indicator indicator-blue"></span>
          Cooking / Kitchen
          <span className="tab-badge">{preparingCount}</span>
        </button>

        <button
          className={`order-filter-tab ${activeTab === "READY" ? "active" : ""}`}
          onClick={() => setActiveTab("READY")}
        >
          <span className="tab-indicator indicator-purple"></span>
          Ready for Pickup
          <span className="tab-badge">{readyCount}</span>
        </button>

        <button
          className={`order-filter-tab ${activeTab === "COMPLETED" ? "active" : ""}`}
          onClick={() => setActiveTab("COMPLETED")}
        >
          <span className="tab-indicator indicator-emerald"></span>
          Completed
          <span className="tab-badge">{completedCount}</span>
        </button>
      </div>

      {/* Orders List / Empty State */}
      {loading && orders.length === 0 ? (
        <p className="empty-message">Connecting to kitchen order queue...</p>
      ) : filteredOrders.length === 0 ? (
        <div className="empty-cart" style={{ padding: "50px 20px" }}>
          <h2>No orders in this view</h2>
          <p>
            {activeTab === "ALL"
              ? "New incoming customer orders will automatically appear here."
              : `There are currently no orders in "${activeTab}" status.`}
          </p>
        </div>
      ) : (
        <div className="orders-container">
          {filteredOrders.map((order) => {
            const formattedId = `ORD-${String(order.id).padStart(4, "0")}`;
            const currentFulfillment = order.fulfillmentStatus || "ORDER_PLACED";
            const isRejected =
              order.orderStatus === "REJECTED" ||
              order.items?.some((i) => i.itemStatus === "REJECTED");
            const isPendingAcceptance =
              order.orderStatus === "PENDING" &&
              !isRejected &&
              order.items?.some((i) => i.itemStatus === "PENDING");
            const nextAction = NEXT_ACTION[currentFulfillment];

            // Determine status pill style
            let statusPillClass = "new";
            let statusLabel = "New Order";

            if (isRejected) {
              statusPillClass = "rejected";
              statusLabel = "Declined";
            } else if (currentFulfillment === "COMPLETED" || order.orderStatus === "COMPLETED") {
              statusPillClass = "completed";
              statusLabel = "Completed";
            } else if (currentFulfillment === "READY_FOR_PICKUP") {
              statusPillClass = "ready";
              statusLabel = "Ready for Pickup";
            } else if (currentFulfillment === "PREPARING") {
              statusPillClass = "preparing";
              statusLabel = "Cooking in Kitchen";
            }

            return (
              <div className="order-ticket-card" key={order.id}>

                {/* Ticket Header Row */}
                <div className="ticket-header-row">
                  <div className="ticket-id-section">
                    <span className="ticket-id">#{formattedId}</span>
                    <span className="ticket-time-chip">
                      ⏱️ {timeOnly(order.placedAt || order.createdAt) || "Just now"}
                    </span>
                  </div>

                  <span className={`ticket-status-pill ${statusPillClass}`}>
                    {statusLabel}
                  </span>
                </div>

                {/* Customer Info Strip */}
                <div className="customer-meta-strip">
                  <div className="customer-meta-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    <strong>{order.customerName || `Customer #${order.customerId}`}</strong>
                  </div>

                  <div className="customer-meta-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                      <line x1="1" y1="10" x2="23" y2="10"></line>
                    </svg>
                    <span
                      style={{
                        color: order.paymentStatus === "SUCCESS" ? "#16a34a" : "#ca8a04",
                        fontWeight: "600",
                      }}
                    >
                      {order.paymentStatus === "SUCCESS" ? "Paid Online" : "Payment Pending"}
                    </span>
                  </div>

                  <div className="customer-meta-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <span>Prep estimate: <strong>{minutesLabel(order.estimatedPrepMinutes)}</strong></span>
                  </div>

                  <div className="customer-meta-item" style={{ marginLeft: "auto", fontSize: "12.5px" }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>{dateTime(order.placedAt || order.createdAt)}</span>
                  </div>
                </div>

                {/* Dish Items Breakdown */}
                <div className="ticket-items-list">
                  {(order.items || []).map((item) => (
                    <div className="ticket-item-row" key={item.id}>
                      <div className="ticket-item-left">
                        <span className="ticket-item-qty">{item.quantity}x</span>
                        <span className="ticket-item-name">{item.foodName}</span>
                      </div>
                      <span className="ticket-item-price">
                        {inr(Number(item.price) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Total Bar */}
                <div className="ticket-total-bar">
                  <span className="ticket-total-label">
                    Total Order Value ({order.items?.length || 0} item{order.items?.length === 1 ? "" : "s"})
                  </span>
                  <span className="ticket-total-val">{inr(order.totalAmount)}</span>
                </div>

                {/* Action & Kitchen Decision Strip */}
                <div className="ticket-actions-bar">
                  <div style={{ fontSize: "13px", color: "#64748b" }}>
                    {order.preparingAt && `Started: ${timeOnly(order.preparingAt)} · `}
                    {order.readyAt && `Ready: ${timeOnly(order.readyAt)} · `}
                    {order.completedAt && `Completed: ${timeOnly(order.completedAt)}`}
                  </div>

                  {isRejected ? (
                    <span style={{ color: "#ef4444", fontWeight: "700", fontSize: "13.5px", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="15" y1="9" x2="9" y2="15"></line>
                        <line x1="9" y1="9" x2="15" y2="15"></line>
                      </svg>
                      This order was declined
                    </span>
                  ) : isPendingAcceptance ? (
                    /* Initial Decision Buttons: Accept vs Decline */
                    <div className="ticket-action-btns">
                      <button
                        className="btn-reject"
                        disabled={busyId === order.id}
                        onClick={() => handleRejectOrder(order)}
                        style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="6" x2="6" y2="18"></line>
                          <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                        Decline Order
                      </button>
                      <button
                        className="btn-accept"
                        disabled={busyId === order.id}
                        onClick={() => handleAcceptOrder(order)}
                        style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        {busyId === order.id ? "Accepting..." : "Accept Order"}
                      </button>
                    </div>
                  ) : nextAction ? (
                    /* Kitchen Fulfillment Advance Pipeline */
                    <div className="ticket-action-btns">
                      <button
                        className="btn-kds-advance"
                        disabled={busyId === order.id}
                        onClick={() => advance(order.id, nextAction.status)}
                      >
                        {busyId === order.id ? "Updating..." : nextAction.label}
                      </button>
                    </div>
                  ) : (
                    <span
                      style={{
                        color: "#16a34a",
                        fontWeight: "700",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "13.5px",
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                      </svg>
                      Order Fulfilled & Closed
                    </span>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default Orders;
