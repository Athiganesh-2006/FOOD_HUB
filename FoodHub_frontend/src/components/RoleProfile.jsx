import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLE_LABELS } from "../lib/roles";

const ROLE_THEMES = {
  ADMIN: {
    subtitle: "Manage platform operations, shops, and campus user accounts.",
    tagline: "Platform Administrator · Full System Access",
    bannerBg: "linear-gradient(135deg, #166534 0%, #15803d 55%, #0f172a 100%)",
    avatarBg: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
    badgeBg: "#dcfce7",
    badgeColor: "#15803d",
    addressLabel: "Office / Campus",
    actions: [
      { label: "Admin Dashboard", path: "/admin/dashboard", primary: true },
      { label: "Manage Shops", path: "/admin/shops" },
      { label: "All Users", path: "/admin/users" },
    ],
  },
  SHOP_OWNER: {
    subtitle: "Manage your merchant profile, kitchen catalog, and daily profits.",
    tagline: "Verified Campus Kitchen Partner",
    bannerBg: "linear-gradient(135deg, #ea580c 0%, #f97316 48%, #166534 100%)",
    avatarBg: "linear-gradient(135deg, #166534 0%, #15803d 100%)",
    badgeBg: "#ffedd5",
    badgeColor: "#c2410c",
    addressLabel: "Address",
    actions: [
      { label: "Shop Dashboard", path: "/shop-owner/dashboard", primary: true },
      { label: "My Shop & Photo", path: "/shop-owner/shop" },
      { label: "Incoming Orders", path: "/shop-owner/orders" },
    ],
  },
  CUSTOMER: {
    subtitle: "Your FoodHub campus dining profile and quick shortcuts.",
    tagline: "DLF Cyber City Campus Member",
    bannerBg: "linear-gradient(135deg, #166534 0%, #22c55e 60%, #f97316 100%)",
    avatarBg: "linear-gradient(135deg, #166534 0%, #15803d 100%)",
    badgeBg: "#ecfdf5",
    badgeColor: "#047857",
    addressLabel: "Company / Building",
    actions: [
      { label: "Explore Menu", path: "/customer/home", primary: true },
      { label: "My Orders", path: "/customer/orders" },
      { label: "View Cart", path: "/customer/cart" },
    ],
  },
};

const RoleProfile = ({ roleKey }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const effectiveRole = roleKey || user?.role || "CUSTOMER";
  const theme = ROLE_THEMES[effectiveRole] || ROLE_THEMES.CUSTOMER;
  const roleLabel = ROLE_LABELS[user?.role || effectiveRole] || effectiveRole;

  const initials = (user?.name || "FH")
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const infoCards = [
    {
      label: "Full Name",
      value: user?.name || "Not provided",
      bg: "#f0fdf4",
      color: "#16a34a",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      ),
    },
    {
      label: "Email Address",
      value: user?.email || "Not provided",
      bg: "#eff6ff",
      color: "#2563eb",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
          <polyline points="22,6 12,13 2,6"></polyline>
        </svg>
      ),
    },
    {
      label: "Phone Number",
      value: user?.phone || "Not provided",
      bg: "#ffedd5",
      color: "#ea580c",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
        </svg>
      ),
    },
    {
      label: theme.addressLabel,
      value: user?.address || "Not provided",
      bg: "#fffbeb",
      color: "#d97706",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>
      ),
    },
    {
      label: "Account Role",
      value: roleLabel,
      bg: "#f3e8ff",
      color: "#7c3aed",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
        </svg>
      ),
    },
    {
      label: "Account Status",
      value: "Verified · Active",
      bg: "#ecfdf5",
      color: "#059669",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
      ),
    },
  ];

  return (
    <div className="role-profile-page">
      <div className="page-title">
        <h1>My Profile</h1>
        <p>{theme.subtitle}</p>
      </div>

      <div className="role-profile-card">
        {/* Colorful Gradient Cover Banner */}
        <div
          className="role-profile-cover"
          style={{ background: theme.bannerBg }}
        >
          <div className="role-cover-badge">
            <span className="status-dot"></span>
            <span>{theme.tagline}</span>
          </div>
        </div>

        {/* Overlapping Identity Strip */}
        <div className="role-profile-identity">
          <div className="role-identity-left">
            <div
              className="role-profile-avatar"
              style={{ background: theme.avatarBg }}
            >
              {initials}
            </div>

            <div className="role-identity-text">
              <div className="role-identity-name-row">
                <h2>{user?.name || "FoodHub User"}</h2>
                <span
                  className="role-pill-badge"
                  style={{
                    background: theme.badgeBg,
                    color: theme.badgeColor,
                  }}
                >
                  {roleLabel}
                </span>
              </div>
              <p>{user?.email || "No email associated"}</p>
            </div>
          </div>

          <div className="role-profile-actions">
            {theme.actions.map((act) => (
              <button
                key={act.path}
                type="button"
                className={act.primary ? "primary-button" : "secondary-button"}
                onClick={() => navigate(act.path)}
              >
                {act.label}
              </button>
            ))}
          </div>
        </div>

        {/* Colorful Info Cards Grid */}
        <div className="role-profile-info-grid">
          {infoCards.map((item) => (
            <div className="role-info-tile" key={item.label}>
              <div
                className="role-info-icon"
                style={{ background: item.bg, color: item.color }}
              >
                {item.icon}
              </div>
              <div className="role-info-content">
                <span className="role-info-label">{item.label}</span>
                <strong className="role-info-value">{item.value}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RoleProfile;
