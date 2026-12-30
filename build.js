// =============================================
// BUILD: turns src/ + site.config.js into the static pages Vercel serves.
// Run `node build.js` after editing anything in src/ or site.config.js,
// then commit the regenerated .html files. No dependencies.
//
// Template syntax (deliberately tiny):
//   {{key.path}}      escaped value from the context (unknown keys fail the build)
//   {{{key.path}}}    raw HTML value
//   {{> name}}        include src/partials/name.html
//   {{#if key}}...{{else}}...{{/if}}   blocks may nest
// =============================================

const fs = require('fs');
const path = require('path');
const config = require('./site.config.js');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');

const PAGES = [
  {
    // Carries the search terms /residential used to hold, now that the home
    // page is the only page a homeowner lands on.
    // "Landscaping" leads the title deliberately: it is the term people search,
    // the strata page already ranked on it, and the home page did not carry it
    // at all. Taking the word rather than renaming the business, which would
    // mean a fresh BC registration, a redrawn logo lockup and restarting the
    // truck decal quote.
    src: 'home.html', out: 'index.html', route: '/',
    title: 'Kelowna Landscaping, Lawn Care & Snow | Black Mountain Maintenance',
    description: 'Owner-operated landscaping, lawn care, clean-ups and snow & ice in Black Mountain, Rutland and Kelowna. Homes, businesses and stratas.',
  },
  // Five plain pages since 2026-12-29: Home, Services, Our Work, About,
  // Contact. Rob does not want pages aimed at one audience (the old strata
  // page confused him and would confuse others), so stratas and businesses are
  // covered in the normal pages. Old addresses redirect from vercel.json.
  {
    src: 'services.html', out: 'services.html', route: '/services', nav: 'Services',
    title: 'Landscaping & Strata Grounds Maintenance Kelowna | Black Mountain Maintenance',
    description: 'Lawn and garden care, clean-ups, snow & ice, upgrades and seasonal contracts for Kelowna homes, businesses, stratas and property managers. Starting prices included.',
  },
  {
    // Not /work: that folder holds the photos.
    src: 'our-work.html', out: 'our-work.html', route: '/our-work', nav: 'Our Work',
    title: 'Our Work: Kelowna Landscaping Photos & Reviews | Black Mountain Maintenance',
    description: 'Before and after photos, bigger projects, a commercial strata clean-up, and Google reviews from Kelowna clients.',
  },
  {
    src: 'about.html', out: 'about.html', route: '/about', nav: 'About',
    title: 'About Rob Thompson | Black Mountain Maintenance, Kelowna',
    description: 'Ten years building a landscape and snow company that grew to forty-five staff, now looking after homes, businesses and stratas in Kelowna.',
  },
  {
    src: 'contact.html', out: 'contact.html', route: '/contact', nav: 'Contact',
    title: 'Request a Landscaping Quote | Black Mountain Maintenance',
    description: 'Request a free grounds maintenance quote for your Kelowna strata, commercial property or home. I reply within one business day.',
  },
  {
    // Landing page for review requests (QR code, text message). Not in the nav
    // or sitemap, and kept out of search results.
    src: 'review.html', out: 'review.html', route: '/review', hidden: true, robots: 'noindex, follow',
    title: 'Leave a Review | Black Mountain Maintenance',
    description: 'Thanks for choosing Black Mountain Maintenance. Leave a quick review on Google or Facebook.',
  },
];

const NAV = PAGES.filter(p => p.nav);

// ---------- template engine ----------

const escapeHtml = s => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

function lookup(ctx, key, file) {
  const value = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), ctx);
  if (value === undefined) throw new Error(`Unknown template key "${key}" in ${file}`);
  return value;
}

const truthy = v => Array.isArray(v) ? v.length > 0 : Boolean(v);

function render(tpl, ctx, file) {
  for (let i = 0; i < 10 && /\{\{>\s*[\w-]+\s*\}\}/.test(tpl); i++) {
    tpl = tpl.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) =>
      fs.readFileSync(path.join(SRC, 'partials', name + '.html'), 'utf8'));
  }
  // Resolve innermost blocks first so ifs can nest.
  const innermostIf = /\{\{#if ([\w.]+)\}\}((?:(?!\{\{#if )[\s\S])*?)\{\{\/if\}\}/g;
  for (let prev = null; prev !== tpl;) {
    prev = tpl;
    tpl = tpl.replace(innermostIf, (_, key, inner) => {
      const [yes, no = ''] = inner.split('{{else}}');
      return truthy(lookup(ctx, key, file)) ? yes : no;
    });
  }
  tpl = tpl.replace(/\{\{\{\s*([\w.]+)\s*\}\}\}/g, (_, key) => String(lookup(ctx, key, file)));
  tpl = tpl.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, key) => escapeHtml(lookup(ctx, key, file)));
  const leftover = tpl.match(/\{\{[^}]*\}\}/);
  if (leftover) throw new Error(`Unrendered template tag ${leftover[0]} in ${file}`);
  return tpl;
}

// ---------- computed blocks ----------

const listText = items => items.length < 2 ? items.join('')
  : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];

// Only five-star reviews go on the site. Every one of them is rendered into
// the HTML so the text is indexable, then CSS shows the first three and a few
// lines of inline script shuffle the order on load. Nothing is fetched at run
// time: no API, no key, no extra request, and it still works with JS off.
const reviews = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'reviews.json'), 'utf8'))
  .filter(r => (r.rating ?? 5) === 5);
