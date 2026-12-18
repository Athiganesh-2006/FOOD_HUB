import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useApi } from "../../lib/useApi";
import { useAuth } from "../../context/AuthContext";
import { dateTime, inr, prettyStatus } from "../../lib/format";

const isSameLocalDay = (dateInput, targetDate) => {
  if (!dateInput) return false;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === targetDate.getFullYear() &&
    d.getMonth() === targetDate.getMonth() &&
    d.getDate() === targetDate.getDate()
  );
};

const OwnerDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // GET /api/shop-owner/dashboard -> ShopOwnerDashboardDTO
  const {
    data,
    loading,
    error,
    reload: reloadDashboard,
  } = useApi("/api/shop-owner/dashboard", { pollMs: 10000 });

  // Fallback to /orders only if running against an older backend without recentOrders
  const { data: ordersData, reload: reloadOrders } = useApi(
    "/api/shop-owner/orders",
    { skip: !data || data.recentOrders != null, pollMs: 10000 },
  );
  const { data: shop } = useApi("/api/shop-owner/shop");

  const handleRefresh = () => {
    reloadDashboard();
    if (!data || data.recentOrders == null) {
      reloadOrders();
    }
  };

  // Compute pipeline & profit from orders if backend hasn't restarted yet
  const computed = useMemo(() => {
    const orders = ordersData || [];
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    let placed = 0;
    let preparing = 0;
    let readyForPickup = 0;
    let completed = 0;
    let totalRevenue = 0;
    let todayProfit = 0;
    let yesterdayProfit = 0;
    let todayOrderCount = 0;
    let yesterdayOrderCount = 0;

    for (const order of orders) {
      const items = order.items || [];
      const allRejected =
        order.orderStatus === "REJECTED" ||
        (items.length > 0 && items.every((i) => i.itemStatus === "REJECTED"));
      if (allRejected) continue;

      const fs = order.fulfillmentStatus || "ORDER_PLACED";
      if (fs === "COMPLETED") completed += 1;
      else if (fs === "READY_FOR_PICKUP") readyForPickup += 1;
      else if (fs === "PREPARING") preparing += 1;
      else placed += 1;

      const orderRev = items
        .filter((i) => i.itemStatus !== "REJECTED")
        .reduce((sum, i) => sum + Number(i.price || 0) * (i.quantity || 1), 0);

      totalRevenue += orderRev;
      const ts = order.placedAt || order.createdAt;
      if (isSameLocalDay(ts, today)) {
        todayProfit += orderRev;
        todayOrderCount += 1;
      } else if (isSameLocalDay(ts, yesterday)) {
        yesterdayProfit += orderRev;
        yesterdayOrderCount += 1;
      }
    }

    let profitChangePercent = 0;
    if (yesterdayProfit > 0) {
      profitChangePercent = Number(
        (((todayProfit - yesterdayProfit) / yesterdayProfit) * 100).toFixed(1),
      );
    } else if (todayProfit > 0) {
      profitChangePercent = 100.0;
    }

    return {
      placed,
      preparing,
      readyForPickup,
      completed,
      totalRevenue,
      todayProfit,
      yesterdayProfit,
      profitChangePercent,
      todayOrderCount,
      yesterdayOrderCount,
      recentOrders: orders.slice(0, 8),
    };
  }, [ordersData]);

  // Prefer enriched backend DTO values when available, fallback smoothly to live orders
  const placedCount = data?.placedOrders ?? computed.placed;
  const preparingCount = data?.preparingOrders ?? computed.preparing;
  const readyCount = data?.readyForPickupOrders ?? computed.readyForPickup;
  const completedCount = data?.completedOrders ?? computed.completed;
  const totalRevenue =
    data?.totalRevenue != null ? Number(data.totalRevenue) : computed.totalRevenue;
  const todayProfit =
    data?.todayProfit != null ? Number(data.todayProfit) : computed.todayProfit;
  const yesterdayProfit =
    data?.yesterdayProfit != null
      ? Number(data.yesterdayProfit)
      : computed.yesterdayProfit;
  const profitChangePercent =
    data?.profitChangePercent != null
      ? Number(data.profitChangePercent)
      : computed.profitChangePercent;
  const todayOrderCount = data?.todayOrderCount ?? computed.todayOrderCount;
  const yesterdayOrderCount =
    data?.yesterdayOrderCount ?? computed.yesterdayOrderCount;
  const recentOrders = data?.recentOrders ?? computed.recentOrders;

  const profitDiff = todayProfit - yesterdayProfit;
  const isUp = profitDiff > 0;
  const isDown = profitDiff < 0;
  const maxDailyBar = Math.max(todayProfit, yesterdayProfit, 1);

  const stats = [
    {
      title: "Menu Items",
      value: data?.totalFoodItems ?? "—",
      sub: `${data?.availableFoodItems ?? 0} currently available`,
      path: "/shop-owner/food-items",
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
          <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
          <line x1="6" y1="1" x2="6" y2="4"></line>
          <line x1="10" y1="1" x2="10" y2="4"></line>
          <line x1="14" y1="1" x2="14" y2="4"></line>
        </svg>
      ),
      bg: "#f0fdf4",
      color: "#16a34a",
    },
    {
      title: "Pending Approval",
      value: data?.pendingOrders ?? "—",
      sub: `${data?.acceptedOrders ?? 0} accepted items`,
      path: "/shop-owner/orders",
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
      ),
      bg: "#fef3c7",
      color: "#d97706",
    },
    {
      title: "Preparing Now",
      value: preparingCount,
      sub: `${placedCount} newly placed`,
      path: "/shop-owner/orders",
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v4"></path>
          <path d="M12 18v4"></path>
          <path d="M4.93 4.93l2.83 2.83"></path>
          <path d="M16.24 16.24l2.83 2.83"></path>
          <path d="M2 12h4"></path>
          <path d="M18 12h4"></path>
        </svg>
      ),
      bg: "#ffedd5",
      color: "#ea580c",
    },
    {
      title: "Ready for Pickup",
      value: readyCount,
      sub: "Awaiting customer collection",
      path: "/shop-owner/orders",
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <path d="M16 10a4 4 0 0 1-8 0"></path>
        </svg>
      ),
      bg: "#f3e8ff",
      color: "#7c3aed",
    },
    {
      title: "Completed Orders",
      value: completedCount,
      sub: `${data?.rejectedOrders ?? 0} declined / cancelled`,
      path: "/shop-owner/orders",
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
      ),
      bg: "#ecfdf5",
      color: "#059669",
    },
    {
      title: "Today's Profit",
      value: inr(todayProfit),
      sub: `${
        profitChangePercent > 0 ? `+${profitChangePercent}%` : `${profitChangePercent}%`
      } vs yesterday`,
      path: null,
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23"></line>
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
      ),
      bg: "#fffbeb",
      color: "#b45309",
    },
  ];

  const totalPipeline = Math.max(
    placedCount + preparingCount + readyCount + completedCount,
    1,
  );

  const fulfillmentProgress = [
    { label: "Order Placed", count: placedCount, color: "#3b82f6" },
    { label: "Preparing", count: preparingCount, color: "#f59e0b" },
    { label: "Ready for Pickup", count: readyCount, color: "#8b5cf6" },
    { label: "Completed", count: completedCount, color: "#10b981" },
  ];

  const isOpen = shop?.availability !== "CLOSED";

  return (
    <div className="dashboard-page">
      {/* Header Banner (same layout as AdminDashboard) */}
      <div className="dashboard-banner">
        <div className="banner-text">
          <h1>Welcome, {user?.name || shop?.name || "Shop Owner"}</h1>
          <p>
            {shop?.name
              ? `${shop.name} · Live kitchen orders, pickup queue & daily profit comparison.`
              : "Real-time kitchen orders, pickup queue & daily profit comparison."}
          </p>
        </div>

        <div className="banner-status">
          <div className="status-indicator">
            <span
              className="status-dot"
              style={!isOpen ? { background: "#dc2626", boxShadow: "none" } : undefined}
            ></span>
            <span style={!isOpen ? { color: "#dc2626" } : undefined}>
              {isOpen ? "KITCHEN OPEN" : "KITCHEN CLOSED"}
            </span>
          </div>
          <button
            className="secondary-button"
            onClick={handleRefresh}
            style={{
              padding: "7px 16px",
              fontSize: "12px",
              borderRadius: "6px",
              fontWeight: "600",
            }}
          >
            Refresh Data
          </button>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {/* Quick Actions Bar */}
      <div className="quick-actions-bar">
        <button
          className="quick-action-btn"
          onClick={() => navigate("/shop-owner/orders")}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
          </svg>
          Incoming Orders ({data?.pendingOrders ?? 0} Pending)
        </button>

        <button
          className="quick-action-btn"
          onClick={() => navigate("/shop-owner/food-items")}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Manage Menu Items
        </button>

        <button
          className="quick-action-btn"
          onClick={() => navigate("/shop-owner/shop")}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          My Shop &amp; Cover Photo
        </button>

        <button
          className="quick-action-btn"
          onClick={() => navigate("/shop-owner/profile")}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          Owner Profile
        </button>
      </div>

      {/* 6 Colorful KPI Stats Grid */}
      <div className="admin-stats-grid">
        {stats.map((stat) => (
          <div
            className="stat-card-pro"
            key={stat.title}
            style={{ cursor: stat.path ? "pointer" : "default" }}
            onClick={() => {
              if (stat.path) navigate(stat.path);
            }}
          >
            <div
              className="stat-icon-wrapper"
              style={{ background: stat.bg, color: stat.color }}
            >
              {stat.iconSvg}
            </div>

            <div className="stat-info">
              <p>{stat.title}</p>
              <h2>{loading ? "—" : stat.value}</h2>
              <span className="stat-sub">{stat.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Two-Column Operations Layout */}
      <div className="dashboard-two-col">
        {/* Left Column: Daily Profit Comparison & Order Details */}
        <div className="dashboard-col-main">
          {/* Profit Comparison: Previous Day vs Current Day */}
          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h3>Daily Profit Comparison (Previous Day vs Current Day)</h3>
              <span
                className={`profit-trend-pill ${
                  isUp ? "is-up" : isDown ? "is-down" : "is-flat"
                }`}
              >
                {isUp
                  ? `▲ +${profitChangePercent}% (+${inr(profitDiff)})`
                  : isDown
                  ? `▼ ${profitChangePercent}% (-${inr(Math.abs(profitDiff))})`
                  : "● No change vs yesterday"}
              </span>
            </div>

            <div className="profit-kpi-grid">
              <div className="profit-kpi-box is-today">
                <span className="profit-kpi-label">Current Day (Today)</span>
                <strong className="profit-kpi-amount">{inr(todayProfit)}</strong>
                <span className="profit-kpi-meta">
                  {todayOrderCount} {todayOrderCount === 1 ? "order" : "orders"} today
                </span>
              </div>

              <div className="profit-kpi-box is-yesterday">
                <span className="profit-kpi-label">Previous Day (Yesterday)</span>
                <strong className="profit-kpi-amount">{inr(yesterdayProfit)}</strong>
                <span className="profit-kpi-meta">
                  {yesterdayOrderCount}{" "}
                  {yesterdayOrderCount === 1 ? "order" : "orders"} yesterday
                </span>
              </div>

              <div className="profit-kpi-box is-total">
                <span className="profit-kpi-label">Total Shop Profit</span>
                <strong className="profit-kpi-amount">{inr(totalRevenue)}</strong>
                <span className="profit-kpi-meta">
                  All completed &amp; active sales
                </span>
              </div>
            </div>

            {/* Visual Comparison Bars */}
            <div className="profit-bars-wrapper">
              <div className="profit-bar-row">
                <div className="profit-bar-meta">
                  <span>Current Day Profit</span>
                  <strong>{inr(todayProfit)}</strong>
                </div>
                <div className="pipeline-bar-bg">
                  <div
                    className="pipeline-bar-fill"
                    style={{
                      width: `${
                        todayProfit > 0
                          ? Math.max(Math.round((todayProfit / maxDailyBar) * 100), 8)
                          : 0
                      }%`,
                      background: "linear-gradient(90deg, #16a34a, #22c55e)",
                    }}
                  ></div>
                </div>
              </div>

              <div className="profit-bar-row">
                <div className="profit-bar-meta">
                  <span>Previous Day Profit</span>
                  <strong>{inr(yesterdayProfit)}</strong>
                </div>
                <div className="pipeline-bar-bg">
                  <div
                    className="pipeline-bar-fill"
                    style={{
                      width: `${
                        yesterdayProfit > 0
                          ? Math.max(
                              Math.round((yesterdayProfit / maxDailyBar) * 100),
                              8,
                            )
                          : 0
                      }%`,
                      background: "linear-gradient(90deg, #f97316, #fb923c)",
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Shop Order Details Table */}
          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h3>Recent Order Details</h3>
              <span
                className="panel-action-link"
                onClick={() => navigate("/shop-owner/orders")}
              >
                Open Full Order Queue
              </span>
            </div>

            {loading ? (
              <p className="empty-message">Loading recent orders...</p>
            ) : recentOrders.length > 0 ? (
              <div
                className="table-container"
                style={{ border: "none", boxShadow: "none" }}
              >
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items Ordered</th>
                      <th>Amount</th>
                      <th>Order State</th>
                      <th>Fulfillment</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => {
                      const itemStatus =
                        order.items?.[0]?.itemStatus || order.orderStatus || "PENDING";
                      const fulfillment = order.fulfillmentStatus || "ORDER_PLACED";

                      return (
                        <tr
                          key={order.id}
                          style={{ cursor: "pointer" }}
                          onClick={() => navigate("/shop-owner/orders")}
                        >
                          <td>
                            <strong>#ORD-{String(order.id).padStart(4, "0")}</strong>
                          </td>
                          <td>
                            {order.customerName || `Customer #${order.customerId}`}
                          </td>
                          <td
                            style={{
                              minWidth: 170,
                              maxWidth: 240,
                              whiteSpace: "normal",
                              wordBreak: "break-word",
                              lineHeight: 1.45,
                              fontSize: 12.5,
                            }}
                          >
                            {(order.items || []).length > 0 ? (
                              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                                {order.items.map((i) => (
                                  <span key={i.id}>
                                    {i.foodName} × {i.quantity}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td>
                            <strong>{inr(order.totalAmount)}</strong>
                          </td>
                          <td>
                            <span
                              className="role-badge"
                              style={{
                                background:
                                  itemStatus === "ACCEPTED" || itemStatus === "COMPLETED"
                                    ? "var(--success-light)"
                                    : itemStatus === "REJECTED"
                                    ? "var(--danger-light)"
                                    : "#fef3c7",
                                color:
                                  itemStatus === "ACCEPTED" || itemStatus === "COMPLETED"
                                    ? "var(--success)"
                                    : itemStatus === "REJECTED"
                                    ? "var(--danger)"
                                    : "#b45309",
                              }}
                            >
                              {itemStatus}
                            </span>
                          </td>
                          <td>
                            <span
                              className="role-badge"
                              style={{
                                background:
                                  fulfillment === "COMPLETED"
                                    ? "#ecfdf5"
                                    : fulfillment === "READY_FOR_PICKUP"
                                    ? "#f3e8ff"
                                    : fulfillment === "PREPARING"
                                    ? "#ffedd5"
                                    : "#eff6ff",
                                color:
                                  fulfillment === "COMPLETED"
                                    ? "#059669"
                                    : fulfillment === "READY_FOR_PICKUP"
                                    ? "#7c3aed"
                                    : fulfillment === "PREPARING"
                                    ? "#ea580c"
                                    : "#2563eb",
                              }}
                            >
                              {prettyStatus(fulfillment)}
                            </span>
                          </td>
                          <td style={{ fontSize: "12px", color: "var(--text-light)" }}>
                            {dateTime(order.placedAt || order.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty-message">No orders received for your shop yet.</p>
            )}
          </div>
        </div>

        {/* Right Column: Pickup / Completion Pipeline & Quick Tiles */}
        <div className="dashboard-col-side">
          {/* Fulfillment Pipeline Distribution */}
          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h3>Kitchen Fulfillment Pipeline</h3>
            </div>

            <div className="pipeline-list">
              {fulfillmentProgress.map((step) => {
                const pct = Math.round((step.count / totalPipeline) * 100);
                return (
                  <div className="pipeline-item" key={step.label}>
                    <div className="pipeline-header">
                      <span>{step.label}</span>
                      <span style={{ color: step.color }}>
                        {step.count} ({pct}%)
                      </span>
                    </div>
                    <div className="pipeline-bar-bg">
                      <div
                        className="pipeline-bar-fill"
                        style={{
                          width: `${step.count > 0 ? Math.max(pct, 10) : 0}%`,
                          backgroundColor: step.color,
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ready & Completed Summary Highlight */}
          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h3>Pickup &amp; Completion Snapshot</h3>
            </div>

            <div className="pickup-snapshot-grid">
              <div className="pickup-tile is-ready">
                <span className="pickup-tile-label">Ready for Pickup</span>
                <strong>{readyCount}</strong>
              </div>
              <div className="pickup-tile is-done">
                <span className="pickup-tile-label">Completed</span>
                <strong>{completedCount}</strong>
              </div>
            </div>
          </div>

          {/* Navigation Shortcuts */}
          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h3>Kitchen Hub</h3>
            </div>

            <div className="system-shortcuts">
              <div
                className="shortcut-tile"
                onClick={() => navigate("/shop-owner/orders")}
              >
                <span className="shortcut-tile-title">Order Queue</span>
                <span className="shortcut-tile-desc">Accept &amp; update prep</span>
              </div>

              <div
                className="shortcut-tile"
                onClick={() => navigate("/shop-owner/food-items")}
              >
                <span className="shortcut-tile-title">Food Catalog</span>
                <span className="shortcut-tile-desc">Add or toggle dishes</span>
              </div>

              <div
                className="shortcut-tile"
                onClick={() => navigate("/shop-owner/shop")}
              >
                <span className="shortcut-tile-title">My Shop</span>
                <span className="shortcut-tile-desc">Hours &amp; cover photo</span>
              </div>

              <div
                className="shortcut-tile"
                onClick={() => navigate("/shop-owner/profile")}
              >
                <span className="shortcut-tile-title">Profile</span>
                <span className="shortcut-tile-desc">Owner credentials</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
