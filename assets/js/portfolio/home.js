// index.html: the complete index runs the directory without touching the page URL,
// except when the visitor arrives with a query for it.
import { mountDirectory } from './directory-core.js';

const root = document.querySelector('[data-directory]');
mountDirectory(root, { syncUrl: false }).then(() => { document.body.dataset.ready = 'true'; });
