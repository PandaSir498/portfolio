const SERVICES_DATA = [
  {
    num: '01',
    title: 'Logo Design', category: 'Logo',
    desc: 'Logo design for businesses that need a clear and recognizable brand mark.',
  },
  {
    num: '02',
    title: 'Brand Identity', category: 'Branding',
    desc: 'A consistent set of brand elements, including colors, typography, logos, and supporting graphics.',
  },
  {
    num: '03',
    title: 'Social Media Design', category: 'Social Media',
    desc: 'Graphics for social media posts, stories, announcements, and promotions.',
  },
  
  {
    num: '04',
    title: 'Poster Design', category: 'Poster Design',
    desc: 'Posters for events, products, and campaigns, designed for print or digital sharing.',
  },
  
];

const logoProject = (id, name, title, alt, { width = 720, variant } = {}) => ({
  id, title, alt, variant,
  slug: `${name}-logo`,
  category: 'Logo',
  year: '2026',
  image: `assets/images/logos/wide/${name}.png`,
  width, height: width * 9 / 16,
});

const PROJECT_DATA = [
  {
    id: 7,
    slug: 'everlast',
    title: 'Everlast',
    category: 'Branding',
    summary: 'A monochrome identity with a futuristic edge. Built for what lasts.',
    overview: 'Everlast pairs a sculptural symbol and wordmark with a monochrome palette of black, charcoal, off white, and silver gray. Metallic surfaces and flowing forms establish the futuristic direction, while Orbitron headings and Inter body text carry the identity across its applications.',
    results: 'The final brand board brings the logo variations, typography, and color palette together with an app icon, business cards, signage, a bottle, apparel, and a digital screen mockup. These presentations show how the same visual system carries across print, products, and digital use.',
    year: '2026',
    client: 'Everlast',
    role: 'Logo + Brand Identity',
    image: 'assets/images/projects/Everlast Futuristic Brand Identity Board.png',
    width: 1024, height: 1536,
    colors: ['#000000', '#1A1A1A', '#F5F5F5', '#A7A7A7'],
    colorNames: ['Pure Black', 'Charcoal', 'Off White', 'Silver Gray'],
    process: [
      { title: 'Visual Direction', desc: 'Monochrome tones keep the presentation consistent, while metallic surfaces and flowing forms express the futuristic direction.' },
      { title: 'Identity', desc: 'A sculptural symbol and wordmark define the identity. Orbitron headings provide its futuristic voice, supported by Inter body text.' },
      { title: 'Applications', desc: 'The app icon, print materials, signage, apparel, and digital mockups demonstrate the identity at different scales and across different surfaces.' },
    ],
  },
  {
    id: 8,
    slug: 'flash',
    title: 'Flash',
    category: 'Branding',
    summary: 'Electric green. Bold motion. A visual identity built around speed and possibility.',
    overview: 'Flash uses an angular lightning symbol and bold wordmark to express speed and energy. Electric green against deep black gives the identity its contrast, while Raleway typography, light trails, and supporting patterns connect the logo to the wider visual system.',
    results: 'The final brand board documents logo variations and clear space, Raleway typography, the color palette, and supporting patterns. App icons, business cards, stationery, packaging, digital screens, and billboards show the identity extending across print and digital applications.',
    year: '2026',
    client: 'Flash',
    role: 'Logo + Brand Identity',
    image: 'assets/images/projects/flash full branding.png',
    width: 1672, height: 941,
    colors: ['#39FF14', '#0D0D0D', '#1A1A1A', '#FFFFFF'],
    colorNames: ['Electric Green', 'Deep Black', 'Neutral Gray', 'White'],
    process: [
      { title: 'Visual Direction', desc: 'Electric green and deep black establish strong contrast. Light trails reinforce the themes of speed, energy, and movement.' },
      { title: 'Identity', desc: 'The angular lightning symbol, bold wordmark, and Raleway typography form the core system, supported by logo variations, clear space, and patterns.' },
      { title: 'Applications', desc: 'Print materials, packaging, app icons, digital screens, and billboards carry the same visual elements across small and large formats.' },
    ],
  },
  {
    id: 5,
    title: 'ELGATO Branding',
    category: 'Branding',
    summary: 'Warm peach, deep ink, and a geometric mark. A cohesive identity across packaging and print.',
    overview: 'A visual identity for ELGATO featuring a geometric symbol, bold wordmark, and a peach, ink, navy, and cream color palette.',
    results: 'The brand board presents logo variations, typography, a color palette, business cards, packaging, and a shopping bag mockup.',
    year: '2026',
    client: 'ELGATO',
    role: 'Brand Identity',
    image: 'assets/images/projects/elgato-brand-identity.png', darkImage: 'assets/images/projects/elgato-brand-identity-dark.png',
    width: 1448, height: 1086,
    colors: ['#FFE0C1', '#132A28', '#304359', '#F7F3EA'],
    colorNames: ['Peach', 'Deep Ink', 'Navy', 'Warm Cream'],
    process: [
      { title: 'Visual Direction', desc: 'Pairing warm peach and cream with dark ink and navy tones.' },
      { title: 'Identity', desc: 'Combining a geometric symbol, bold wordmark, and supporting typography.' },
      { title: 'Applications', desc: 'Showing the identity on business cards, packaging, and a shopping bag.' },
    ],
  },
  {
    id: 1,
    title: 'Bold Lobo',
    category: 'Branding',
    summary: 'Signal yellow and bold black. A distinctive wolf symbol brought to life across brand materials.',
    overview: 'A brand identity for Bold Lobo using a black, yellow, and white color palette across the logo and brand materials.',
    results: 'The brand board includes the logo, color palette, typography, business card, and tote bag mockups.',
    year: '2026',
    client: 'Bold Lobo',
    role: 'Brand Identity',
    image: 'assets/images/projects/bold-lobo-brandboard.png', darkImage: 'assets/images/projects/bold-lobo-brandboard-dark.png',
    width: 1700, height: 3260,
    colors: ['#0D0D0D', '#FCD903', '#F5F5F5', '#A3C9CC'],
    colorNames: ['Midnight Black', 'Signal Yellow', 'Cloud White', 'Powder Blue'],
    process: [
      { title: 'Visual Direction', desc: 'Pairing black and white with a yellow accent across the identity.' },
      { title: 'Logo', desc: 'Creating the wordmark and wolf inspired symbol.' },
      { title: 'Brand Materials', desc: 'Showing the identity on business cards and a tote bag.' },
    ],
  },
  {
    id: 2,
    title: 'Curve',
    category: 'Branding',
    summary: 'A curved symbol in red and cream. A visual identity extending from stationery to packaging.',
    overview: 'A red and cream visual identity for Curve, built around a curved symbol and wordmark. The brand board shows the logo across stationery, packaging, and product mockups.',
    results: 'The identity includes a logo, color palette, stationery, packaging, and product mockups.',
    year: '2026',
    client: 'Curve',
    role: 'Logo + Visual Identity',
    image: 'assets/images/projects/curve-brandboard.png', darkImage: 'assets/images/projects/curve-brandboard-dark.png',
    width: 1700, height: 3411,
    colors: ['#C61414', '#360A0A', '#EAE6DD'],
    colorNames: ['Curve Red', 'Deep Maroon', 'Warm Cream'],
    process: [
      { title: 'Visual Direction', desc: 'Combining red, maroon, and cream with a recurring curved form.' },
      { title: 'Logo', desc: 'Creating a curved symbol and wordmark for Curve.' },
      { title: 'Brand Materials', desc: 'Applying the identity to stationery, packaging, and product mockups.' },
    ],
  },
  {
    id: 4,
    title: 'NEXORA Branding',
    category: 'Branding',
    summary: 'A gold N monogram, deep navy backgrounds, and off-white lettering across print and digital materials.',
    overview: 'A dark blue and gold visual identity for NEXORA, shown across a logo, website, social media graphics, stationery, and product mockups.',
    results: 'The brand board includes the logo, website layout, social media posts, stationery, and app mockups.',
    year: '2026',
    client: 'NEXORA',
    role: 'Brand Identity',
    image: 'assets/images/projects/nexora-branding.png',
    width: 2048, height: 1237,
    colors: ['#0B1325', '#D4AF37', '#F5F5F7'],
    colorNames: ['Deep Navy', 'Gold', 'Off White'],
    process: [
      { title: 'Visual Direction', desc: 'Pairing deep navy with gold accents and off-white text.' },
      { title: 'Identity', desc: 'Creating the logo, color palette, typography, and supporting graphics.' },
      { title: 'Applications', desc: 'Showing the identity across digital and print materials.' },
    ],
  },
  {
    id: 6,
    slug: 'ray-inc',
    title: 'Ray Inc.',
    category: 'Branding',
    summary: 'Vivid yellow meets deep blue. A sweeping symbol and a clear visual system across everyday applications.',
    overview: 'Ray Inc. combines a sweeping symbol and wordmark with vivid yellow, deep blue, and light gray. The contrast between the colors gives the identity a clear visual signature, while Inter typography provides consistency across its print, apparel, and digital presentations.',
    results: 'The final brand board presents the logo variations, Inter typography, and color palette alongside apparel, stationery, business cards, digital mockups, and a luggage tag. Together, these applications show the symbol and color system working across different formats.',
    year: '2026',
    client: 'Ray Inc.',
    role: 'Logo + Brand Identity',
    image: 'assets/images/projects/Ray Inc. Brand Identity Board.png',
    width: 1024, height: 1536,
    colors: ['#F2FF21', '#0F3A4A', '#E8ECFF'],
    colorNames: ['Ray Yellow', 'Ray Blue', 'Light Gray'],
    process: [
      { title: 'Visual Direction', desc: 'Vivid yellow contrasts with deep blue, while light gray provides a lighter supporting tone across the identity.' },
      { title: 'Logo', desc: 'The sweeping symbol and Ray Inc. wordmark establish the core identity. Inter typography connects the logo presentation with supporting information.' },
      { title: 'Applications', desc: 'Apparel, stationery, business cards, digital mockups, and a luggage tag demonstrate consistent use of the symbol, typography, and palette.' },
    ],
  },
  {
    id: 10,
    slug: 'pod',
    title: 'POD',
    category: 'Branding',
    summary: 'Bold lettering in purple and cream. A streetwear identity across apparel, packaging, and print.',
    overview: 'POD is a streetwear identity centered on a rounded wordmark and the tagline An Inspiration. Purple, taupe, cream, and black create a consistent visual connection between the logo, apparel, packaging, and printed materials, with light and dark logo variations shown throughout the presentation.',
    results: 'The final collage presents the logo variations and color palette alongside a hoodie, cap, business cards, presentation box, shopping bags, hang tags, and a clothing label. The applications bring the wordmark and tagline together across clothing, retail packaging, and smaller printed details.',
    year: '2026',
    client: 'POD',
    role: 'Logo + Brand Identity',
    image: 'assets/images/projects/POD luxury streetwear brand collage.png',
    width: 1086, height: 1448,
    colors: ['#65277D', '#947D73', '#E5D6BF', '#111111'],
    colorNames: ['Purple', 'Taupe', 'Cream', 'Black'],
    process: [
      { title: 'Visual Direction', desc: 'Rich purple, taupe, cream, and black connect the streetwear presentation across fabric, packaging, and printed materials.' },
      { title: 'Logo', desc: 'The rounded POD wordmark is paired with the tagline An Inspiration. Light and dark variations show the same identity against different backgrounds.' },
      { title: 'Applications', desc: 'The hoodie, cap, packaging, business cards, shopping bags, and clothing tags demonstrate how the wordmark and palette repeat across the brand materials.' },
    ],
  },
  {
    id: 9,
    title: 'Monochrome Logofolio 2026',
    category: 'Logo',
    collection: true,
    summary: 'Four distinctive identities. A selection of symbols and wordmarks in black and white.',
    overview: 'A collection of selected logo identities for ORIVEX, Pod, YAX, and Pine, presented in monochrome. Geometric symbols, flowing forms, and expressive typography give each mark its own character.',
    results: 'The logofolio brings together four final logo identities in a unified black and white presentation.',
    year: '2026',
    client: 'ORIVEX, Pod, YAX & Pine',
    role: 'Logo Design',
    image: 'assets/images/projects/Monochrome Logofolio 2026.png',
    width: 1086, height: 1448,
    colors: ['#000000', '#FFFFFF'],
    colorNames: ['Black', 'White'],
    process: [
      { title: 'Visual Direction', desc: 'A monochrome presentation focused on the form and typography of each identity.' },
      { title: 'Logo Collection', desc: 'ORIVEX pairs a radial symbol with a wide wordmark; Pod uses bold lettering; YAX combines a flowing symbol with rounded type; Pine pairs curved forms with a clear wordmark.' },
      { title: 'Presentation', desc: 'Four logos arranged in a consistent grid with white marks on a black background.' },
    ],
  },
  {
    id: 11,
    slug: 'a-new-chapter-in-japan',
    title: 'A New Chapter in Japan',
    category: 'Poster Design',
    overview: 'A study abroad poster for Folio pairs a student in a red jacket with a black-and-white view of Tokyo and Mount Fuji.',
    concept: 'The red sun behind the student echoes the Japanese flag. Its curve follows the outline of her head and shoulders.',
    results: 'The poster pairs a study abroad invitation with three services and a direct prompt to message Folio.',
    year: '2026',
    client: 'Folio Education Consultancy',
    role: 'Poster Design',
    image: 'assets/images/projects/A New Chapter in Japan.png',
    alt: 'Study in Japan poster with a student in red, Tokyo Tower and Mount Fuji.',
    width: 1122, height: 1402,
    colors: ['#F8E8D3', '#D52813', '#090806'],
    colorNames: ['Cream', 'Vermilion', 'Ink'],
    process: [
      { title: 'Composition', desc: 'The student overlaps the skyline and the lower edge of the headline, linking the two halves of the poster.' },
      { title: 'Typography', desc: 'The word Japan fills the width of the page, with Study in set just above it.' },
      { title: 'Call to action', desc: 'A red box beside the service list repeats the color of the jacket and highlights the message prompt.' },
    ],
  },
  {
    id: 12,
    slug: 'bmw-m4-motorsport',
    title: 'BMW M4 Motorsport',
    category: 'Poster Design',
    overview: 'A yellow BMW M4, bold type and grainy cream paper give this track day poster the look of a vintage race print.',
    concept: 'Three racing stripes sweep from the bottom left to the top right, tracing a path through the poster behind the car.',
    results: 'The finished poster frames the car between oversized model lettering and a small track diagram.',
    year: '2026',
    client: 'BMW',
    role: 'Poster Design',
    image: 'assets/images/projects/Retro yellow BMW M4 motorsport poster.png',
    alt: 'Rear view of a yellow BMW M4 over diagonal blue and red racing stripes.',
    width: 1024, height: 1536,
    colors: ['#FBE8C5', '#F5DA09', '#1B3453', '#EB321E'],
    colorNames: ['Cream', 'Racing Yellow', 'Navy', 'Red'],
    process: [
      { title: 'Perspective', desc: 'A low rear three-quarter view puts the spoiler, tires and exhausts in the foreground.' },
      { title: 'Typography', desc: 'Heavy black lettering anchors the top left. A checkered motif introduces the smaller Motorsport line.' },
      { title: 'Details', desc: 'The number on the door matches the grid number beside the track outline.' },
    ],
  },
  {
    id: 13,
    slug: 'babu-bhaiya-and-the-final-file',
    title: 'Babu Bhaiya and the Final File',
    category: 'Poster Design',
    overview: 'Babu Bhaiya reacts to a file named Final_v27.psd in a poster about the many versions of a supposedly final design.',
    concept: 'The question reads like a line of dialogue. The file icon gives viewers a clue to what sparked the reaction.',
    results: 'The poster puts the punchline in the filename, with the oversized word FINAL setting up the joke.',
    year: '2026',
    client: 'RareForm Creative',
    role: 'Poster Design',
    image: 'assets/images/projects/Babu Bhaiya and the Final File.png',
    alt: 'Babu Bhaiya gesturing at a Final_v27.psd file icon beneath a yellow FINAL headline.',
    width: 1122, height: 1402,
    colors: ['#660400', '#FFC300', '#FFFFFF', '#111111'],
    colorNames: ['Deep Red', 'Golden Yellow', 'White', 'Black'],
    process: [
      { title: 'Expression', desc: 'The raised hand leads the eye toward the file icon, while question marks emphasize the puzzled look.' },
      { title: 'Lettering', desc: 'White handwritten lines surround the block letters of FINAL, giving the question a conversational rhythm.' },
      { title: 'Contrast', desc: 'A yellow outline separates the black-and-white portrait from the dark red background.' },
    ],
  },
  logoProject(14, 'everlast', 'Everlast', 'White mirrored symbol above the Everlast wordmark on black'),
  logoProject(15, 'elgato', 'ELGATO', 'Geometric navy symbol and dark ELGATO lettering on peach'),
  logoProject(16, 'bold-lobo', 'Bold Lobo', 'Yellow wolf symbol above the white Bold Lobo wordmark', { width: 832 }),
  logoProject(17, 'curve', 'Curve', 'Red flowing ribbons and slanted Curve lettering on cream'),
  logoProject(18, 'nexora', 'NEXORA', 'Gold N monogram above the NEXORA wordmark', { width: 832 }),
  logoProject(19, 'ray-inc', 'Ray Inc.', 'White crescent sweeping beneath Ray Inc. on deep blue'),
  logoProject(20, 'flash', 'Flash', 'Green lightning bolt beside the white Flash wordmark'),
  logoProject(21, 'pod', 'POD', 'Rounded white Pod lettering with the tagline An Inspiration on purple', {
    variant: { image: 'assets/images/logos/wide/pod-mono.png', alt: 'Monochrome Pod wordmark on black' },
  }),
  logoProject(22, 'orivex', 'ORIVEX', 'Four white triangles radiating above the ORIVEX wordmark', { width: 960 }),
  logoProject(23, 'yax', 'YAX', 'Two interlocking curves beside the YAX wordmark'),
  logoProject(24, 'pine', 'Pine', 'Two curved white shapes beside the Pine wordmark'),
];

