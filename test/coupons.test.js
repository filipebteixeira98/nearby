import assert from 'node:assert/strict';
import test from 'node:test';
import {
  claimCoupon,
  emptyWallet,
  getStatus,
  isValidWallet,
  matchesSearch,
  toggleFavorite,
  markCouponUsed,
} from '../src/coupons.js';

const offer = {
  id: 'coffee',
  name: 'Café da Praça',
  description: 'Desconto no pão de queijo',
  category: 'Alimentação',
  district: 'São José',
  expiresOn: '2028-02-29',
};
const noon = new Date(2028, 1, 29, 12);
const lastMoment = new Date(2028, 1, 29, 23, 59, 59, 999);
const midnight = new Date(2028, 2, 1);

test('toggling a favorite keeps coupons and leaves earlier states intact', () => {
  const active = claimCoupon(emptyWallet, offer, noon);
  const saved = toggleFavorite(active, offer.id);
  assert.deepEqual(saved.favorites, [offer.id]);
  assert.deepEqual(active.favorites, []);
  assert.deepEqual(toggleFavorite(saved, offer.id), active);
});

test('a coupon can be claimed and used only once', () => {
  assert.equal(getStatus(emptyWallet, offer, noon), 'available');
  assert.equal(markCouponUsed(emptyWallet, offer, noon), emptyWallet);
  const active = claimCoupon(emptyWallet, offer, noon);
  assert.equal(getStatus(active, offer, noon), 'active');
  assert.equal(claimCoupon(active, offer, noon), active);
  const used = markCouponUsed(active, offer, lastMoment);
  assert.deepEqual(used.coupons[offer.id], { claimedAt: noon.getTime(), usedAt: lastMoment.getTime() });
  assert.equal(active.coupons[offer.id].usedAt, null);
  assert.equal(getStatus(used, offer, midnight), 'used');
  assert.equal(markCouponUsed(used, offer, lastMoment), used);
  assert.equal(claimCoupon(used, offer, lastMoment), used);
});

test('expiry starts at local midnight after the last valid day', () => {
  const active = claimCoupon(emptyWallet, offer, lastMoment);
  assert.equal(getStatus(active, offer, lastMoment), 'active');
  assert.equal(getStatus(active, offer, midnight), 'expired');
  assert.equal(getStatus(emptyWallet, offer, midnight), 'expired');
  assert.equal(markCouponUsed(active, offer, midnight), active);
  assert.equal(claimCoupon(emptyWallet, offer, midnight), emptyWallet);
  assert.equal(markCouponUsed(active, offer, noon), active);
});

test('stored data requires unique favorites and consistent timestamps', () => {
  const active = claimCoupon(toggleFavorite(emptyWallet, offer.id), offer, noon);
  const used = markCouponUsed(active, offer, lastMoment);
  for (const wallet of [emptyWallet, active, used]) {
    assert.ok(isValidWallet(JSON.parse(JSON.stringify(wallet))));
  }
  for (const invalid of [null, {}, { favorites: [], coupons: [] }, { favorites: ['x', 'x'], coupons: {} }]) {
    assert.equal(isValidWallet(invalid), false);
  }
  for (const invalid of [null, {}, { claimedAt: 2, usedAt: 1 }, { claimedAt: '1', usedAt: null }]) {
    assert.equal(isValidWallet({ favorites: [], coupons: { coffee: invalid } }), false);
  }
});

test('search covers each field regardless of accents, case, or extra whitespace', () => {
  for (const query of ['  CAFE    da praca ', 'PAO de QUEIJO', 'alimentacao', 'sao jose', '']) {
    assert.ok(matchesSearch(offer, query));
  }
  assert.equal(matchesSearch(offer, 'pizza'), false);
});
