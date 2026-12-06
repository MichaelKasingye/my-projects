// Disclosure menu: a button with aria-expanded controlling a sibling [data-menu]. Escape and outside click close it.
export function wireDropdown(button) {
  const menu = document.getElementById(button.getAttribute('aria-controls'));
  if (!menu) return () => {};
  const close = () => { button.setAttribute('aria-expanded', 'false'); menu.hidden = true; };
  const toggle = () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    if (open) menu.querySelector('button, a, [tabindex]')?.focus();
  };
  const outside = (e) => { if (!menu.contains(e.target) && e.target !== button && !button.contains(e.target)) close(); };
  const esc = (e) => { if (e.key === 'Escape' && !menu.hidden) { close(); button.focus(); } };
  button.addEventListener('click', toggle);
  document.addEventListener('click', outside);
  document.addEventListener('keydown', esc);
  close();
  return () => {
    button.removeEventListener('click', toggle);
    document.removeEventListener('click', outside);
    document.removeEventListener('keydown', esc);
  };
}
