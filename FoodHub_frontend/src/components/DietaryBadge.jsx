/**
 * Standard Indian FSSAI-style Veg (green dot) / Non-Veg (red dot) indicator icon.
 */
const DietaryBadge = ({ type = "VEG", showLabel = true }) => {
  const isNonVeg = type === "NON_VEG";
  const label = isNonVeg ? "Non-Veg" : "Veg";

  return (
    <span
      className={`dietary-badge ${isNonVeg ? "is-non-veg" : "is-veg"}`}
      title={label}
    >
      <span className="dietary-box" aria-hidden="true">
        <span className="dietary-dot" />
      </span>
      {showLabel && <span className="dietary-label">{label}</span>}
    </span>
  );
};

export default DietaryBadge;
