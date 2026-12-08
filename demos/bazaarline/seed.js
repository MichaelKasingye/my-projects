// Bazaarline seed: one fictional seller's ten kitchen listings on a marketplace. Each has a landed cost, a 15% marketplace
// fee, our price and the rival offers. We hold the buy box when in stock and at or below the lowest rival offer. Sessions
// are product-page visits per day; the buy-box share is the share of sessions on listings we win.
export const SELLER = { name: 'Brightfold Home', fee: 0.15, rating: 98 };
export const HEALTH = [
  { key: 'late', label: 'Late shipment rate', value: 2.1, target: 4 },
  { key: 'defect', label: 'Order defect rate', value: 0.6, target: 1 },
  { key: 'cancel', label: 'Pre-ship cancel rate', value: 0.4, target: 2.5 },
];
export const ATTRS = { 'Capacity': 'for example 750 ml', 'Material grade': 'for example 18/8 stainless', 'Dimensions': 'for example 24 × 8 cm', 'Care': 'for example dishwasher safe', 'Pack size': 'for example 6 pieces', 'Country of origin': 'for example Portugal' };

const RIVALS = ['Kestrel Goods', 'Northway Supply', 'Larkspur Living', 'Mosswood Co', 'Tidewater Home'];
const L = (id, name, cost, price, lowest, units, sessions, stock, lead, quality, missing, extra = {}) => ({
  id, name, listing: `BL-${(48201 + Number(id.slice(2)) * 137).toString()}`, cost, price, units, sessions, stock, lead, quality, missing,
  offers: [lowest, +(lowest + 0.6).toFixed(2), +(lowest + 1.9).toFixed(2)].map((p, i) => ({ seller: RIVALS[(Number(id.slice(2)) + i) % RIVALS.length], price: p, prime: i !== 1 })),
  inbound: 0, eta: null, rule: null, ...extra,
});

export const seed = () => ({
  listings: [
    L('S-01', 'Steel bottle 750 ml', 14.2, 24.99, 24.49, 38, 1400, 520, 21, 72, ['Capacity', 'Material grade']),
    L('S-02', 'Bamboo cutlery set', 6.1, 12.99, 12.99, 22, 640, 900, 28, 91, []),
    L('S-03', 'Insulated lunch bag', 10.4, 19.5, 21, 15, 520, 120, 30, 84, ['Dimensions']),
    L('S-04', 'Silicone lids x6', 10.1, 15.99, 14.75, 18, 610, 300, 24, 88, ['Care']),
    L('S-05', 'Glass meal-prep boxes x4', 13.8, 27.99, 27.99, 12, 380, 600, 35, 95, []),
    L('S-06', 'Beeswax wraps x3', 5.4, 13.49, 13.99, 20, 450, 90, 18, 79, ['Pack size', 'Care'], { inbound: 400, eta: 6 }),
    L('S-07', 'Collapsible colander', 7.2, 16.99, 16.49, 9, 300, 140, 28, 68, ['Dimensions', 'Material grade', 'Country of origin']),
    L('S-08', 'Stainless straws x8', 3.1, 8.99, 8.99, 30, 700, 900, 21, 93, []),
    L('S-09', 'Cast iron trivet', 6.5, 18, 18.5, 6, 180, 300, 40, 86, ['Dimensions']),
    L('S-10', 'Cotton produce bags x5', 4.2, 11.99, 11.49, 14, 390, 220, 21, 81, ['Pack size']),
  ],
  /** Weekly buy-box share, %, for the seven weeks before this one. */
  shareHistory: [58, 55, 53, 50, 49, 52, 51],
  __seq: 100,
});
