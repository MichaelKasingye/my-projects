// prototypes.html
import { mountDirectory } from './directory-core.js';

const root = document.querySelector('[data-directory]');
mountDirectory(root).then(() => { document.body.dataset.ready = 'true'; });
