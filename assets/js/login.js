// demos/<slug>/login.html for complete products: simulated demo login.
import { wireLogin } from './core/demo-auth.js';
import { wireInterestTriggers } from './core/interest-form.js';

const form = document.querySelector('[data-login]');
if (form) wireLogin(form);
wireInterestTriggers(document);
document.body.dataset.ready = 'true';