/**
 * Future testimonials: { name: string, quote: string, role?: string,
 * company?: string, projectId?: number, verified: boolean,
 * approvedForPublication: boolean }. Add only genuine, approved client reviews.
 * No section or renderer is mounted; this stays entirely invisible.
 */
const TESTIMONIALS_DATA = [];

const CAMPAIGN_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const CAMPAIGN_STORAGE_KEY = 'portfolio-campaign';
let campaignAttribution = {};

const sanitizeCampaign = value => Object.fromEntries(CAMPAIGN_KEYS.flatMap(key => {
  if (typeof value?.[key] !== 'string') return [];
  const text = value[key].replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 150);
  return text ? [[key, text]] : [];
}));

const setupCampaignAttribution = () => {
  try { campaignAttribution = sanitizeCampaign(JSON.parse(sessionStorage.getItem(CAMPAIGN_STORAGE_KEY))); } catch {}
  const incoming = sanitizeCampaign(Object.fromEntries(new URLSearchParams(location.search)));
  if (Object.keys(incoming).length) {
    // The latest tagged visit replaces the campaign; untagged visits retain it.
    campaignAttribution = incoming;
    try { sessionStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(incoming)); } catch {}
  }
  // Optional integration point: no analytics library, network request, or identity data.
  window.portfolioCampaign = Object.freeze({ getAttribution: () => ({ ...campaignAttribution }) });
  if (Object.keys(campaignAttribution).length) {
    window.dispatchEvent(new CustomEvent('portfolio:attribution', { detail: { ...campaignAttribution } }));
  }
};

