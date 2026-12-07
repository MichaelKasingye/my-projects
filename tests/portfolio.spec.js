// Portfolio: homepage sections, directory search/filters/sort/pagination/empty state, industry views, interest form.
export default function register(test, { products, industries }) {
  const live = industries.filter((i) => i.status === 'live');

  test('home: every section is present and counts come from the registry', async (t) => {
    await t.visit('index.html');
    await t.expectText('h1', 'Explore Ideas.');
    await t.expectCount('.site-nav .site-links a[href="prototypes.html"]:not(.btn)', 1);
    await t.expectCount('.typo-index a', products.length);
    await t.expectText('.stats', String(products.length));
    await t.expectText('.stats', `${live.length}`);
    await t.expectCount('#industries .industry', industries.length);
    await t.expectCount('.works .work', products.filter((p) => p.featured).length);
    await t.expectCount('#index [data-results] .work', 12);
    await t.expectCount('.cta-item [data-interest]', 4);
    await t.expectCount('.site-footer', 1);
    t.assertNoErrors();
  });

  test('home: planned industries show "In development" with a suggest action', async (t) => {
    await t.visit('industries.html?i=veterinary');
    await t.expectText('h1', 'Veterinary');
    await t.expectText('[data-empty]', 'in development');
    await t.click('[data-empty] [data-interest]');
    await t.waitFor(() => t.$('dialog[open] select[name="interestType"]')?.value === 'IDEA', { message: 'IDEA type prefilled' });
    t.expect(t.$('dialog[open] select[name="industry"]').value === 'veterinary', 'industry prefilled');
    await t.click('dialog[open] [data-close]');
  });

  test('home: hero search goes to the directory with the query', async (t) => {
    await t.visit('index.html');
    await t.fill('#hero-q', 'claims');
    await t.submit('form.big-search');
    t.expect(t.win.location.pathname.endsWith('/prototypes.html') && t.win.location.search.includes('q=claims'), 'navigated with ?q=claims');
    await t.expectCount('[data-results] .work', (n) => n > 0);
  });

  test('directory: search by keyword and by description text', async (t) => {
    await t.visit('prototypes.html');
    await t.waitFor(() => t.text('[data-count]').startsWith(`${products.length} prototype`), { message: 'result count' });
    const kwProduct = products.find((p) => p.keywords.includes('prescription refill')) || products[0];
    await t.fill('#dir-q', 'prescription refill');
    await t.expectText('[data-results]', kwProduct.name);
    await t.waitFor(() => t.win.location.search.includes('q=prescription+refill'), { message: 'query synced to URL' });
    const sample = products.find((p) => p.id === 70);
    const phrase = sample.description.split(' ').slice(0, 4).join(' ');
    await t.fill('#dir-q', phrase);
    await t.expectText('[data-results]', sample.name);
  });

  test('directory: fuzzy match and empty state with suggestions', async (t) => {
    await t.visit('prototypes.html?q=invetory');
    await t.expectCount('[data-results] .work', (n) => n > 0);
    await t.visit('prototypes.html?q=zzqxv');
    await t.expectText('[data-empty]', 'No prototype matches');
    await t.click('[data-empty] [data-try]');
    await t.expectCount('[data-results] .work', (n) => n > 0);
  });

  test('directory: industry, AI and featured filters, then clear', async (t) => {
    await t.visit('prototypes.html');
    await t.check('input[name="ind"][value="maritime"]');
    const maritime = products.filter((p) => p.industry === 'maritime').length;
    await t.waitFor(() => t.text('[data-count]').startsWith(`${maritime} prototypes`), { message: `${maritime} results` });
    await t.check('input[name="ind"][value="aviation"]');
    const both = maritime + products.filter((p) => p.industry === 'aviation').length;
    await t.waitFor(() => t.text('[data-count]').startsWith(`${both} prototypes`), { message: `${both} results` });
    await t.waitFor(() => new URLSearchParams(t.win.location.search).get('ind')?.split(',').sort().join() === 'aviation,maritime', { message: 'industries synced to URL' });
    await t.click('[data-clear]');
    await t.check('input[name="ai"][value="ai-first"]');
    await t.waitFor(() => t.text('[data-count]').startsWith(`${products.filter((p) => p.aiClassification === 'ai-first').length} prototype`), { message: 'result count' });
    await t.check('input[name="ai"][value="ai-enhanced"]');
    await t.waitFor(() => t.text('[data-count]').startsWith(`${products.filter((p) => p.aiClassification !== 'traditional').length} prototype`), { message: 'result count' });
    await t.click('[data-clear]');
    await t.check('input[name="ai"][value="traditional"]');
    await t.waitFor(() => t.text('[data-count]').startsWith(`${products.filter((p) => p.aiClassification === 'traditional').length} prototype`), { message: 'result count' });
    await t.click('[data-clear]');
    await t.check('input[name="featured"]');
    await t.expectCount('[data-results] .work', products.filter((p) => p.featured).length);
    await t.click('[data-clear]');
    await t.waitFor(() => t.text('[data-count]').startsWith(`${products.length} prototype`), { message: 'result count' });
    t.expect(t.win.location.search === '', 'URL cleared');
  });

  test('directory: sort A-Z, by industry, by number', async (t) => {
    await t.visit('prototypes.html');
    await t.select('#dir-sort', 'az');
    const az = [...products].sort((a, b) => a.name.localeCompare(b.name));
    await t.expectText('[data-results] .work:first-child h3', az[0].name);
    await t.select('#dir-sort', 'industry');
    t.expect(t.win.location.search.includes('sort=industry'), 'sort synced');
    await t.select('#dir-sort', 'number');
    await t.expectText('[data-results] .work:first-child .no', 'No. 001');
  });

  test('directory: pagination, list view, URL state restored on load', async (t) => {
    await t.visit('prototypes.html');
    await t.expectCount('[data-results] .work', 24);
    await t.expectCount('[data-pager] [data-page][aria-label]', Math.ceil(products.length / 24));
    await t.click('[data-pager] [aria-label="Page 2"]');
    await t.expectText('[data-results] .work:first-child .no', 'No. 025');
    t.expect(t.win.location.search.includes('page=2'), 'page synced');
    await t.click('[data-view="list"]');
    t.expect(t.$('[data-results]').className === 'cards-list', 'list layout');
    await t.visit('prototypes.html?ind=mining&view=list');
    await t.expectCount('[data-results] .work', products.filter((p) => p.industry === 'mining').length);
    t.expect(t.$('input[name="ind"][value="mining"]').checked, 'filter restored from URL');
    t.expect(t.$('[data-view="list"]').getAttribute('aria-pressed') === 'true', 'view restored');
  });

  test('directory: keyboard reaches filters, results and pager', async (t) => {
    await t.visit('prototypes.html');
    const focusables = t.$$('[data-directory] input, [data-directory] select, [data-directory] button:not([hidden]), [data-directory] a[href]');
    t.expect(focusables.every((el) => el.tabIndex >= 0 || el.closest('.work-frame')), 'every control is tabbable');
  });

  test('industries: all 26 and a single industry view with related industries', async (t) => {
    await t.visit('industries.html');
    await t.expectCount('.industry-grid .industry', industries.length);
    for (const ind of live.slice(0, 23)) {
      await t.visit(`industries.html?i=${ind.slug}`);
      await t.expectText('h1', ind.name);
      await t.expectCount('[data-results] .work', products.filter((p) => p.industry === ind.slug).length);
      await t.expectCount('[aria-labelledby="rel-h"] .industry', 3);
    }
    await t.visit('industries.html?i=nope');
    await t.expectText('h1', 'No industry called');
  });

  test('interest: invalid submit shows inline errors and a summary', async (t) => {
    await t.visit('interest.html');
    await t.submit('[data-interest-form]');
    await t.expectVisible('[data-error-summary]');
    await t.expectText('[data-field="fullName"] .field-error', 'required');
    await t.expectText('[data-field="email"] .field-error', 'required');
    await t.fill('input[name="email"]', 'not-an-email');
    await t.submit('[data-interest-form]');
    await t.expectText('[data-field="email"] .field-error', 'valid email');
  });

  test('interest: prefilled from URL, valid submit gives mailto + copy, never claims it was sent', async (t) => {
    const p = products.find((x) => x.id === 83);
    await t.visit(`interest.html?product=${p.slug}&type=CUSTOMISED`);
    await t.waitFor(() => t.$('select[name="product"]')?.value === p.slug, { message: 'product prefilled' });
    t.expect(t.$('select[name="interestType"]').value === 'CUSTOMISED', 'type prefilled');
    t.expect(t.$('select[name="industry"]').value === p.industry, 'industry prefilled');
    await t.fill('input[name="fullName"]', 'Ada Lovelace');
    await t.fill('input[name="email"]', 'ada@example.com');
    await t.select('select[name="country"]', t.$('select[name="country"] option:nth-child(2)').value);
    await t.fill('textarea[name="message"]', 'We run four salons and want online booking.');
    await t.submit('[data-interest-form]');
    await t.expectText('[data-review]', 'Your message is ready');
    const mail = t.$('[data-send-email]').getAttribute('href');
    t.expect(mail.startsWith('mailto:') && mail.includes(encodeURIComponent(p.name)), 'mailto carries product');
    t.expect(mail.length <= 1800, 'mailto under 1800 chars');
    const text = t.$('[data-review]').textContent.toLowerCase();
    t.expect(!/submitted|received|has been sent|was sent/.test(text), 'no fake success wording');
    t.expect(!t.$('[data-send-whatsapp]') || t.$('[data-send-whatsapp]').href.startsWith('https://wa.me/'), 'WhatsApp link only when configured');
    Object.defineProperty(t.win.navigator, 'clipboard', { value: undefined, configurable: true });
    await t.click('[data-copy]');
    await t.expectVisible('[data-copy-fallback]');
    t.expect(t.$('#copy-fallback-text').value.includes('Ada Lovelace'), 'fallback has the message');
    await t.click('[data-edit]');
    t.expect(!t.$('[data-interest-form]').hidden, 'edit returns to the form');
  });

  test('interest: card action opens the dialog prefilled with that product', async (t) => {
    await t.visit('prototypes.html');
    await t.click('[data-results] .work:first-child [data-interest]');
    await t.waitFor(() => t.$('dialog[open] select[name="product"]')?.value === products[0].slug, { message: 'dialog prefilled' });
    await t.click('dialog[open] [data-close]');
  });

  test('portfolio: mobile menu opens and closes with Escape', async (t) => {
    await t.visit('about.html', { width: 375 });
    await t.click('[data-menu-toggle]');
    t.expect(t.$('[data-site-nav]').dataset.open === 'true', 'menu open');
    await t.press('[data-menu-toggle]', 'Escape');
    t.expect(t.$('[data-site-nav]').dataset.open === 'false', 'menu closed');
    await t.visit('about.html', { width: 1440 });
  });

  test('portfolio: static pages and 404 render', async (t) => {
    for (const page of ['about.html', 'contact.html', 'privacy.html', 'terms.html', '404.html']) {
      await t.visit(page);
      await t.expectCount('h1', 1);
      await t.expectCount('.site-footer', 1);
    }
  });

  test('dev: module gallery lists every module and opens a real view live', async (t) => {
    await t.visit('dev/modules.html');
    await t.expectCount('.gallery-mod', (n) => n >= 14);
    await t.click('#m-scheduler [data-live]');
    await t.waitFor(() => t.$('#m-scheduler [data-frame] iframe')?.contentDocument?.body?.dataset.ready === 'true', { timeout: 8000 });
    const inner = t.$('#m-scheduler [data-frame] iframe').contentDocument;
    t.expect(inner.querySelector('.cal'), 'scheduler rendered inside the gallery');
  }, { group: 'portfolio' });
}
