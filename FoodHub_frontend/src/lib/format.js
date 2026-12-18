// Prices from the backend are BigDecimal serialized as numbers/strings.
export function inr(value) {
  const n = Number(value == null ? 0 : value);
  return '₹' + (Number.isFinite(n) ? n : 0).toFixed(2);
}

export function dateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString();
}

// e.g. "11:42 AM"
export function timeOnly(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// ORDER_PLACED -> "Order Placed", READY_FOR_PICKUP -> "Ready for Pickup"
const STATUS_WORDS = {
  ORDER_PLACED: 'Order Placed',
  PREPARING: 'Preparing',
  READY_FOR_PICKUP: 'Ready for Pickup',
  COMPLETED: 'Completed',
};
export function prettyStatus(s) {
  if (!s) return '';
  return STATUS_WORDS[s] || String(s).replace(/_/g, ' ');
}

export function minutesLabel(m) {
  return m == null ? '—' : `~${m} min`;
}

// The fulfillment lifecycle, in order (backend Order.FulfillmentStatus).
export const FULFILLMENT_STEPS = [
  'ORDER_PLACED',
  'PREPARING',
  'READY_FOR_PICKUP',
  'COMPLETED',
];

// Food.Category enum on the backend.
export const FOOD_CATEGORIES = [
  'BREAKFAST',
  'LUNCH',
  'DINNER',
  'SNACKS',
  'BEVERAGES',
  'FAST_FOOD',
  'DESSERTS',
];

export const DIETARY_TYPES = ['VEG', 'NON_VEG'];

export function prettyDietary(d) {
  return d === 'NON_VEG' ? 'Non-Veg' : 'Veg';
}

// Preset dish/sub-category types with matching local thumbnails from public/images/foods/.
export const DISH_TYPE_PRESETS = [
  { label: 'Biryani', image: '/images/foods/biriyani.png' },
  { label: 'Dosa', image: '/images/foods/dosa.png' },
  { label: 'Idli', image: '/images/foods/idli.png' },
  { label: 'Parotta', image: '/images/foods/parotta.png' },
  { label: 'Poori', image: '/images/foods/poori-masala.png' },
  { label: 'Pongal', image: '/images/foods/ven-pongal.png' },
  { label: 'Rolls', image: '/images/foods/chicken-roll.png' },
  { label: 'Meals', image: '/images/foods/south-indian-veg-meals.png' },
  { label: 'North Indian', image: '/images/foods/paneer-butter-masala.png' },
  { label: 'Chinese', image: '/images/foods/gobi-manchurian.png' },
  { label: 'Snacks', image: '/images/foods/samosa.png' },
  { label: 'Sandwich', image: '/images/foods/veg-sandwich.png' },
  { label: 'Juice', image: '/images/foods/spiced-buttermilk.png' },
  { label: 'Tea', image: '/images/foods/tea.png' },
  { label: 'Coffee', image: '/images/foods/coffee.png' },
  { label: 'Desserts', image: '/images/foods/bread-halwa.png' },
  { label: 'Pizza', image: '/images/foods/puffs.png' },
  { label: 'Burger', image: '/images/foods/veg-sandwich.png' },
];

export const DISH_TYPE_NAMES = DISH_TYPE_PRESETS.map((d) => d.label);

export function prettyCategory(c) {
  return c ? String(c).replace(/_/g, ' ') : '';
}
