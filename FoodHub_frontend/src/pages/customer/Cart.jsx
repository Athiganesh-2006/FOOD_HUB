import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../../context/CartContext";
import FoodImage from "../../components/FoodImage";
import { inr } from "../../lib/format";

const Cart = () => {
  const {
    items,
    total,
    itemCount,
    loading,
    updateItem,
    removeItem,
    clear,
  } = useCart();

  const navigate = useNavigate();

  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const run = async (id, fn) => {
    setBusyId(id);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e.message || "Could not update your cart.");
    } finally {
      setBusyId(null);
    }
  };

  // Group cart items by shop (Google Stitch Multi-Shop Requirement)
  const itemsByShop = (items || []).reduce((acc, item) => {
    const key = item.shopName || "Campus Kitchen";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const shopCount = Object.keys(itemsByShop).length;

  if (loading && items.length === 0) {
    return (
      <div className="cart-page">
        <div className="page-title">
          <h1>Campus Order Cart</h1>
        </div>
        <p className="empty-message">Connecting to campus kitchens...</p>
      </div>
    );
  }

  /* EMPTY CART */
  if (items.length === 0) {
    return (
      <div className="cart-page">
        <div className="page-title">
          <h1>Campus Order Cart</h1>
          <p>Review and checkout items across campus shops.</p>
        </div>

        <div className="empty-cart">
          <div className="empty-cart-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
          </div>
          <h2>Your cart is currently empty</h2>
          <p>Explore campus kitchens and add your favorite dishes.</p>
          <button
            className="primary-button"
            onClick={() => navigate("/customer/home")}
          >
            Explore Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      {/* PAGE HEADER */}
      <div className="page-title cart-header-strip">
        <div>
          <h1>Campus Order Cart</h1>
          <p>
            Ordering from <strong>{shopCount} campus shop{shopCount > 1 ? "s" : ""}</strong>. Sub-orders will be dispatched simultaneously.
          </p>
        </div>

        <button
          type="button"
          className="btn-clear-cart"
          onClick={() => run("clear", clear)}
        >
          Clear All
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="cart-container">
        {/* MULTI-SHOP GROUPED ITEMS */}
        <div className="cart-items-grouped">
          {Object.entries(itemsByShop).map(([shopName, shopItems], idx) => {
            const shopSubtotal = shopItems.reduce(
              (sum, i) => sum + Number(i.subtotal || 0),
              0
            );

            return (
              <div className="shop-suborder-card" key={shopName}>
                {/* Shop Sub-Order Header */}
                <div className="shop-suborder-header">
                  <div className="shop-suborder-title-box">
                    <span className="suborder-tag">SUB-ORDER #{idx + 1}</span>
                    <h3 className="suborder-shop-name">{shopName}</h3>
                  </div>
                  <span className="suborder-subtotal">
                    Kitchen Total: <strong>{inr(shopSubtotal)}</strong>
                  </span>
                </div>

                {/* Items in this Shop */}
                <div className="suborder-items-list">
                  {shopItems.map((item) => (
                    <div className="cart-item-row" key={item.cartItemId}>
                      <FoodImage
                        src={item.imageUrl}
                        alt={item.foodName}
                        className="cart-item-thumb"
                      />

                      <div className="cart-item-main">
                        <h4 className="cart-item-name">{item.foodName}</h4>
                        <span className="cart-item-unit-price">{inr(item.price)} each</span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="quantity-controls-capsule">
                        <button
                          type="button"
                          disabled={busyId === item.cartItemId}
                          onClick={() =>
                            run(item.cartItemId, () =>
                              updateItem(item.cartItemId, item.quantity - 1)
                            )
                          }
                        >
                          −
                        </button>
                        <span className="qty-val">{item.quantity}</span>
                        <button
                          type="button"
                          disabled={busyId === item.cartItemId}
                          onClick={() =>
                            run(item.cartItemId, () =>
                              updateItem(item.cartItemId, item.quantity + 1)
                            )
                          }
                        >
                          +
                        </button>
                      </div>

                      {/* Line Subtotal */}
                      <div className="cart-item-line-total">
                        <strong>{inr(item.subtotal)}</strong>
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        className="btn-item-remove"
                        disabled={busyId === item.cartItemId}
                        onClick={() =>
                          run(item.cartItemId, () => removeItem(item.cartItemId))
                        }
                        title="Remove item"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* ORDER SUMMARY */}
        <div className="cart-summary-card">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Total Dishes</span>
            <span>{itemCount} items</span>
          </div>

          <div className="summary-row">
            <span>Participating Kitchens</span>
            <span>{shopCount} shops</span>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{inr(total)}</strong>
          </div>

          <div className="summary-row">
            <span>Campus Convenience Fee</span>
            <span style={{ color: "#16a34a", fontWeight: "600" }}>FREE</span>
          </div>

          <hr className="summary-divider" />

          <div className="summary-total-row">
            <span>Total Amount</span>
            <strong className="summary-total-price">{inr(total)}</strong>
          </div>

          <button
            className="btn-checkout-cta"
            onClick={() => navigate("/customer/checkout")}
          >
            Place Multi-Shop Order ({inr(total)}) →
          </button>

          <p className="summary-guarantee-note">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "middle", marginRight: 4 }}>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            Separate sub-orders are generated for each kitchen.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Cart;