const projectFromUrl = () => {
  const slug = new URLSearchParams(location.search).get('project');
  return PROJECT_DATA.find(project => project.slug === slug || String(project.id) === slug);
};

function q(selector, target = document) {
  return target.querySelector(selector);
}
const qa = (selector, target = document) => Array.from(target.querySelectorAll(selector));

const elements = {
  navbar: q('#navbar'),
  themeToggle: q('#themeToggle'),
  burgerBtn: q('#burgerBtn'),
  navDrawer: q('#navDrawer'),
  progressBar: q('#progress-bar'),
  servicesGrid: q('#servicesGrid'),
  filterBar: q('#filterBar'),
  portfolioGrid: q('#portfolioGrid'),
  projectModal: q('#projectModal'),
  modalInner: q('#modalInner'),
  modalClose: q('#modalClose'),
  contactForm: q('#contactForm'),
  formStatus: q('#formStatus'),
};

const categories = ['All', ...new Set(PROJECT_DATA.map(project => project.category))];
const categorySlug = category => category.toLowerCase().replace(/\s+/g, '-');
const workLink = category => category === 'All' ? 'work.html' : `work.html?category=${categorySlug(category)}`;
const requestedCategory = new URLSearchParams(location.search).get('category');
const activeCategory = categories.find(category => categorySlug(category) === requestedCategory) || 'All';

