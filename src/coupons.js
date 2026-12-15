export const emptyWallet = { favorites: [], coupons: {} };

function isId(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isTimestamp(value) {
  return Number.isInteger(value) && value >= 0 && Number.isFinite(new Date(value).getTime());
}

export function isValidWallet(value) {
  const { favorites, coupons } = value ?? {};
  if (!Array.isArray(favorites) || !favorites.every(isId)) return false;
  if (new Set(favorites).size !== favorites.length) return false;
  if (!coupons || typeof coupons !== 'object' || Array.isArray(coupons)) return false;

  return Object.entries(coupons).every(([id, coupon]) => {
    if (!isId(id) || !isTimestamp(coupon?.claimedAt)) return false;
    const { claimedAt, usedAt } = coupon;
    return usedAt === null || (isTimestamp(usedAt) && usedAt >= claimedAt);
  });
}

export function toggleFavorite(wallet, id) {
  const { favorites } = wallet;
  const updated = favorites.includes(id)
    ? favorites.filter(item => item !== id)
    : [...favorites, id];
  return { ...wallet, favorites: updated };
}

export function getStatus(wallet, offer, now = new Date()) {
  const coupon = wallet.coupons[offer.id];
  if (coupon?.usedAt != null) return 'used';
  const expiresAt = new Date(`${offer.expiresOn}T23:59:59.999`);
  if (now > expiresAt) return 'expired';
  return coupon?.claimedAt != null ? 'active' : 'available';
}

export function claimCoupon(wallet, offer, now = new Date()) {
  if (getStatus(wallet, offer, now) !== 'available') return wallet;
  const coupon = { claimedAt: now.getTime(), usedAt: null };
  return { ...wallet, coupons: { ...wallet.coupons, [offer.id]: coupon } };
}

export function markCouponUsed(wallet, offer, now = new Date()) {
  if (getStatus(wallet, offer, now) !== 'active') return wallet;
  const coupon = wallet.coupons[offer.id];
  if (now.getTime() < coupon.claimedAt) return wallet;
  const used = { ...coupon, usedAt: now.getTime() };
  return { ...wallet, coupons: { ...wallet.coupons, [offer.id]: used } };
}

function normalize(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
}

export function matchesSearch(offer, query) {
  const text = [offer.name, offer.description, offer.category, offer.district].join(' ');
  return normalize(text).includes(normalize(query));
}
