// interest.html?product=<slug>&type=<TYPE>&industry=<slug>
import { mountInterestForm } from '../core/interest-form.js';

const host = document.querySelector('[data-interest-page]');
const params = new URLSearchParams(location.search);
host.querySelector('[data-loading]')?.remove();
const holder = document.createElement('div');
host.append(holder);
mountInterestForm(holder, {
  product: params.get('product') || '',
  type: (params.get('type') || '').toUpperCase(),
  industry: params.get('industry') || '',
  source: params.get('from') || document.referrer.replace(location.origin, '') || location.pathname,
}).then(() => { document.body.dataset.ready = 'true'; });
