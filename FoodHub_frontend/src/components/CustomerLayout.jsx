import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const CustomerLayout = () => {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isNavbarShrunk, setIsNavbarShrunk] = useState(false);

  useEffect(() => {
    let previousScrollY = window.scrollY;
    let animationFrameId = 0;

    const updateNavbar = () => {
      const currentScrollY = window.scrollY;
      const scrollDifference = currentScrollY - previousScrollY;

      if (currentScrollY <= 24) {
        setIsNavbarShrunk(false);
      } else if (scrollDifference > 1) {
        setIsNavbarShrunk(true);
      } else if (scrollDifference < -1) {
        setIsNavbarShrunk(false);
      }

      previousScrollY = currentScrollY;
      animationFrameId = 0;
    };

    const handleScroll = () => {
      if (!animationFrameId) {
        animationFrameId = window.requestAnimationFrame(updateNavbar);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  const handleLogoutConfirm = () => {
    setShowLogoutModal(false);
    logout();
    navigate("/login");
  };

  const userInitials = (user?.name || "Customer")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="customer-app-layout">
      {/* Modern Top Navigation Bar (Google Stitch Spec) */}
      <header className={`customer-top-navbar${isNavbarShrunk ? " is-shrunk" : ""}`}>
        <div className="navbar-container">
          {/* Logo & Campus Identifier */}
          <div className="nav-brand-group" onClick={() => navigate("/customer/home")}>
            <div className="nav-brand-monogram">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
                <polyline points="2 12 12 17 22 12"></polyline>
              </svg>
            </div>
            <div className="nav-brand-text">
              <span className="brand-title">FOODHUB</span>
              <span className="brand-campus-tag">DLF CYBER CITY CAMPUS</span>
            </div>
          </div>

          {/* Center Navigation Links */}
          <nav className="nav-center-links">
            <NavLink to="/customer/home" className={({ isActive }) => `top-nav-link ${isActive ? "active" : ""}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              <span>Explore Food</span>
            </NavLink>

            <NavLink to="/customer/shops" className={({ isActive }) => `top-nav-link ${isActive ? "active" : ""}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              <span>Campus Shops</span>
            </NavLink>

            <NavLink to="/customer/orders" className={({ isActive }) => `top-nav-link ${isActive ? "active" : ""}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
              </svg>
              <span>My Orders</span>
            </NavLink>
          </nav>

          {/* Right Action Icons & Profile */}
          <div className="nav-right-actions">
            {/* Cart Capsule */}
            <NavLink to="/customer/cart" className="top-nav-cart-btn" title="View Cart">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              <span className="cart-label">Cart</span>
              {itemCount > 0 && (
                <span className="cart-pill-count">{itemCount}</span>
              )}
            </NavLink>

            {/* Profile Avatar */}
            <NavLink to="/customer/profile" className="nav-profile-pill" title="My Profile">
              <div className="avatar-circle">{userInitials}</div>
              <span className="user-name-short">{user?.name?.split(" ")[0] || "Account"}</span>
            </NavLink>

            {/* Logout */}
            <button
              className="top-nav-logout-btn"
              onClick={() => setShowLogoutModal(true)}
              title="Sign Out"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Full-Width Content Canvas */}
      <main className="customer-main-canvas">
        <Outlet />
      </main>

      {/* Logout Confirmation Modal (with Blurred Backdrop) */}
      {showLogoutModal && (
        <div className="modal-overlay" onClick={() => setShowLogoutModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <h2>Confirm Sign Out</h2>
              <button className="close-button" onClick={() => setShowLogoutModal(false)}>
                ×
              </button>
            </div>

            <div style={{ padding: "12px 4px 18px" }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "16px",
                borderRadius: 12,
                background: "#fef2f2",
                border: "1px solid #fecaca",
              }}>
                <div style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  background: "#fee2e2",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: 700, color: "#991b1b", fontSize: 15 }}>
                    Sign Out of FoodHub?
                  </p>
                  <p style={{ margin: "4px 0 0", color: "#b91c1c", fontSize: 13, lineHeight: 1.4 }}>
                    Are you sure you want to log out? You will need to sign in again to access your orders and campus services.
                  </p>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-button"
                onClick={handleLogoutConfirm}
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  border: "none",
                  padding: "10px 22px",
                  borderRadius: 8,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerLayout;