const reviewsHtml = reviews.map(r => `
        <div class="testimonial-card reveal">
          <div class="testimonial-stars" aria-label="5 stars">★★★★★</div>
          <blockquote class="testimonial-quote">"${escapeHtml(r.quote)}"</blockquote>
          <div class="testimonial-author">
            <span class="testimonial-name">${escapeHtml(r.name)}</span>
            <span class="testimonial-location">${escapeHtml(r.location)}${r.source ? ' &middot; ' + escapeHtml(r.source) : ''}</span>
          </div>
        </div>`).join('\n');

const c = config.credentials;
const credentialLines = [
  c.bcRegistered && 'Registered BC business',
  c.insured && (c.insuranceDetails ? `Insured: ${c.insuranceDetails}` : 'Fully insured'),
  c.workSafeBC && 'Registered with WorkSafeBC',
  c.businessLicence && 'City of Kelowna business licence',
].filter(Boolean);
const credentialsItems = credentialLines
  .map(t => `<li><span class="check">✓</span> ${escapeHtml(t)}</li>`).join('\n          ');

// The service areas read as a run of names, not a grid of tiles. Six big
// boxes carried six words and nothing else.
const serviceAreasItems = config.serviceAreas
  .map(a => `<span class="area-chip">${escapeHtml(a)}</span>`).join('\n        ');

function navHtml(page, mobile) {
  const pages = NAV.map(p => {
    const isCta = p.route === '/contact';
    const cls = isCta ? (mobile ? 'mobile-nav-cta' : 'nav-cta') : 'nav-section' + (p.route === page.route ? ' active' : '');
    const current = p.route === page.route ? ' aria-current="page"' : '';
    return `<a href="${p.route}"${cls ? ` class="${cls}"` : ''}${current}>${escapeHtml(p.nav)}</a>`;
  });
  return pages.join('\n      ');
}

const schema = {
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  name: config.businessName,
  url: config.siteUrl + '/',
  image: config.siteUrl + '/og-image.jpg',
  logo: config.siteUrl + '/logo-mountain.png',
  telephone: '+1-' + config.phone,
  email: config.email,
  founder: config.ownerName,
  description: 'Owner-operated landscaping, lawn care, garden maintenance, seasonal clean-ups and snow and ice management for homes, businesses and stratas in Kelowna, BC.',
  // Named services so search engines can match the specific thing someone
  // typed, rather than guessing from the page copy.
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Services',
    itemListElement: [
      'Lawn and garden maintenance',
      'Seasonal clean-ups',
      'Exterior cleaning and pressure washing',
      'Snow and ice management',
      'Landscape upgrades, decorative rock and small builds',
    ].map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s } })),
  },
  address: { '@type': 'PostalAddress', addressLocality: 'Kelowna', addressRegion: 'BC', addressCountry: 'CA' },
  areaServed: config.serviceAreas.map(a => ({ '@type': 'Place', name: `${a}, Kelowna, BC` })),
  sameAs: [config.facebookUrl].filter(Boolean),
};

// ---------- build ----------

const layout = fs.readFileSync(path.join(SRC, 'layout.html'), 'utf8');
const base = {
  ...config,
  phoneHref: 'tel:' + config.phone.replace(/\D/g, ''),
  // sms: links need the ?& for iOS and the ? for Android; ?& satisfies both.
  smsHref:
    'sms:+1' + config.phone.replace(/\D/g, '') +
    '?&body=' + encodeURIComponent('Hi Rob, here is a photo of my place. Could you give me a price?'),
  startingPricesHtml: (config.startingPrices || []).map(p => `
        <div class="price-card reveal">
          <h3>${p.service}</h3>
          <p class="price-figure"><span class="price-from">from</span> ${p.price} <span class="price-unit">${p.unit}</span></p>
          <p class="price-note">${p.note}</p>
        </div>`).join('\n'),
  hasStartingPrices: (config.startingPrices || []).length > 0,
  year: new Date().getFullYear(),
  serviceAreasText: listText(config.serviceAreas),
  serviceAreasItems,
  reviewsHtml,
  hasReviews: reviews.length > 0,
  credentialsItems,
  showPaperwork: c.insured || c.workSafeBC,
  schemaJson: JSON.stringify(schema, null, 2).replace(/</g, '\\u003c'),
};

for (const page of PAGES) {
  const ctx = {
    ...base,
    page: { robots: 'index, follow', ...page, canonical: config.siteUrl + (page.route === '/' ? '/' : page.route) },
    navLinks: navHtml(page, false),
    mobileNavLinks: navHtml(page, true),
  };
  const body = render(fs.readFileSync(path.join(SRC, 'pages', page.src), 'utf8'), ctx, page.src);
  const html = render(layout, { ...ctx, body }, 'layout.html')
    .replace('<!DOCTYPE html>', `<!DOCTYPE html>\n<!-- Generated by build.js from src/pages/${page.src}. Edit the source, not this file. -->`);
  fs.writeFileSync(path.join(ROOT, page.out), html);
  console.log('built', page.out);
}

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  PAGES.filter(p => !p.hidden).map(p => `  <url><loc>${config.siteUrl}${p.route === '/' ? '/' : p.route}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
  '\n</urlset>\n');
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`);
console.log('built sitemap.xml, robots.txt');
