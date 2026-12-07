// Product app runtime: guard, shell wiring, hash routing, views, tour, persona, reset.
import { html, setHTML, $, $$, icon } from './utils.js';
import { getProduct } from './registry.js';
import { createRouter } from './router.js';
import { guard, endSession } from './demo-auth.js';
import { createTour } from './tour.js';
import { toast } from './toast.js';
import { openDialog, openDrawer, confirmDialog } from './modal.js';
import { openInterestModal } from './interest-form.js';

const MODULES = {
  'records-workspace': () => import('../modules/records-workspace.js'),
  scheduler: () => import('../modules/scheduler.js'),
  pipeline: () => import('../modules/pipeline.js'),
  'map-ops': () => import('../modules/map-ops.js'),
  telemetry: () => import('../modules/telemetry.js'),
  'orbit-view': () => import('../modules/orbit-view.js'),
  assistant: () => import('../modules/assistant.js'),
  catalogue: () => import('../modules/catalogue.js'),
  feed: () => import('../modules/feed.js'),
  inbox: () => import('../modules/inbox.js'),
  ledger: () => import('../modules/ledger.js'),
  inspection: () => import('../modules/inspection.js'),
  analytics: () => import('../modules/analytics.js'),
  builder: () => import('../modules/builder.js'),
};

/**
 * @typedef {{module?: string, options?: (ctx: object) => object, load?: () => Promise<{render: Function}>,
 *   note?: (ctx: object) => import('./utils.js').SafeHTML}} ViewDef   note: shown above the view (disclaimers, simulation labels)
 * @param {{slug: string, store: object, views: Record<string, ViewDef>, tourEvents?: Record<number, string|string[]>,
 *          personas?: string[], onPersona?: (p: string) => void, aside?: (el: HTMLElement, ctx: object) => void}} config
 */
export async function bootApp(config) {
  const { slug, store } = config;
  if (!guard(slug)) return;
  const product = await getProduct(slug);
  const main = $('[data-view-root]');
  const shell = $('.shell');
  const personaKey = `demo:${slug}:persona`;
  const personas = product.app.personas || [];
  let persona = sessionStorage.getItem(personaKey) || personas[0] || '';
  let cleanup = null;
  let current = null;

  const interest = () => openInterestModal({ product: slug, type: 'PROTOTYPE', source: `${location.pathname}${location.hash}` });
  const tour = createTour({ product, store, events: config.tourEvents, onInterest: interest });

  // persona switcher
  const personaSel = $('[data-persona]');
  if (personaSel) {
    if (personas.length > 1) {
      setHTML(personaSel, html`${personas.map((p) => html`<option ${p === persona ? html`selected` : ''}>${p}</option>`)}`);
      personaSel.addEventListener('change', () => {
        persona = personaSel.value;
        sessionStorage.setItem(personaKey, persona);
        config.onPersona?.(persona);
        toast(`Viewing as ${persona}`);
        if (current) render(current);
      });
    } else {
      personaSel.closest('[data-persona-wrap]')?.setAttribute('hidden', '');
    }
  }

  // shell actions
  document.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-action]');
    if (!a) return;
    const act = a.dataset.action;
    if (act === 'reset') {
      e.preventDefault();
      if (await confirmDialog('Reset demo data?', 'Everything you created or changed in this demo will be replaced by the original sample data.', 'Reset demo')) {
        store.reset();
        tour.reset();
        toast('Demo data restored');
        if (current) render(current);
      }
    } else if (act === 'exit') {
      e.preventDefault();
      endSession(slug);
      location.href = './';
    } else if (act === 'interest') {
      e.preventDefault();
      interest();
    } else if (act === 'tour') {
      e.preventDefault();
      tour.open();
    } else if (act === 'menu') {
      shell.classList.toggle('nav-open');
      a.setAttribute('aria-expanded', String(shell.classList.contains('nav-open')));
    } else if (act === 'collapse') {
      shell.classList.toggle('collapsed');
      a.setAttribute('aria-pressed', String(shell.classList.contains('collapsed')));
    }
  });
  $$('[data-nav]').forEach((l) => l.addEventListener('click', () => shell.classList.remove('nav-open')));

  const viewDefs = product.app.views;
  const router = createRouter((route) => render(route), viewDefs[0].key);

  const ctx = {
    product, store, toast, openDialog, openDrawer, confirmDialog,
    get persona() { return persona; },
    navigate: (...args) => router.navigate(...args),
    tour,
    interest,
  };

  // config.aside(el, ctx): product content for the mobile-frame side panel (desktop only), rendered once; it subscribes itself
  const asideSlot = $('[data-aside-slot]');
  if (asideSlot && config.aside) config.aside(asideSlot, ctx);

  async function render(route) {
    const def = config.views[route.view];
    const meta = viewDefs.find((v) => v.key === route.view);
    if (!def || !meta) { router.navigate(viewDefs[0].key); return; }
    current = route;
    if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
    $$('[data-nav]').forEach((l) => {
      if (l.dataset.nav === route.view) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current');
    });
    document.title = `${meta.label} · ${product.name} demo`;
    document.body.dataset.ready = 'false';
    setHTML(main, html`<header class="view-head">
        <div><h1 tabindex="-1" data-view-title>${meta.label}</h1><p>${meta.description}</p></div>
        <div class="flex flex-wrap gap-2" data-view-actions></div>
      </header>
      ${def.note ? html`<div class="view-note" data-view-note>${def.note(ctx)}</div>` : ''}
      <div class="view-body" data-view-body><div class="skeleton" style="height:12rem"></div></div>`);
    main.dataset.view = route.view;
    const body = $('[data-view-body]', main);
    const viewCtx = { ...ctx, params: route.params, query: route.query, actions: $('[data-view-actions]', main), meta };
    try {
      let result;
      if (def.load) {
        const mod = await def.load();
        result = await mod.render(body, viewCtx);
      } else {
        const mod = await MODULES[def.module]();
        result = await mod.mount(body, { ...(def.options ? def.options(viewCtx) : {}), ctx: viewCtx });
      }
      cleanup = typeof result === 'function' ? result : (result?.destroy || null);
    } catch (err) {
      console.error(err);
      setHTML(body, html`<div class="empty"><strong>This view could not load.</strong>Try Reset demo data from the banner.</div>`);
    }
    tour.visit(route.view);
    if (route.focus !== false) $('[data-view-title]', main)?.focus({ preventScroll: false });
    document.body.dataset.ready = 'true';
    window.__READY__ = true;
  }

  router.start();
  return ctx;
}

export { icon };