const state = {
  modalTrigger: null,
  backgroundElements: [],
  previousOverflow: '',
  revealObserver: null,
  projectId: null,
  historyClosing: false,
  drawerOverflow: '',
};

const getProjectImage = project => document.documentElement.dataset.theme === 'dark'
  ? (project.darkImage || project.image) : project.image;

const applyTheme = (theme, persist = true) => {
  const activeTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = activeTheme;
  qa('img[data-light-src]').forEach(image => {
    image.src = activeTheme === 'dark' ? image.dataset.darkSrc : image.dataset.lightSrc;
    const link = image.closest('.modal-hero-image-link');
    if (link) link.href = image.src;
  });

  if (elements.themeToggle) {
    const isDark = activeTheme === 'dark';
    elements.themeToggle.setAttribute('aria-pressed', String(isDark));
    elements.themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    const icon = q('.theme-toggle-icon', elements.themeToggle);
    const label = q('.theme-toggle-label', elements.themeToggle);
    if (icon) icon.textContent = isDark ? '☀' : '☾';
    if (label) label.textContent = isDark ? 'Light' : 'Dark';
  }

  const themeColor = q('meta[name="theme-color"]');
  if (themeColor) themeColor.content = activeTheme === 'dark' ? '#101010' : '#F5F5F2';

  if (persist) {
    try {
      localStorage.setItem('portfolio-theme', activeTheme);
    } catch {
      // The selected theme still applies for this visit when storage is unavailable.
    }
  }
};

const setupThemeToggle = () => {
  if (!elements.themeToggle) return;
  applyTheme(document.documentElement.dataset.theme, false);
  // Back/Forward can restore an older page without rerunning its startup script.
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try {
      const saved = localStorage.getItem('portfolio-theme');
      if (saved && saved !== document.documentElement.dataset.theme) applyTheme(saved, false);
    } catch {
      // Keep the current theme if storage is disabled.
    }
  });
  elements.themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });
};

const renderServices = () => {
  if (!elements.servicesGrid) return;
  elements.servicesGrid.innerHTML = SERVICES_DATA.map(service => {
    // Create a slug from the title for the id attribute
    const slug = 'service-' + service.title.toLowerCase().replace(/\s+/g, '-');
    const hasWork = categories.includes(service.category);
    const href = hasWork ? workLink(service.category) : 'contact.html';
    return `
    <article class="service-card" id="${slug}">
      <span class="service-number">${service.num}</span>
      <h3 class="service-title"><a href="${href}">${service.title}</a></h3>
      <p class="service-desc">${service.desc}</p><a href="${href}" class="service-arrow" aria-label="${hasWork ? 'View' : 'Discuss'} ${service.title}${hasWork ? ' work' : ''}">&#8599;</a>
    </article>
  `;
  }).join('');
};

const renderFilters = () => {
  if (!elements.filterBar) return;
  if (activeCategory !== 'All') document.title = `${activeCategory} | ${document.title}`;
  elements.filterBar.innerHTML = categories.map(category => `
    <a href="${workLink(category)}" class="filter-btn ${activeCategory === category ? 'active' : ''}" ${activeCategory === category ? 'aria-current="page"' : ''} data-category="${category}">
      ${category}
    </a>
  `).join('');
};

const studioTitles = {
  All: 'Selected work',
  Branding: 'Brand identities',
  Logo: 'Logos in motion',
  'Poster Design': 'Poster design',
};

const renderStudioHeading = (category, entries, collection) => {
  const type = categorySlug(category);
  const tag = category === activeCategory ? 'h1' : 'h2';
  const contact = '<a class="collection-link" href="contact.html">Contact me &#8599;</a>';
  const actions = category === 'Logo' ? `
    <button type="button" class="play-logos studio-action"><span aria-hidden="true">&#9654;</span> Play all ${entries.length}</button>
    ${collection ? `<button type="button" class="collection-link" data-id="${collection.id}">${collection.title} <span aria-hidden="true">&#8599;</span></button>` : ''}`
    : category === 'All' ? '<a class="studio-action" href="contact.html">Contact me &#8599;</a>'
    : `<button class="studio-action browse-projects" type="button" data-first="${entries[0].id}">Browse ${entries.length} ${category === 'Branding' ? 'projects' : 'posters'} <span aria-hidden="true">&#8594;</span></button>${contact}`;
  return `
    <div class="studio-intro" data-series="${type}">
      <div class="studio-intro-copy">
        <p class="studio-kicker">Portfolio &nbsp;/&nbsp; 2026</p>
        <${tag} class="studio-title" id="${type === 'poster-design' ? 'poster' : type}Heading">${studioTitles[category]}<span>.</span></${tag}>
        <div class="studio-actions">${actions}</div>
      </div>
      <div class="studio-sculpture${category === 'Logo' ? ' logo-sculpture' : ''}" aria-hidden="true"></div>
    </div>
  `;
};

