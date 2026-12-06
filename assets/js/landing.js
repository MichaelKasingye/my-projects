// Product landing pages (and the "in build" screens): open the interest form as a dialog.
// Links still work without JavaScript.
import { wireInterestTriggers } from './core/interest-form.js';

wireInterestTriggers(document);
document.body.dataset.ready = 'true';
