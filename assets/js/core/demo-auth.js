// Simulated demo login. No real credentials; the session is a sessionStorage flag.
import { validate, showErrors, readForm } from './form-validation.js';

export const sessionKey = (slug) => `demo:${slug}:session`;

export function hasSession(slug) {
  try { return Boolean(sessionStorage.getItem(sessionKey(slug))); } catch { return false; }
}

export function startSession(slug, user) {
  try { sessionStorage.setItem(sessionKey(slug), JSON.stringify({ user, at: new Date().toISOString() })); } catch { /* ignore */ }
}

export function endSession(slug) {
  try {
    Object.keys(sessionStorage).filter((k) => k.startsWith(`demo:${slug}`)).forEach((k) => sessionStorage.removeItem(k));
  } catch { /* ignore */ }
}

/** Redirect to login.html when there is no demo session. Returns false if redirected. */
export function guard(slug) {
  if (hasSession(slug)) return true;
  location.replace('login.html');
  return false;
}

/** Wire the login form generated on demos/<slug>/login.html. */
export function wireLogin(form) {
  const slug = document.body.dataset.product;
  const expectedEmail = form.dataset.email.toLowerCase();
  const expectedCode = form.dataset.passcode;
  const fields = [
    { key: 'email', label: 'Demo email', type: 'email', required: true },
    { key: 'passcode', label: 'Demo passcode', required: true },
  ];
  const enter = () => {
    startSession(slug, { email: expectedEmail });
    location.href = 'app.html';
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const values = readForm(form, fields);
    const errors = validate(fields, values);
    if (!errors.email && values.email.toLowerCase() !== expectedEmail) errors.email = `Use the demo account shown above (${expectedEmail}).`;
    if (!errors.passcode && values.passcode !== expectedCode) errors.passcode = `The demo passcode is ${expectedCode}.`;
    if (showErrors(form, errors, 'login')) enter();
  });
  document.querySelector('[data-one-click]')?.addEventListener('click', enter);
}