const renderGallerySection = (type, category, items) => {
  const collection = items.find(item => item.collection);
  const entries = items.filter(item => !item.collection);
  if (!entries.length) return '';
  const firstSection = type === 'brand' && activeCategory === 'All';
  return `
  <section class="gallery-section ${type}-section" aria-label="${category}">
    ${firstSection ? '' : renderStudioHeading(category, entries, collection)}
    <div class="${type}-grid">
      ${entries.map((project, index) => `
        <article class="portfolio-card reveal project-${project.id}" style="--art-ratio:${project.width / project.height}" data-id="${project.id}" tabindex="0" role="button" aria-label="View ${category} for ${project.title}">
          <div class="studio-mount ${type}-mount">
            <div class="portfolio-card-bg">
              <img class="portfolio-card-img" src="${getProjectImage(project)}" ${project.darkImage ? `data-light-src="${project.image}" data-dark-src="${project.darkImage}"` : ''} alt="${project.alt || project.title + ' brand identity board'}" width="${project.width}" height="${project.height}" loading="lazy" decoding="async" />
            </div>
          </div>
          <div class="pcard-strip">
            <span class="studio-index" aria-hidden="true">${String(index + 1).padStart(2,'0')}</span>
            <h3 class="pcard-title">${project.title}</h3>
            ${type === 'brand' ? `<span class="brand-swatches" aria-hidden="true">${project.colors.map(color => `<i style="background:${color}"></i>`).join('')}</span>` : ''}
            <span class="pcard-arrow" aria-hidden="true">&#8599;</span>
          </div>
          ${project.summary ? `<p class="pcard-summary">${project.summary}</p>` : ''}
        </article>
      `).join('')}
    </div>
  </section>
`;
};

const renderProjects = () => {
  if (!elements.portfolioGrid) return;
  const projects = PROJECT_DATA.filter(project => activeCategory === 'All' || project.category === activeCategory);
  const header = q('.portfolio-header');
  if (activeCategory === 'All') header.outerHTML = renderStudioHeading('All', projects);
  else header.remove();

  elements.portfolioGrid.innerHTML = [
    ['brand', 'Branding'], ['logo', 'Logo'], ['poster', 'Poster Design'],
  ].map(([type, category]) => renderGallerySection(type, category, projects.filter(project => project.category === category))).join('');

  if (activeCategory !== 'All') q('.studio-intro').after(elements.filterBar);
  qa('.browse-projects').forEach(button => button.addEventListener('click', () => {
    openProjectModal(button.dataset.first);
    state.modalTrigger = button;
  }));
};

const renderLogoImages = project => [project, project.variant].filter(Boolean).map(({ image, alt }) => `
  <a class="modal-hero-image-link" href="${image}" target="_blank" rel="noopener noreferrer">
    <span class="logo-stage">
      <img class="modal-hero-img-src" src="${image}" width="${project.width}" height="${project.height}" alt="${alt}" />
    </span>
    <span class="logo-original">Open image &#8599;</span>
  </a>
`).join('');

const renderLogoPreview = project => `
  <div class="logo-preview">
    <span class="studio-kicker">Logo design &nbsp; / &nbsp; <span class="logo-count"></span></span>
    <h2 class="modal-title" id="projectTitle">${project.title}</h2>
    <div class="logo-controls" role="group" aria-label="Logo playback">
      <button type="button" data-motion="previous" aria-label="Previous logo">&#8592;</button>
      <button type="button" data-motion="play">Play all</button>
      <button type="button" data-motion="replay">Replay</button>
      <button type="button" data-motion="next" aria-label="Next logo">&#8594;</button>
    </div>
    <div class="logo-versions">${renderLogoImages(project)}</div>
  </div>
`;

const relatedProjects = project => PROJECT_DATA.filter(item => item.category === project.category && !item.collection);

const renderCaseStudy = project => {
  const series = relatedProjects(project);
  const paletteMarkup = project.colors.map((color, index) => `
    <div class="color-swatch" style="background: ${color};">
      <span>${project.colorNames[index] || color}</span>
      <code>${color}</code>
    </div>
  `).join('');

  const caseStudySteps = [project.process[0], { title: 'Concept', desc: project.concept || project.overview }, ...project.process.slice(1)];
  const processMarkup = caseStudySteps.map((step, index) => `
    <article class="process-step">
      <span class="process-step-number">0${index + 1}</span>
      <div>
        <p class="process-step-title">${step.title}</p>
        <p class="process-step-desc">${step.desc}</p>
      </div>
    </article>
  `).join('');

  const hasImage = Boolean(project.image);
  return `
    ${project.collection || series.length < 2 ? '' : `
      <div class="case-pager" role="group" aria-label="${project.category} projects">
        <button type="button" data-step="-1" aria-label="Previous project">&#8592;</button>
        <span>${series.indexOf(project) + 1} / ${series.length}</span>
        <button type="button" data-step="1" aria-label="Next project">&#8594;</button>
      </div>`}
    <div class="case-heading">
      <span class="studio-kicker">${project.category} &nbsp;/&nbsp; ${project.year}</span>
      <h2 class="modal-title" id="projectTitle">${project.title}</h2>
    </div>
    <div class="modal-project-image">
      <div class="modal-hero-img" ${hasImage ? '' : `style="background: linear-gradient(135deg, ${project.colors[0]}, ${project.colors[1]});"`}>
        ${hasImage ? `
          <a class="modal-hero-image-link" href="${getProjectImage(project)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${project.title} image in new tab">
            <img class="modal-hero-img-src" src="${getProjectImage(project)}" width="${project.width}" height="${project.height}" data-light-src="${project.image}" data-dark-src="${project.darkImage || project.image}" alt="${project.alt || project.title + ' ' + project.category + ' project image'}" />
            <span class="modal-visual-meta">Open image &#8599;</span>
          </a>
        ` : ''}
      </div>
    </div>
    <section class="modal-brief">
      <p class="modal-overview">${project.overview}</p>
      <div class="modal-meta">
        <div class="meta-item"><p class="lbl">Brand</p><p class="val">${project.client}</p></div>
        <div class="meta-item"><p class="lbl">Year</p><p class="val">${project.year}</p></div>
        <div class="meta-item"><p class="lbl">Role</p><p class="val">${project.role}</p></div>
      </div>
    </section>
    <section class="modal-process">
      <h3 class="modal-section-title">Design process</h3>
      <div class="process-steps">${processMarkup}</div>
    </section>
    <section class="modal-palette-section">
      <h3 class="modal-section-title">Color palette</h3>
      <div class="color-palette">${paletteMarkup}</div>
    </section>
    <section class="modal-results">
      <p class="modal-section-title">Results</p>
      <p class="modal-results-copy">${project.results}</p>
    </section>
  `;
};

const showProject = project => {
  const logo = project.category === 'Logo' && !project.collection;
  state.projectId = project.id;
  elements.modalInner.classList.toggle('case-study', !logo);
  elements.modalInner.classList.toggle('portrait-study', !logo && project.height > project.width);
  elements.modalInner.dataset.id = project.id;
  elements.modalInner.innerHTML = logo ? renderLogoPreview(project) : renderCaseStudy(project);
  elements.projectModal.scrollTop = 0;
};

