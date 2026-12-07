// Keyboard pattern for button-based radio groups ([role=radiogroup] > [role=radio]):
// one tab stop per group, arrow keys move and select, Home/End jump. Call tidy() after each render.

const radiosIn = (g) => Array.from(g.querySelectorAll('[role="radio"]')).filter((r) => r.closest('[role="radiogroup"]') === g && !r.disabled);

/** Give each group a single tab stop: the checked option, or the first. */
export function tidyRadios(root) {
  root.querySelectorAll('[role="radiogroup"]').forEach((g) => {
    const rs = radiosIn(g);
    const on = rs.find((r) => r.getAttribute('aria-checked') === 'true') || rs[0];
    rs.forEach((r) => { r.tabIndex = r === on ? 0 : -1; });
  });
}

/** Install arrow-key handling on root; returns a cleanup function. Selecting clicks the option, so existing click handlers run. */
export function radioKeys(root) {
  const onKey = (e) => {
    const r = e.target.closest('[role="radio"]');
    const g = r?.closest('[role="radiogroup"]');
    if (!g || !root.contains(g)) return;
    const rs = radiosIn(g);
    const i = rs.indexOf(r);
    const keys = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: rs.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = rs[(keys[e.key] + rs.length) % rs.length];
    const sel = next.dataset ? Object.keys(next.dataset).map((k) => `[data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${CSS.escape(next.dataset[k])}"]`).join('') : '';
    next.click();
    // the click may re-render: focus the option that now stands where `next` was
    (root.querySelector(sel) || next).focus();
    tidyRadios(root);
  };
  root.addEventListener('keydown', onKey);
  return () => root.removeEventListener('keydown', onKey);
}
