// The only way the browser reads the product registry (data/products.json, data/industries.json).

const PRODUCTS_URL = new URL('../../../data/products.json', import.meta.url);
const INDUSTRIES_URL = new URL('../../../data/industries.json', import.meta.url);
let cache = null;

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url.pathname} (${res.status})`);
  return res.json();
}

/** @returns {Promise<{products: object[], industries: object[]}>} */
export function loadRegistry() {
  if (!cache) {
    cache = Promise.all([getJSON(PRODUCTS_URL), getJSON(INDUSTRIES_URL)]).then(([products, industries]) => {
      const byIndustry = new Map(industries.map((i) => [i.slug, i]));
      products.forEach((p) => { p.industryName = byIndustry.get(p.industry)?.name || p.industry; });
      industries.forEach((i) => { i.count = products.filter((p) => p.industry === i.slug).length; });
      return { products, industries };
    });
  }
  return cache;
}

export async function getProduct(slug) {
  const { products } = await loadRegistry();
  return products.find((p) => p.slug === slug) || null;
}

export const SITE_ROOT = new URL('../../../', import.meta.url).pathname;
export const productUrl = (slug) => `${SITE_ROOT}demos/${slug}/`;
export const productNo = (id) => `No. ${String(id).padStart(3, '0')}`;
export const AI_LABELS = { 'ai-first': 'AI-first', 'ai-enhanced': 'AI-enhanced', traditional: 'Traditional' };