const stepProject = step => {
  const project = PROJECT_DATA.find(item => item.id === state.projectId);
  const series = relatedProjects(project);
  const next = series[(series.indexOf(project) + step + series.length) % series.length];
  const url = new URL(location.href);
  url.searchParams.set('project', next.slug || String(next.id));
  history.replaceState({ ...history.state, portfolioProject: next.id }, '', url);
  showProject(next);
  q(`.case-pager [data-step="${step}"]`).focus({ preventScroll: true });
};

const openProjectModal = (projectId, fromHistory = false, playAll = false) => {
  const project = PROJECT_DATA.find(item => item.id === Number(projectId));
  if (!project || !elements.projectModal || !elements.modalInner || state.historyClosing) return;
  if (elements.projectModal.classList.contains('open')) closeProjectModal();
  if (!fromHistory) {
    const url = new URL(location.href);
    url.searchParams.set('project', project.slug || String(project.id));
    history.pushState({ ...history.state, portfolioProject: project.id, portfolioProjectEntry: true }, '', url);
  }
  showProject(project);

  closeDrawer();
  state.modalTrigger = playAll ? q('.play-logos') : q(`#portfolioGrid [data-id="${project.id}"]`) || q('.filter-btn.active');
  state.previousOverflow = document.body.style.overflow;
  state.backgroundElements = Array.from(document.body.children)
    .filter(element => element !== elements.projectModal && !['SCRIPT', 'STYLE'].includes(element.tagName))
    .map(element => ({ element, inert: element.inert }));
  state.backgroundElements.forEach(({ element }) => { element.inert = true; });
  elements.projectModal.inert = false;
  elements.projectModal.setAttribute('aria-hidden', 'false');
  elements.projectModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  elements.modalClose?.focus();
  window.logoMotion?.open(project, playAll);
};

const closeProjectModal = () => {
  if (!elements.projectModal?.classList.contains('open')) return;
  elements.projectModal.classList.remove('open');
  window.logoMotion?.close();
  state.projectId = null;
  state.backgroundElements.forEach(({ element, inert }) => { element.inert = inert; });
  state.backgroundElements = [];
  document.body.style.overflow = state.previousOverflow;
  state.modalTrigger?.focus({ preventScroll: true });
  elements.projectModal.inert = true;
  elements.projectModal.setAttribute('aria-hidden', 'true');
};

const requestCloseProjectModal = () => {
  if (!elements.projectModal?.classList.contains('open') || state.historyClosing) return;
  const hasProjectEntry = history.state?.portfolioProject === state.projectId && history.state?.portfolioProjectEntry;
  closeProjectModal();
  if (hasProjectEntry) {
    state.historyClosing = true;
    history.back();
  } else {
    // A directly shared popup closes in place instead of leaving the portfolio.
    const url = new URL(location.href);
    url.searchParams.delete('project');
    const { portfolioProject, portfolioProjectEntry, ...rest } = history.state || {};
    history.replaceState(rest, '', url);
    state.modalTrigger?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
};

const closeDrawer = () => {
  if (!elements.navDrawer) return;
  const wasOpen = elements.navDrawer.classList.contains('open');
  elements.navDrawer.classList.remove('open');
  if (wasOpen) document.body.style.overflow = state.drawerOverflow;
  if (elements.navDrawer.contains(document.activeElement)) elements.burgerBtn?.focus();
  elements.navDrawer.inert = true;
  elements.navDrawer.setAttribute('aria-hidden', 'true');
  if (elements.burgerBtn) {
    elements.burgerBtn.setAttribute('aria-expanded', 'false');
    elements.burgerBtn.setAttribute('aria-label', 'Open navigation menu');
  }
};

qa('a', elements.navDrawer).forEach(link => link.addEventListener('click', closeDrawer));

const updateNavbarAndProgress = () => {
  const scrollY = window.scrollY;
  if (elements.navbar) {
    elements.navbar.classList.toggle('scrolled', scrollY > 24);
  }
  if (elements.progressBar) {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? Math.min(100, Math.max(0, (scrollY / scrollHeight) * 100)) : 0;
    elements.progressBar.style.width = `${progress}%`;
  }
};

const setupRevealAnimations = () => {
  state.revealObserver?.disconnect();
  const revealElements = qa('.reveal:not(.visible)');
  if (!revealElements.length) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealElements.forEach(el => el.classList.add('visible'));
    return;
  }
  document.documentElement.classList.add('reveal-ready');
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  state.revealObserver = observer;

  revealElements.forEach(el => observer.observe(el));
};

