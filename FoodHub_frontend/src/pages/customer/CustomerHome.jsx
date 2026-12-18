import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../api/client";
import { useApi } from "../../lib/useApi";
import { useCart } from "../../context/CartContext";
import FoodImage from "../../components/FoodImage";
import ShopImage from "../../components/ShopImage";
import DietaryBadge from "../../components/DietaryBadge";
import {
  DISH_TYPE_NAMES,
  DISH_TYPE_PRESETS,
  FOOD_CATEGORIES,
  inr,
  minutesLabel,
  prettyCategory,
} from "../../lib/format";

const DISH_SYNONYMS = {
  biryani: ["biryani", "biriyani"],
  desserts: ["dessert", "desserts", "ice cream", "halwa", "payasam", "gulab jamun", "cake"],
  snacks: ["snack", "snacks", "samosa", "puffs", "vada", "roll"],
  parotta: ["parotta", "paratha", "porotta"],
};

const CustomerHome = () => {
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDietary, setSelectedDietary] = useState("ALL");
  const [selectedDishType, setSelectedDishType] = useState("All");
  const [searchTab, setSearchTab] = useState("ALL");
  const [busyId, setBusyId] = useState(null);
  const [addedId, setAddedId] = useState(null);

  // GET /api/customer/shops
  const {
    data: shops,
    loading: shopsLoading,
    error: shopsError,
  } = useApi("/api/customer/shops", { pollMs: 10000 });

  const [foods, setFoods] = useState([]);
  const [foodsLoading, setFoodsLoading] = useState(true);
  const [foodsError, setFoodsError] = useState(null);

  const shopsRef = useRef(null);
  shopsRef.current = shops;
  const shopIdsKey = (shops || []).map((s) => `${s.id}:${s.availability}`).join(",");
  const prevShopIdsKeyRef = useRef(null);
  const hasLoadedOnceRef = useRef(false);

  // Load all available foods in a single parallel request (/api/customer/foods).
  // Falls back cleanly to per-shop requests if the backend hasn't restarted yet.
  const loadFoods = useCallback(async (isBackground = false) => {
    if (!isBackground) {
      setFoodsLoading(true);
      setFoodsError(null);
    }
    let waitingForShops = false;
    try {
      let nextFoods = null;
      try {
        const res = await api.get("/api/customer/foods");
        if (Array.isArray(res.data)) {
          nextFoods = res.data;
        }
      } catch {
        // Fallback for older backend before restart
      }

      if (nextFoods === null) {
        if (!shopsRef.current) {
          waitingForShops = true;
          return;
        }
        const results = await Promise.all(
          shopsRef.current.map((shop) =>
            api
              .get(`/api/customer/shops/${shop.id}/foods`)
              .then((res) => res.data || [])
              .catch(() => []),
          ),
        );
        nextFoods = results.flat();
      }

      setFoods((prev) =>
        isBackground && JSON.stringify(prev) === JSON.stringify(nextFoods)
          ? prev
          : nextFoods,
      );
      hasLoadedOnceRef.current = true;
    } catch (e) {
      if (!isBackground) {
        setFoodsError(e.message || "Failed to load food items");
        setFoods([]);
      }
    } finally {
      if (!isBackground && !waitingForShops) {
        setFoodsLoading(false);
      }
    }
  }, []);

  // Start loading foods immediately in parallel with /api/customer/shops
  useEffect(() => {
    loadFoods(false);
  }, [loadFoods]);

  // Trigger fallback if /foods needed shops, or background-refresh only when shop list changes
  useEffect(() => {
    if (!shops) return;
    if (!hasLoadedOnceRef.current) {
      prevShopIdsKeyRef.current = shopIdsKey;
      loadFoods(false);
      return;
    }
    if (prevShopIdsKeyRef.current === null) {
      prevShopIdsKeyRef.current = shopIdsKey;
      return;
    }
    if (prevShopIdsKeyRef.current !== shopIdsKey) {
      prevShopIdsKeyRef.current = shopIdsKey;
      loadFoods(true);
    }
  }, [loadFoods, shopIdsKey, shops === null]);

  const searchText = search.trim().toLowerCase();
  const dishFilterText = selectedDishType !== "All" ? selectedDishType.trim().toLowerCase() : "";

  // Collect any custom dish types entered by shop owners that aren't in the preset list.
  const customDishTypes = Array.from(
    new Set(
      foods
        .map((f) => (f.dishType || "").trim())
        .filter(
          (dt) =>
            dt &&
            !DISH_TYPE_NAMES.some((preset) => preset.toLowerCase() === dt.toLowerCase()),
        ),
    ),
  );

  const filteredFoodItems = foods.filter((food) => {
    if (selectedCategory !== "All" && food.category !== selectedCategory) {
      return false;
    }
    if (selectedDietary !== "ALL") {
      const foodDiet = food.dietaryType || "VEG";
      if (foodDiet !== selectedDietary) return false;
    }
    if (dishFilterText) {
      const dt = (food.dishType || "").toLowerCase();
      const nm = (food.name || "").toLowerCase();
      const cat = (food.category || "").toLowerCase().replace(/_/g, " ");
      const keywords = DISH_SYNONYMS[dishFilterText] || [dishFilterText];
      const matches = keywords.some(
        (kw) => dt.includes(kw) || nm.includes(kw) || cat.includes(kw),
      );
      if (!matches) {
        return false;
      }
    }
    if (!searchText) return true;
    return (
      (food.name || "").toLowerCase().includes(searchText) ||
      (food.category || "").toLowerCase().includes(searchText) ||
      (food.dishType || "").toLowerCase().includes(searchText) ||
      (food.shopName || "").toLowerCase().includes(searchText) ||
      (food.description || "").toLowerCase().includes(searchText)
    );
  });

  const isSearching = searchText.length > 0;
  const hasFoodFilter =
    selectedCategory !== "All" ||
    selectedDietary !== "ALL" ||
    selectedDishType !== "All";

  const hasAnyFilter = hasFoodFilter || isSearching;

  const matchingShopIds = new Set(filteredFoodItems.map((food) => food.shopId));

  const filteredShops = (shops || []).filter((shop) => {
    const matchesSearch =
      !searchText ||
      (shop.name || "").toLowerCase().includes(searchText) ||
      (shop.address || "").toLowerCase().includes(searchText) ||
      (shop.description || "").toLowerCase().includes(searchText);
    if (hasFoodFilter) {
      return matchingShopIds.has(shop.id) && (matchesSearch || matchingShopIds.has(shop.id));
    }
    if (isSearching) {
      return matchesSearch || matchingShopIds.has(shop.id);
    }
    return matchesSearch;
  });

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setSelectedDietary("ALL");
    setSelectedDishType("All");
    setSearchTab("ALL");
  };

  const activeFilterSummary = [
    selectedDietary !== "ALL" ? (selectedDietary === "VEG" ? "Veg" : "Non-Veg") : null,
    selectedDishType !== "All" ? selectedDishType : null,
    selectedCategory !== "All" ? prettyCategory(selectedCategory) : null,
    searchText ? `"${search.trim()}"` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  // POST /api/customer/cart { foodId, quantity }. Stays on this page instead
  // of jumping to the cart, so browsing and adding items from several shops
  // (the cart now allows that) does not get interrupted after every tap. The
  // button flashes "Added" and the nav cart badge updates as confirmation.
  const handleAddToCart = async (food) => {
    setBusyId(food.id);
    try {
      await addItem(food.id, 1);
      setAddedId(food.id);
      setTimeout(() => setAddedId((id) => (id === food.id ? null : id)), 1500);
    } catch (e) {
      window.alert(e.message || "Could not add this item to your cart.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className={`customer-home ${isSearching ? "is-search-mode" : ""}`}>

      {/* HERO / FULL-PAGE SEARCH HEADER (kept mounted so typing never loses focus) */}

      <div className={`customer-hero ${isSearching ? "is-compact-search" : ""}`}>

        {!isSearching ? (
          <div className="customer-hero-content">
            <h1>What are you craving today?</h1>

            <p>
              Find your favourite food from Q-Free shops.
            </p>
          </div>
        ) : (
          <div className="customer-hero-content">
            <h1>Search Results</h1>
            <p>
              Found <strong>{filteredFoodItems.length}</strong>{" "}
              {filteredFoodItems.length === 1 ? "dish" : "dishes"} &amp;{" "}
              <strong>{filteredShops.length}</strong>{" "}
              {filteredShops.length === 1 ? "shop" : "shops"} for &ldquo;{search.trim()}&rdquo;
            </p>
          </div>
        )}

        <div className="customer-search">

          <input
            type="text"
            placeholder="Search shops, food or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {isSearching && (
            <button
              type="button"
              className="search-clear-x"
              onClick={() => {
                setSearch("");
                setSearchTab("ALL");
              }}
              aria-label="Clear search"
              title="Clear search"
            >
              ×
            </button>
          )}

        </div>

      </div>

      {/* FULL-PAGE SEARCH FILTER BAR */}
      {isSearching && (
        <div className="fullpage-search-toolbar">
          <div className="search-tabs-group">
            <button
              type="button"
              className={`category-pill ${searchTab === "ALL" ? "selected" : ""}`}
              onClick={() => setSearchTab("ALL")}
            >
              All ({filteredFoodItems.length + filteredShops.length})
            </button>
            <button
              type="button"
              className={`category-pill ${searchTab === "FOODS" ? "selected" : ""}`}
              onClick={() => setSearchTab("FOODS")}
            >
              Food Items ({filteredFoodItems.length})
            </button>
            <button
              type="button"
              className={`category-pill ${searchTab === "SHOPS" ? "selected" : ""}`}
              onClick={() => setSearchTab("SHOPS")}
            >
              Shops ({filteredShops.length})
            </button>
          </div>

          <div className="dietary-filter-group">
            <button
              type="button"
              className={`dietary-filter-pill ${selectedDietary === "ALL" ? "active" : ""}`}
              onClick={() => setSelectedDietary("ALL")}
            >
              All
            </button>
            <button
              type="button"
              className={`dietary-filter-pill ${selectedDietary === "VEG" ? "active-veg" : ""}`}
              onClick={() => setSelectedDietary("VEG")}
            >
              <DietaryBadge type="VEG" />
            </button>
            <button
              type="button"
              className={`dietary-filter-pill ${selectedDietary === "NON_VEG" ? "active-non-veg" : ""}`}
              onClick={() => setSelectedDietary("NON_VEG")}
            >
              <DietaryBadge type="NON_VEG" />
            </button>
          </div>
        </div>
      )}


      {/* CATEGORIES — hidden during full-page search so results fill the screen */}

      {!isSearching && (
      <section className="customer-section">

        <div className="section-heading" style={{ flexWrap: "wrap", gap: 12 }}>

          <div>
            <h2>What&apos;s on your mind?</h2>

            <p>
              Filter by dish type, meal category, or dietary preference.
            </p>
          </div>

          {/* Veg / Non-Veg Filter Pills */}
          <div className="dietary-filter-group">
            <button
              type="button"
              className={`dietary-filter-pill ${selectedDietary === "ALL" ? "active" : ""}`}
              onClick={() => setSelectedDietary("ALL")}
            >
              All
            </button>
            <button
              type="button"
              className={`dietary-filter-pill ${selectedDietary === "VEG" ? "active-veg" : ""}`}
              onClick={() => setSelectedDietary("VEG")}
            >
              <DietaryBadge type="VEG" />
            </button>
            <button
              type="button"
              className={`dietary-filter-pill ${selectedDietary === "NON_VEG" ? "active-non-veg" : ""}`}
              onClick={() => setSelectedDietary("NON_VEG")}
            >
              <DietaryBadge type="NON_VEG" />
            </button>
          </div>

        </div>

        {/* Swiggy-style Circular Dish Plate Strip */}
        <div className="dish-plate-strip">
          <button
            type="button"
            className={`dish-plate-item ${selectedDishType === "All" ? "selected" : ""}`}
            onClick={() => setSelectedDishType("All")}
          >
            <div className="dish-plate-thumb dish-plate-all">All</div>
            <span>All Dishes</span>
          </button>

          {DISH_TYPE_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.label}
              className={`dish-plate-item ${selectedDishType === preset.label ? "selected" : ""}`}
              onClick={() =>
                setSelectedDishType((prev) =>
                  prev === preset.label ? "All" : preset.label,
                )
              }
            >
              <div className="dish-plate-thumb">
                <img src={preset.image} alt={preset.label} />
              </div>
              <span>{preset.label}</span>
            </button>
          ))}
        </div>

        {/* Dynamic Custom Categories + Meal Categories */}
        <div className="category-pills-row">
          <button
            type="button"
            className={
              selectedCategory === "All"
                ? "category-pill selected"
                : "category-pill"
            }
            onClick={() => setSelectedCategory("All")}
          >
            All Meals
          </button>

          {FOOD_CATEGORIES.map((category) => (
            <button
              type="button"
              key={category}
              className={
                selectedCategory === category
                  ? "category-pill selected"
                  : "category-pill"
              }
              onClick={() =>
                setSelectedCategory((prev) => (prev === category ? "All" : category))
              }
            >
              {prettyCategory(category)}
            </button>
          ))}

          {customDishTypes.map((custom) => (
            <button
              type="button"
              key={`custom-${custom}`}
              className={
                selectedDishType.toLowerCase() === custom.toLowerCase()
                  ? "category-pill selected custom-tag"
                  : "category-pill custom-tag"
              }
              onClick={() =>
                setSelectedDishType((prev) =>
                  prev.toLowerCase() === custom.toLowerCase() ? "All" : custom,
                )
              }
            >
              {custom}
            </button>
          ))}
        </div>

      </section>
      )}


      {/* FOOD ITEMS — placed directly below Categories so filter clicks show results immediately */}

      {(!isSearching || searchTab !== "SHOPS") && (
      <section className="customer-section">

        <div className="section-heading" style={{ flexWrap: "wrap", gap: 12 }}>

          <div>

            <h2>Food Items ({filteredFoodItems.length})</h2>

            <p>
              {activeFilterSummary
                ? `Showing ${activeFilterSummary} items.`
                : "Everything available across the shops right now."}
            </p>

          </div>

          {hasAnyFilter && (
            <button
              type="button"
              className="secondary-button"
              onClick={handleResetFilters}
            >
              Clear Filters
            </button>
          )}

        </div>

        {foodsError && (
          <p className="error-message">{foodsError}</p>
        )}

        {foodsLoading ? (

          <p className="empty-message">Loading food items...</p>

        ) : (

          <div className="food-grid">

            {filteredFoodItems.length > 0 ? (

              filteredFoodItems.map((food) => (

                <div
                  className="customer-food-card"
                  key={food.id}
                >

                  <FoodImage src={food.imageUrl} alt={food.name} />


                  <div className="food-card-content">

                    <div className="food-card-top">

                      <div className="food-title-with-diet">
                        <DietaryBadge type={food.dietaryType} showLabel={false} />
                        <h3>{food.name}</h3>
                      </div>

                      <span
                        className={
                          food.availability
                            ? "status-active"
                            : "status-inactive"
                        }
                      >
                        {food.availability ? "Available" : "Unavailable"}
                      </span>

                    </div>


                    <p className="food-category">
                      {prettyCategory(food.category)}
                      {food.dishType ? ` · ${food.dishType}` : ""} · {food.shopName}
                    </p>


                    <p className="food-description">
                      {food.description}
                    </p>


                    <p className="food-prep">
                      Prep time {minutesLabel(food.prepTimeMinutes)}
                    </p>


                    <div className="food-card-bottom">

                      <strong>
                        {inr(food.price)}
                      </strong>

                      <button
                        className="primary-button"
                        disabled={!food.availability || busyId === food.id}
                        onClick={() => handleAddToCart(food)}
                      >
                        {busyId === food.id
                          ? "Adding..."
                          : addedId === food.id
                            ? "Added ✓"
                            : "Add to Cart"}
                      </button>

                    </div>

                  </div>

                </div>

              ))

            ) : (

              <p className="empty-message">
                No food items found.
              </p>

            )}

          </div>

        )}

      </section>
      )}


      {/* SHOPS */}

      {(!isSearching || searchTab !== "FOODS") && (
      <section className="customer-section">

        <div className="section-heading">

          <div>
            <h2>Shops ({filteredShops.length})</h2>

            <p>
              {hasFoodFilter
                ? "Kitchens serving items matching your filter."
                : "Explore food from the Q-Free cafeteria shops."}
            </p>
          </div>

        </div>

        {shopsError && (
          <p className="error-message">{shopsError}</p>
        )}

        {shopsLoading ? (

          <p className="empty-message">Loading shops...</p>

        ) : (

          <div className="shop-grid">

            {filteredShops.length > 0 ? (

              filteredShops.map((shop) => (

                <div
                  className="customer-shop-card"
                  key={shop.id}
                >
                  <div className="shop-card-media">
                    <ShopImage src={shop.imageUrl} name={shop.name} />
                    <span
                      className={`shop-status-badge ${shop.availability === "OPEN"
                          ? "shop-open"
                          : "shop-closed"
                        }`}
                    >
                      {shop.availability === "OPEN" ? "Open" : "Closed"}
                    </span>
                  </div>

                  <div className="shop-card-content">

                    <h3>{shop.name}</h3>

                    <p>
                      {shop.address}
                    </p>


                    <div className="shop-card-footer">

                      <span>
                        {shop.foodItemCount ?? 0} items
                      </span>

                      <span
                        className={
                          shop.availability === "OPEN"
                            ? "shop-open"
                            : "shop-closed"
                        }
                      >
                        {shop.availability === "OPEN" ? "Open" : "Closed"}
                      </span>

                    </div>


                    <button
                      className="secondary-button shop-view-button"
                      disabled={shop.availability !== "OPEN"}
                      onClick={() =>
                        navigate(`/customer/shops/${shop.id}`)
                      }
                    >
                      View Food
                    </button>

                  </div>

                </div>

              ))

            ) : (

              <p className="empty-message">
                No shops found.
              </p>

            )}

          </div>

        )}

      </section>
      )}

    </div>
  );
};

export default CustomerHome;
