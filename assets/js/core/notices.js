// Standard notices required by the content rules (spec section 9): health disclaimer and simulated-transaction label.
import { html, icon } from './utils.js';

/** "Not medical advice" note for assistant, symptom and chat views in health and mental-health products. */
export const healthNote = () => html`<p class="disclaimer" role="note"><strong>Not medical advice.</strong> In an emergency, contact local emergency services.</p>`;

/** Label for any regulated action that only pretends to happen. */
export const simLabel = () => html`<p class="sim-label">${icon('info', 'icon-sm')} Simulated — no real transaction</p>`;