const setupInteractions = () => {
  window.addEventListener('popstate', event => {
    state.historyClosing = false;
    closeDrawer();
    const projectId = projectFromUrl()?.id || event.state?.portfolioProject;
    if (PROJECT_DATA.some(project => project.id === projectId)) openProjectModal(projectId, true);
    else closeProjectModal();
  });
  if (elements.burgerBtn && elements.navDrawer) {
    elements.burgerBtn.addEventListener('click', () => {
      if (elements.navDrawer.classList.contains('open')) {
        closeDrawer();
        return;
      }
      state.drawerOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      elements.navDrawer.classList.add('open');
      elements.navDrawer.inert = false;
      elements.navDrawer.setAttribute('aria-hidden', 'false');
      elements.burgerBtn.setAttribute('aria-expanded', 'true');
      elements.burgerBtn.setAttribute('aria-label', 'Close navigation menu');
      q('a', elements.navDrawer)?.focus();
    });
  }

  if (elements.portfolioGrid) {
    elements.portfolioGrid.addEventListener('focusin', event => {
      const card = event.target.closest('.portfolio-card');
      if (!card) return;
      card.classList.add('visible');
      state.revealObserver?.unobserve(card);
    });
    elements.portfolioGrid.addEventListener('click', event => {
      const card = event.target.closest('.portfolio-card, .collection-link[data-id]');
      if (!card) return;
      openProjectModal(card.dataset.id);
    });

    elements.portfolioGrid.addEventListener('keydown', event => {
      if (!['Enter', ' '].includes(event.key)) return;
      const card = event.target.closest('.portfolio-card');
      if (!card) return;
      event.preventDefault();
      openProjectModal(card.dataset.id);
    });
  }

  if (elements.modalClose) {
    elements.modalClose.addEventListener('click', requestCloseProjectModal);
  }

  if (elements.projectModal) {
    elements.projectModal.addEventListener('click', event => {
      const step = event.target.closest('.case-pager [data-step]');
      if (step) stepProject(Number(step.dataset.step));
      if (event.target === elements.projectModal) {
        requestCloseProjectModal();
      }
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Tab' && elements.navDrawer?.classList.contains('open')) {
      const controls = [elements.themeToggle, elements.burgerBtn, ...qa('a', elements.navDrawer)].filter(Boolean);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      else if (!controls.includes(document.activeElement)) { event.preventDefault(); first.focus(); }
    }
    if (event.key === 'Tab' && elements.projectModal?.classList.contains('open')) {
      const focusable = qa('button, a[href], input, select, textarea, [tabindex="0"]', elements.projectModal).filter(control => !control.disabled);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    if (event.key === 'Escape') {
      requestCloseProjectModal();
      closeDrawer();
    }
  });

  document.addEventListener('click', event => {
    if (!elements.navDrawer?.contains(event.target) && !elements.burgerBtn?.contains(event.target) && !elements.themeToggle?.contains(event.target)) closeDrawer();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) closeDrawer();
    updateNavbarAndProgress();
  });

  if (elements.contactForm && elements.formStatus) {
    const submitButton = q('button[type="submit"]', elements.contactForm);
    const statusContainer = elements.formStatus.parentElement;
    let pendingDelivery = null;
    let lastSubmittedAt = 0;
    const cooldownKey = 'portfolio-inquiry-sent-at';
    try { lastSubmittedAt = Number(sessionStorage.getItem(cooldownKey)) || 0; } catch {}
    // Hidden bot trap: no layout, label, focus stop, or accessibility-tree entry.
    const spamField = document.createElement('input');
    Object.assign(spamField, { type: 'text', name: 'website', hidden: true, tabIndex: -1, autocomplete: 'off' });
    spamField.setAttribute('aria-hidden', 'true');
    elements.contactForm.append(spamField);
    const limits = { fname: 120, lname: 120, email: 254, message: 6000 };
    Object.entries(limits).forEach(([id, length]) => { q(`#${id}`, elements.contactForm).maxLength = length; });

    const showFormMessage = (message, success = true) => {
      elements.formStatus.textContent = message;
      elements.formStatus.classList.add('visible');
      elements.formStatus.style.color = success ? 'var(--accent)' : 'var(--accent2)';
    };

    elements.contactForm.addEventListener('submit', event => {
      event.preventDefault();
      if (submitButton.disabled) return;
      statusContainer.append(elements.formStatus);
      if (pendingDelivery) {
        showFormMessage('Your previous submission is still pending. Please email me directly before trying again.', false);
        return;
      }
      qa('[aria-invalid]', elements.contactForm).forEach(field => {
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
      });
      const invalidField = (field, message) => {
        field.after(elements.formStatus);
        showFormMessage(message, false);
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', 'formStatus');
        field.focus();
      };

      const firstName = q('#fname', elements.contactForm)?.value.trim();
      const lastName = q('#lname', elements.contactForm)?.value.trim();
      const email = q('#email', elements.contactForm)?.value.trim();
      const service = q('#service', elements.contactForm)?.value.trim();
      const budget = q('#budget', elements.contactForm)?.value.trim();
      const message = q('#message', elements.contactForm)?.value.trim();

      // Basic validation
      if (!firstName || !lastName || !email || !message) {
        invalidField(qa('[required]', elements.contactForm).find(field => !field.value.trim()), 'Please complete all required fields.');
        return;
      }

      if (email.length > limits.email || !q('#email', elements.contactForm).validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        invalidField(q('#email', elements.contactForm), 'Please enter a valid email address.');
        return;
      }

      const invalidName = ['fname', 'lname'].find(id => {
        const value = q(`#${id}`, elements.contactForm).value.trim();
        return value.length > limits[id] || /[\u0000-\u001f\u007f]/.test(value);
      });
      if (invalidName) {
        invalidField(q(`#${invalidName}`, elements.contactForm), 'Please enter a name of 120 characters or fewer.');
        return;
      }

      if (message.length < 20) {
        invalidField(q('#message', elements.contactForm), 'Add a bit more detail to help me understand your project (min 20 characters).');
        return;
      }
      if (message.length > limits.message) {
        invalidField(q('#message', elements.contactForm), 'Please keep your project details within 6,000 characters.');
        return;
      }
      if (spamField.value.trim()) {
        showFormMessage('Unable to send your message right now. Please try again or email me directly.', false);
        return;
      }
      if (Date.now() - lastSubmittedAt < 30000) {
        showFormMessage('Please wait a moment before sending another message, or email me directly.', false);
        return;
      }

      // Send via EmailJS
      // If EmailJS fails, we show the real error in console and a helpful UI message.
      if (navigator.onLine === false || typeof emailjs === 'undefined' || !emailjs || typeof emailjs.send !== 'function') {
        showFormMessage('The contact service is unavailable. Please email me directly instead.', false);
        return;
      }
      const originalButtonMarkup = submitButton.innerHTML;
      const fields = qa('input, textarea, select', elements.contactForm).filter(field => !field.disabled);
      const submittedValues = fields.map(field => field.value);
      elements.contactForm.setAttribute('aria-busy', 'true');
      fields.forEach(field => { field.disabled = true; });
      submitButton.disabled = true;
      submitButton.textContent = 'Sending message…';
      const enableForm = () => {
        elements.contactForm.removeAttribute('aria-busy');
        fields.forEach(field => { field.disabled = false; });
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonMarkup;
      };
      const campaign = { ...campaignAttribution };
      const campaignLines = CAMPAIGN_KEYS.filter(key => campaign[key]).map(key => `${key}: ${campaign[key]}`);
      const enquirySummary = [
        'NEW PROJECT ENQUIRY',
        '',
        `Name: ${firstName} ${lastName}`,
        `Email: ${email}`,
        `Service needed: ${service || 'Not specified'}`,
        `Project budget: ${budget || 'Not specified'}`,
        '',
        'Project details:',
        message,
        ...(campaignLines.length ? ['', 'Campaign attribution:', ...campaignLines] : []),
      ].join('\n');
      // A single send: never retry an uncertain delivery automatically.
      const delivery = Promise.resolve().then(() => emailjs.send(
          'service_qlu3o95',
          'template_ut7g5rl',
          {
            first_name: firstName,
            last_name: lastName,
            email: email,
            service: service || '',
            budget: budget || '',
            ...campaign,
            // The EmailJS template currently displays {{message}}. Including the
            // structured summary here makes every detail visible without relying
            // on optional template variables.
            message: enquirySummary,
          }
        ));
      pendingDelivery = delivery;
      // Allow editing after a timeout, but keep listening for the original result.
      const deliveryTimer = setTimeout(() => {
        enableForm();
        showFormMessage('Delivery could not be confirmed. Please email me directly before trying again.', false);
      }, 20000);
      delivery.then(() => {
        lastSubmittedAt = Date.now();
        try { sessionStorage.setItem(cooldownKey, String(lastSubmittedAt)); } catch {}
        window.dispatchEvent(new CustomEvent('portfolio:inquiry-sent', { detail: { ...campaign } }));
        const changed = fields.some((field, index) => field.value !== submittedValues[index]);
        if (!changed) elements.contactForm.reset();
        showFormMessage(changed ? 'Your earlier message was sent. Your new edits are still here.' : '✓ Message sent successfully!');
      }, error => {
        console.error('EmailJS send error:', error);
        showFormMessage('Unable to send your message right now. Please try again or email me directly.', false);
      }).finally(() => {
        clearTimeout(deliveryTimer);
        pendingDelivery = null;
        enableForm();
      });
    });

    submitButton.disabled = false;
    // Keep a field error visible until that field is edited.
    qa('input, textarea, select', elements.contactForm).forEach(input => {
      input.addEventListener('input', () => {
        if (elements.formStatus.parentElement !== statusContainer && !input.hasAttribute('aria-invalid')) return;
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
        elements.formStatus.classList.remove('visible');
        elements.formStatus.textContent = '';
      });
    });
  }
};

