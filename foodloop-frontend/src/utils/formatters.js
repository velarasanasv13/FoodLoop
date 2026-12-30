import foodCooked from '../assets/food-cooked.jpg';
import foodVegetables from '../assets/food-vegetables.jpg';
import heroFood from '../assets/hero-food-sharing.jpg';
import aboutCommunity from '../assets/about-community.jpg';
import volunteerDelivery from '../assets/volunteer-delivery.jpg';

export const FOOD_CATEGORIES = [
  { value: 'COOKED_FOOD', label: 'Cooked Food' },
  { value: 'VEGETABLES', label: 'Vegetables' },
  { value: 'FRUITS', label: 'Fruits' },
  { value: 'BAKERY_ITEMS', label: 'Bakery Items' },
  { value: 'PACKAGED_FOOD', label: 'Packaged Food' },
  { value: 'OTHERS', label: 'Others' },
];

export const QUANTITY_UNITS = ['meals', 'kg', 'boxes', 'trays', 'packets', 'pieces', 'litres'];

export const CATEGORY_LABELS = FOOD_CATEGORIES.reduce((acc, c) => {
  acc[c.value] = c.label;
  return acc;
}, {});

export function getCategoryLabel(value) {
  return CATEGORY_LABELS[value] || value || 'Others';
}

export function getCategoryFallbackImage(category) {
  switch (category) {
    case 'COOKED_FOOD':
      return foodCooked;
    case 'VEGETABLES':
      return foodVegetables;
    case 'FRUITS':
      return aboutCommunity;
    case 'BAKERY_ITEMS':
      return volunteerDelivery;
    case 'PACKAGED_FOOD':
      return heroFood;
    default:
      return heroFood;
  }
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeDeadline(value) {
  if (!value) return 'Not specified';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const diffMs = date.getTime() - Date.now();
  const diffHrs = Math.round(diffMs / (1000 * 60 * 60));
  if (diffMs < 0) return 'Expired';
  if (diffHrs < 1) return 'Within 1 hour';
  if (diffHrs < 24) return `${diffHrs}h remaining`;
  const days = Math.round(diffHrs / 24);
  return `${days}d remaining`;
}

export function getInitials(name = 'FL') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'FL';
}

export function toLocalDateTimeInput(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
