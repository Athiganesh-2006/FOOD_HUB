import { useNavigate } from "react-router-dom";
import { useApi } from "../../lib/useApi";
import { useAuth } from "../../context/AuthContext";
import { inr, prettyStatus, dateTime } from "../../lib/format";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // GET /api/admin/dashboard -> DashboardStatsDTO
  const { data, loading, error, reload } = useApi("/api/admin/dashboard");
  const { data: shopsData } = useApi("/api/admin/shops");

  const recentOrders = data?.recentOrders || [];
  const allShops = shopsData || [];
  const recentShops = allShops.slice(0, 5);

  const stats = [
    {
      title: "Total Customers",
      value: data?.totalCustomers ?? "—",
      sub: "Active accounts",
      path: "/admin/customers",
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
      ),
      bg: "#ffedd5",
      color: "#ea580c",
    },
    {
      title: "Platform Shops",
      value: data?.totalShops != null ? `${data?.activeShops ?? 0} / ${data?.totalShops}` : "—",
      sub: `${data?.activeShops ?? 0} currently OPEN`,
      path: "/admin/shops",
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
      ),
      bg: "#fef3c7",
      color: "#d97706",
    },
    {
      title: "Shop Owners",
      value: data?.totalShopOwners ?? "—",
      sub: "Registered partners",
      path: "/admin/users",
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      ),
      bg: "#f1f5f9",
      color: "#374151",
    },
    {
      title: "Total Orders",
      value: data?.totalOrders ?? "—",
      sub: "All-time processed",
      path: null,
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
          <line x1="12" y1="22.08" x2="12" y2="12"></line>
        </svg>
      ),
      bg: "#ffedd5",
      color: "#f97316",
    },
    {
      title: "Menu Items",
      value: data?.totalFoods ?? "—",
      sub: "Platform catalog items",
      path: "/admin/shops",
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
      title: "Platform Revenue",
      value: data?.totalRevenue != null ? inr(data?.totalRevenue) : "₹0.00",
      sub: "Gross transaction volume",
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

  // Calculate fulfillment stats
  const statusCounts = recentOrders.reduce((acc, order) => {
    const s = order.fulfillmentStatus || "ORDER_PLACED";
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  const totalRecent = recentOrders.length || 1;

  const fulfillmentProgress = [
    { label: "Order Placed", key: "ORDER_PLACED", color: "#3b82f6" },
    { label: "Preparing", key: "PREPARING", color: "#f59e0b" },
    { label: "Ready for Pickup", key: "READY_FOR_PICKUP", color: "#8b5cf6" },
    { label: "Completed", key: "COMPLETED", color: "#10b981" },
  ];

  return (
    <div className="dashboard-page">

      {/* Header Banner */}
      <div className="dashboard-banner">
        <div className="banner-text">
          <h1>Welcome, {user?.name || "Administrator"}</h1>
          <p>Real-time platform performance and management metrics.</p>
        </div>

        <div className="banner-status">
          <div className="status-indicator">
            <span className="status-dot"></span>
            <span>SYSTEM ACTIVE</span>
          </div>
          <button
            className="secondary-button"
            onClick={reload}
            style={{ padding: "7px 16px", fontSize: "12px", borderRadius: "6px", fontWeight: "600" }}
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
          onClick={() => navigate("/admin/users")}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="8.5" cy="7" r="4"></circle>
            <line x1="20" y1="8" x2="20" y2="14"></line>
            <line x1="23" y1="11" x2="17" y2="11"></line>
          </svg>
          Add User Account
        </button>

        <button
          className="quick-action-btn"
          onClick={() => navigate("/admin/customers")}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
          </svg>
          Add Customer
        </button>

        <button
          className="quick-action-btn"
          onClick={() => navigate("/admin/shops")}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          Register Shop
        </button>

        <button
          className="quick-action-btn"
          onClick={() => navigate("/admin/shops")}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
          Partner Directory ({data?.totalShops ?? 0})
        </button>
      </div>

      {/* 6 Key Stats Grid */}
      <div className="admin-stats-grid">
        {stats.map((stat) => (
          <div
            className="stat-card-pro"
            key={stat.title}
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

        {/* Left Column: Recent Orders & Top Shops */}
        <div className="dashboard-col-main">

          {/* Recent Orders Panel */}
          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h3>Recent Platform Orders</h3>
              <span className="panel-action-link" onClick={() => navigate("/admin/customers")}>
                View Customer Directory
              </span>
            </div>

            {loading ? (
              <p className="empty-message">Loading recent orders...</p>
            ) : recentOrders.length > 0 ? (
              <div className="table-container" style={{ border: "none", boxShadow: "none" }}>
                <table>
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Customer</th>
                      <th>Units</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Fulfillment</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td><strong>#{String(order.id).padStart(4, "0")}</strong></td>
                        <td>{order.customerName || `Customer #${order.customerId}`}</td>
                        <td>{order.items?.length || 0} item(s)</td>
                        <td><strong>{inr(order.totalAmount)}</strong></td>
                        <td>
                          <span
                            className="role-badge"
                            style={{
                              background: order.paymentStatus === "SUCCESS" ? "var(--success-light)" : "var(--danger-light)",
                              color: order.paymentStatus === "SUCCESS" ? "var(--success)" : "var(--danger)",
                            }}
                          >
                            {order.paymentStatus}
                          </span>
                        </td>
                        <td>
                          <span
                            className="role-badge"
                            style={{
                              background:
                                order.fulfillmentStatus === "COMPLETED"
                                  ? "var(--success-light)"
                                  : "var(--primary-light)",
                              color:
                                order.fulfillmentStatus === "COMPLETED"
                                  ? "var(--success)"
                                  : "var(--primary)",
                            }}
                          >
                            {prettyStatus(order.fulfillmentStatus)}
                          </span>
                        </td>
                        <td style={{ fontSize: "12px", color: "var(--text-light)" }}>
                          {dateTime(order.placedAt || order.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty-message">No orders recorded in current billing cycle.</p>
            )}
          </div>

          {/* Registered Shops Overview */}
          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h3>Partner Store Network</h3>
              <span className="panel-action-link" onClick={() => navigate("/admin/shops")}>
                Store Directory
              </span>
            </div>

            {recentShops.length > 0 ? (
              <div className="table-container" style={{ border: "none", boxShadow: "none" }}>
                <table>
                  <thead>
                    <tr>
                      <th>Store Name</th>
                      <th>Proprietor</th>
                      <th>Contact</th>
                      <th>Operational State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentShops.map((shop) => (
                      <tr key={shop.id}>
                        <td><strong>{shop.name}</strong></td>
                        <td>{shop.shopOwnerName || "—"}</td>
                        <td>{shop.phone || shop.address || "—"}</td>
                        <td>
                          <span
                            className="role-badge"
                            style={{
                              background: shop.availability === "OPEN" ? "var(--success-light)" : "var(--danger-light)",
                              color: shop.availability === "OPEN" ? "var(--success)" : "var(--danger)",
                            }}
                          >
                            {shop.availability}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty-message">No partner stores currently registered.</p>
            )}
          </div>

        </div>

        {/* Right Column: Pipeline & System Summary */}
        <div className="dashboard-col-side">

          {/* Fulfillment Pipeline Progress */}
          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h3>Fulfillment Pipeline Distribution</h3>
            </div>

            <div className="pipeline-list">
              {fulfillmentProgress.map((step) => {
                const count = statusCounts[step.key] || 0;
                const pct = Math.round((count / totalRecent) * 100);
                return (
                  <div className="pipeline-item" key={step.key}>
                    <div className="pipeline-header">
                      <span>{step.label}</span>
                      <span style={{ color: step.color }}>{count} ({pct}%)</span>
                    </div>
                    <div className="pipeline-bar-bg">
                      <div
                        className="pipeline-bar-fill"
                        style={{
                          width: `${count > 0 ? Math.max(pct, 10) : 0}%`,
                          backgroundColor: step.color,
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;
