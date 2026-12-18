import { useState } from "react";

import api from "../../api/client";
import { useApi } from "../../lib/useApi";
import {
  DISH_TYPE_NAMES,
  FOOD_CATEGORIES,
  inr,
  prettyCategory,
} from "../../lib/format";
import ImageUploader from "../../components/ImageUploader";
import DietaryBadge from "../../components/DietaryBadge";

// Mirrors the backend CreateFoodRequest.
const emptyForm = {
  name: "",
  category: "BREAKFAST",
  dietaryType: "VEG",
  dishTypeSelect: "",
  customDishType: "",
  price: "",
  description: "",
  prepTimeMinutes: "15",
  availability: "true",
  imageUrl: "",
};

const FoodItems = () => {
  // GET /api/shop-owner/foods — only this owner's shop, resolved from the JWT.
  const { data, loading, error, reload } = useApi("/api/shop-owner/foods");
  const foodItems = data || [];

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const searchText = search.trim().toLowerCase();

  const filteredFoodItems = foodItems.filter((food) => {
    if (!searchText) return true;
    return (
      (food.name || "").toLowerCase().includes(searchText) ||
      (food.category || "").toLowerCase().includes(searchText) ||
      (food.dishType || "").toLowerCase().includes(searchText) ||
      (food.dietaryType || "").toLowerCase().includes(searchText)
    );
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleAdd = () => {
    setEditingFood(null);
    setFormData(emptyForm);
    setActionError("");
    setShowForm(true);
  };

  const handleEdit = (food) => {
    setEditingFood(food);

    const existingDish = food.dishType || "";
    const isPreset = !existingDish || DISH_TYPE_NAMES.includes(existingDish);

    setFormData({
      name: food.name || "",
      category: food.category || "BREAKFAST",
      dietaryType: food.dietaryType || "VEG",
      dishTypeSelect: isPreset ? existingDish : "__CUSTOM__",
      customDishType: isPreset ? "" : existingDish,
      price: String(food.price ?? ""),
      description: food.description || "",
      prepTimeMinutes: String(food.prepTimeMinutes ?? 15),
      availability: food.availability ? "true" : "false",
      imageUrl: food.imageUrl || "",
    });

    setActionError("");
    setShowForm(true);
  };

  // POST /api/shop-owner/foods  |  PUT /api/shop-owner/foods/{id}
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setActionError("");

    const resolvedDishType =
      formData.dishTypeSelect === "__CUSTOM__"
        ? formData.customDishType.trim()
        : formData.dishTypeSelect;

    const payload = {
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      category: formData.category,
      dietaryType: formData.dietaryType,
      dishType: resolvedDishType || null,
      imageUrl: formData.imageUrl || null,
      availability: formData.availability === "true",
      prepTimeMinutes: Number(formData.prepTimeMinutes),
    };

    try {
      if (editingFood) {
        await api.put(`/api/shop-owner/foods/${editingFood.id}`, payload);
      } else {
        await api.post("/api/shop-owner/foods", payload);
      }
      await reload();
      handleCloseForm();
    } catch (err) {
      setActionError(err.message || "Could not save this food item.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE /api/shop-owner/foods/{id}
  const handleDeleteClick = (food) => {
    setDeleteTarget(food);
  };

  const handleDeleteCancel = () => {
    setDeleteTarget(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setActionError("");
    try {
      await api.delete(`/api/shop-owner/foods/${deleteTarget.id}`);
      await reload();
    } catch (err) {
      setActionError(err.message || "Could not delete this food item.");
    } finally {
      setDeleteTarget(null);
    }
  };

  // PATCH /api/shop-owner/foods/{id}/toggle
  const handleToggle = async (id) => {
    setActionError("");
    try {
      await api.patch(`/api/shop-owner/foods/${id}/toggle`);
      await reload();
    } catch (err) {
      setActionError(err.message || "Could not change availability.");
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingFood(null);
    setFormData(emptyForm);
  };

  return (
    <div className="food-items-page">

      <div className="page-header">

        <div>
          <h1>Food Items</h1>
          <p>Manage the food items in your shop.</p>
        </div>

        <button
          className="primary-button"
          onClick={handleAdd}
        >
          + Add Food
        </button>

      </div>

      <div className="search-box">

        <input
          type="text"
          placeholder="Search food by name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      {(error || actionError) && (
        <p className="error-message">{actionError || error}</p>
      )}

      <div className="table-container">

        <table>

          <thead>
            <tr>
              <th>Food Name</th>
              <th>Veg / Non-Veg</th>
              <th>Category</th>
              <th>Dish Type</th>
              <th>Price</th>
              <th>Prep Time</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="8" className="empty-message">
                  Loading food items...
                </td>
              </tr>

            ) : filteredFoodItems.length > 0 ? (
              filteredFoodItems.map((food) => (

                <tr key={food.id}>

                  <td>
                    <div style={{ fontWeight: 600 }}>{food.name}</div>
                    {food.description && (
                      <div style={{ fontSize: 12, color: "var(--text-light)", marginTop: 2 }}>
                        {food.description}
                      </div>
                    )}
                  </td>

                  <td>
                    <DietaryBadge type={food.dietaryType} />
                  </td>

                  <td>{prettyCategory(food.category)}</td>

                  <td>{food.dishType || "—"}</td>

                  <td>{inr(food.price)}</td>

                  <td>{food.prepTimeMinutes ?? "—"} min</td>

                  <td>
                    <span
                      className={
                        food.availability
                          ? "status-active"
                          : "status-inactive"
                      }
                    >
                      {food.availability ? "Available" : "Unavailable"}
                    </span>
                  </td>

                  <td>

                    <div className="table-actions">

                      <button
                        className="view-button"
                        onClick={() => handleToggle(food.id)}
                      >
                        {food.availability ? "Disable" : "Enable"}
                      </button>

                      <button
                        className="edit-button"
                        onClick={() => handleEdit(food)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDeleteClick(food)}
                      >
                        Delete
                      </button>

                    </div>

                  </td>

                </tr>

              ))
            ) : (

              <tr>
                <td
                  colSpan="8"
                  className="empty-message"
                >
                  No food items found.
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

      {showForm && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <h2>
                {editingFood
                  ? "Edit Food"
                  : "Add Food"}
              </h2>

              <button
                className="close-button"
                onClick={handleCloseForm}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <ImageUploader
                value={formData.imageUrl}
                onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                folder="foods"
                label="Dish Photo"
                helperText="Upload appetizing photo of your dish (JPG, PNG, WEBP max 5MB)"
                aspectRatio="4/3"
              />

              <div className="form-group">
                <label>Food Name</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter food name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  {FOOD_CATEGORIES.map((c) => (
                    <option value={c} key={c}>
                      {prettyCategory(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Dietary Type (Veg / Non-Veg)</label>

                <div className="dietary-selector">
                  <button
                    type="button"
                    className={`dietary-option ${formData.dietaryType === "VEG" ? "is-selected-veg" : ""}`}
                    onClick={() => setFormData({ ...formData, dietaryType: "VEG" })}
                  >
                    <DietaryBadge type="VEG" />
                  </button>
                  <button
                    type="button"
                    className={`dietary-option ${formData.dietaryType === "NON_VEG" ? "is-selected-non-veg" : ""}`}
                    onClick={() => setFormData({ ...formData, dietaryType: "NON_VEG" })}
                  >
                    <DietaryBadge type="NON_VEG" />
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Dish / Sub-Category Type</label>

                <select
                  name="dishTypeSelect"
                  value={formData.dishTypeSelect}
                  onChange={handleChange}
                >
                  <option value="">-- Select Dish Type (Optional) --</option>
                  {DISH_TYPE_NAMES.map((dish) => (
                    <option value={dish} key={dish}>
                      {dish}
                    </option>
                  ))}
                  <option value="__CUSTOM__">Other (Type Custom Category...)</option>
                </select>
              </div>

              {formData.dishTypeSelect === "__CUSTOM__" && (
                <div className="form-group">
                  <label>Custom Category Name</label>

                  <input
                    type="text"
                    name="customDishType"
                    placeholder="e.g. Fresh Juice, South Indian Combo, Momos"
                    value={formData.customDishType}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label>Price (₹)</label>

                <input
                  type="number"
                  name="price"
                  placeholder="Enter price"
                  value={formData.price}
                  onChange={handleChange}
                  min="1"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Preparation Time (minutes)</label>

                <input
                  type="number"
                  name="prepTimeMinutes"
                  placeholder="e.g. 15"
                  value={formData.prepTimeMinutes}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>

                <input
                  type="text"
                  name="description"
                  placeholder="Enter food description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Status</label>

                <select
                  name="availability"
                  value={formData.availability}
                  onChange={handleChange}
                >
                  <option value="true">
                    Available
                  </option>

                  <option value="false">
                    Unavailable
                  </option>
                </select>
              </div>

              {actionError && (
                <p className="error-message">{actionError}</p>
              )}

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCloseForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingFood
                    ? "Save Changes"
                    : "Add Food"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={handleDeleteCancel}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>

            <div className="modal-header">
              <h2>Confirm Deletion</h2>
              <button className="close-button" onClick={handleDeleteCancel}>
                ×
              </button>
            </div>

            <div style={{ padding: "20px 24px 8px" }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "16px 18px",
                borderRadius: 12,
                background: "#fef2f2",
                border: "1px solid #fecaca",
                marginBottom: 18,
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
                    <path d="M3 6h18"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
                    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    <line x1="10" y1="11" x2="10" y2="17"/>
                    <line x1="14" y1="11" x2="14" y2="17"/>
                  </svg>
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, color: "#991b1b", fontSize: 15 }}>
                    Delete Food Item
                  </p>
                  <p style={{ margin: "4px 0 0", color: "#b91c1c", fontSize: 13.5, lineHeight: 1.5 }}>
                    Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action cannot be undone.
                  </p>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={handleDeleteCancel}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-button"
                onClick={handleDeleteConfirm}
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
                Delete Item
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default FoodItems;