const setupMovableMusic = () => {
  const card = q('.music-card');
  const slot = q('.music-card-slot');
  const handle = q('.music-drag-handle');
  const reset = q('.music-reset');
  if (!card || !slot || !handle || !reset) return;

  q('.music-controls').hidden = false;
  q('.music-move-help').hidden = false;
  let drag = null;
  let moved = false;
  let position = { x: 0, y: 0 };

  const place = (x, y) => {
    const rect = card.getBoundingClientRect();
    const top = elements.navbar.offsetHeight + 12;
    position = {
      x: Math.max(12, Math.min(x, window.innerWidth - rect.width - 12)),
      y: Math.max(top, Math.min(y, window.innerHeight - rect.height - 12)),
    };
    card.style.left = `${position.x}px`;
    card.style.top = `${position.y}px`;
  };

  const floatCard = () => {
    if (card.classList.contains('is-floating')) return;
    const rect = card.getBoundingClientRect();
    slot.style.minHeight = `${rect.height}px`;
    card.style.width = `${Math.min(420, rect.width, window.innerWidth - 24)}px`;
    // Keep the same iframe in the same DOM location so moving it does not reload playback.
    card.classList.add('is-floating');
    reset.hidden = false;
    handle.setAttribute('aria-pressed', 'true');
    place(rect.left, rect.top);
  };

  const endDrag = () => {
    const pointerId = drag?.pointerId;
    drag = null;
    card.classList.remove('is-dragging');
    if (pointerId !== undefined && handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
  };

  const restoreCard = () => {
    endDrag();
    card.classList.remove('is-floating');
    for (const property of ['left', 'top', 'width']) card.style.removeProperty(property);
    slot.style.removeProperty('min-height');
    reset.hidden = true;
    handle.setAttribute('aria-pressed', 'false');
    slot.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    handle.focus({ preventScroll: true });
  };

  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    moved = false;
    drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, origin: null };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    if (!moved) {
      floatCard();
      drag.origin = { ...position };
      moved = true;
      card.classList.add('is-dragging');
    }
    place(drag.origin.x + dx, drag.origin.y + dy);
  });
  handle.addEventListener('pointerup', endDrag);
  handle.addEventListener('pointercancel', endDrag);
  handle.addEventListener('lostpointercapture', endDrag);
  handle.addEventListener('click', event => {
    if (moved && event.detail > 0) { moved = false; return; }
    moved = false;
    if (card.classList.contains('is-floating')) restoreCard();
    else floatCard();
  });
  handle.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      restoreCard();
      return;
    }
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    floatCard();
    const step = event.shiftKey ? 30 : 10;
    place(position.x + direction[0] * step, position.y + direction[1] * step);
  });
  reset.addEventListener('click', restoreCard);
  window.addEventListener('resize', () => {
    if (!card.classList.contains('is-floating')) return;
    endDrag();
    place(position.x, position.y);
  });
};

// Play one short tap for each click or keyboard activation of a control.
const setupTapSounds = () => {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  let context;
  const playTap = async () => {
    try {
      context ||= new AudioContextClass();
      if (context.state === 'suspended') await context.resume();
      if (context.state !== 'running') return;
      const now = context.currentTime;
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.type = 'sine';
      tone.frequency.setValueAtTime(700, now);
      tone.frequency.exponentialRampToValueAtTime(180, now + 0.045);
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(0.075, now + 0.003);
      volume.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      tone.connect(volume);
      volume.connect(context.destination);
      tone.onended = () => { tone.disconnect(); volume.disconnect(); };
      tone.start(now);
      tone.stop(now + 0.065);
    } catch {
      // Audio availability must never interrupt navigation.
    }
  };
  const findControl = event => event.target instanceof Element
    ? event.target.closest('a[href], button, [role="button"], summary, select')
    : null;
  document.addEventListener('click', event => {
    const control = findControl(event);
    if (event.isTrusted && control && !control.matches(':disabled, [aria-disabled="true"]')) {
      void playTap();
    }
  }, { capture: true });
  document.addEventListener('keydown', event => {
    const control = findControl(event);
    // Native controls emit clicks; custom project cards activate on keydown.
    if (event.isTrusted && !event.repeat && ['Enter', ' '].includes(event.key)
        && control?.matches('[role="button"]:not(button):not(a)')
        && control.getAttribute('aria-disabled') !== 'true') {
      void playTap();
    }
  }, { capture: true });
};

const init = () => {
  setupCampaignAttribution();
  setupTapSounds();
  setupThemeToggle();
  renderServices();
  renderFilters();
  renderProjects();
  window.setupStudio?.();
  window.logoMotion?.setup();
  setupRevealAnimations();
  setupInteractions();
  const sharedProject = elements.projectModal && projectFromUrl();
  if (sharedProject) {
    const hasGalleryEntry = history.state?.portfolioProject === sharedProject.id && history.state.portfolioProjectEntry === true;
    history.replaceState({ ...history.state, portfolioProject: sharedProject.id, portfolioProjectEntry: hasGalleryEntry }, '', location.href);
    openProjectModal(sharedProject.id, true);
    // A landing-page fragment can move focus after DOMContentLoaded.
    window.addEventListener('load', () => requestAnimationFrame(() => {
      if (state.projectId === sharedProject.id) elements.modalClose?.focus();
    }), { once: true });
  }
  setupMovableMusic();
  updateNavbarAndProgress();
  let scrollPending = false;
  window.addEventListener('scroll', () => { if (scrollPending) return; scrollPending = true; requestAnimationFrame(() => { updateNavbarAndProgress(); scrollPending = false; }); }, { passive: true });
  const year = q('#currentYear');
  if (year) year.textContent = new Date().getFullYear();
};

window.addEventListener('DOMContentLoaded', init);
