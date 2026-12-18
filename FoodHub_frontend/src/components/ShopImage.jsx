import { useEffect, useState } from "react";

/**
 * Renders a shop's cover/logo image (`shop.imageUrl`) with a clean
 * monogram fallback if no image is set or the URL fails to load.
 */
const ShopImage = ({ src, name, className = "shop-card-image" }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = (name || "S")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (!src || failed) {
    return (
      <div
        className={`${className} shop-image--fallback`}
        role="img"
        aria-label={name ? `${name} logo` : "Shop logo"}
      >
        <div className="shop-fallback-badge">{initials}</div>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={src}
      alt={name ? `${name} logo` : "Shop logo"}
      onError={() => setFailed(true)}
    />
  );
};

export default ShopImage;
