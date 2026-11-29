/**
 * Website Template Renderer & Synchronizer (renderer.js)
 * Synchronizes HTML pages (index.html, work.html, work/:slug.html, sitemap.xml)
 * with the central database content on every change.
 * Ensures 100% SEO crawlers compatibility with server-rendered content,
 * instant persistence, and zero visual drift.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

function safeWriteFileSync(filePath, content, encoding = 'utf8') {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
    }
    fs.writeFileSync(filePath, content, encoding);
  } catch (err) {
    if (err.code === 'EROFS' || err.code === 'EACCES' || process.env.VERCEL) {
      console.warn(`[Renderer] Read-only filesystem detected, skipped write to ${path.basename(filePath)}`);
    } else {
      console.error(`[Renderer Write Error] ${filePath}:`, err.message);
    }
  }
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getThemeCss(theme) {
  if (!theme) return '';
  const active = theme.activeTheme || 'default';
  const tokens = theme.tokens || {};

  // Theme presets
  const themes = {
    default: {
      '--main-two-600': '#FF5A1F',
      '--main-two': '19 100% 50%',
      '--main-600': '#ccff00',
      '--theme-bg': '#ffffff',
      '--theme-card-bg': '#f5f5f5',
      '--theme-text-heading': '#09090b',
      '--theme-text-body': '#3f3f46',
      '--theme-footer-bg': '#09090b',
      '--theme-border': 'rgba(255, 255, 255, 0.12)'
    },
    dark: {
      '--main-two-600': '#FF5A1F',
      '--main-two': '19 100% 50%',
      '--main-600': '#ccff00',
      '--theme-bg': '#09090b',
      '--theme-card-bg': '#18181b',
      '--theme-text-heading': '#ffffff',
      '--theme-text-body': '#a1a1aa',
      '--theme-footer-bg': '#050507',
      '--theme-border': '#27272a'
    },
    'warm-light': {
      '--main-two-600': '#E65100',
      '--main-two': '21 100% 45%',
      '--main-600': '#aeea00',
      '--theme-bg': '#fdfbf7',
      '--theme-card-bg': '#f4eee5',
      '--theme-text-heading': '#1c1917',
      '--theme-text-body': '#44403c',
      '--theme-footer-bg': '#1c1917',
      '--theme-border': '#e7e5e4'
    },
    'mono-orange': {
      '--main-two-600': '#FF4500',
      '--main-two': '16 100% 50%',
      '--main-600': '#ff7849',
      '--theme-bg': '#ffffff',
      '--theme-card-bg': '#fff5f0',
      '--theme-text-heading': '#111111',
      '--theme-text-body': '#333333',
      '--theme-footer-bg': '#111111',
      '--theme-border': '#ffd8cc'
    }
  };

  const selected = Object.assign({}, themes[active] || themes.default);

  // Apply custom tokens if overridden
  if (tokens.brandOrange) selected['--main-two-600'] = tokens.brandOrange;
  if (tokens.brandLime) selected['--main-600'] = tokens.brandLime;
  if (tokens.bgLight && (active === 'default' || active === 'warm-light' || active === 'mono-orange')) selected['--theme-bg'] = tokens.bgLight;
  if (tokens.bgDark && active === 'dark') selected['--theme-bg'] = tokens.bgDark;
  if (tokens.cardBgLight && (active === 'default' || active === 'warm-light' || active === 'mono-orange')) selected['--theme-card-bg'] = tokens.cardBgLight;
  if (tokens.cardBgDark && active === 'dark') selected['--theme-card-bg'] = tokens.cardBgDark;

  let css = `<style id="dynamic-theme-vars">\n:root {\n`;
  for (const [key, val] of Object.entries(selected)) {
    css += `  ${key}: ${val};\n`;
  }
  css += `}\n</style>`;
  return css;
}

/**
 * Generate Header markup
 */
function generateHeaderHtml(header, currentPage = '/') {
  if (!header) return '';
  const rawLogo = header.logo || '/assets/images/thumbs/final logo-header.png';
  const logo = rawLogo.startsWith('/') || rawLogo.startsWith('http') ? rawLogo : ('/' + rawLogo);
  const logoAlt = header.logoAlt || 'Moiz Studio Logo';
  const logoMaxWidth = header.logoMaxWidth || '250px';
  const menuItems = Array.isArray(header.menuItems)
    ? header.menuItems.filter(m => m.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0))
    : [];
  const cta = header.ctaButton || {};

  const desktopMenuItemsHtml = menuItems.map(item => {
    const isActive = (currentPage === item.url || (currentPage === '/work' && item.url === '/work'))
      ? ' active-nav-link text-main-two-600'
      : '';
    const sectionAttr = item.section ? ` data-section="${escapeHtml(item.section)}"` : '';
    return `                <li>
                  <a class="fw-semibold tw-text-base text-heading hover-text-main-two-600 tw-transition-2${isActive}" href="${escapeHtml(item.url)}"${sectionAttr}>${escapeHtml(item.label)}</a>
                </li>`;
  }).join('\n');

  const linkUrl = cta.link || '#contact';
  const isExternal = linkUrl.startsWith('http://') || linkUrl.startsWith('https://');
  const targetAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';

  const ctaButtonHtml = (cta.visible !== false && cta.text) ? `
            <!-- Header Button Start  -->
            <div class="header-three-button d-none d-md-block">
              <a
                class="tw-hover-btn bg-black text-white fw-bold tw-py-4 tw-px-10 d-inline-block hover-text-white text-uppercase tw-rounded-md"
                href="${escapeHtml(linkUrl)}"${targetAttr}
              >
                ${escapeHtml(cta.text)}
                <span class="tw-hover-btn-circle-dot bg-main-two-600"></span>
              </a>
            </div>
            <!-- Header Button End  -->` : '';

  return `    <header
      class="header header-two header-three tw-transition-all tw-z-99 position-relative"
    >
      <div class="container tw-container-1800-px">
        <nav
          class="d-flex align-items-center justify-content-between position-relative"
        >
          <!-- Logo Start -->
          <div class="header-logo">
            <a href="/" data-route="/" class="link d-inline-flex align-items-center">
              <img src="${escapeHtml(logo)}" alt="${escapeHtml(logoAlt)}" style="max-width: ${escapeHtml(logoMaxWidth)};">
            </a>
          </div>
          <!-- Logo End  -->

          <!-- Menu Start  -->
          <div class="header-three-menu-nav d-none d-lg-block">
            <nav class="main-menu tw-main-menu-content">
              <ul class="d-flex align-items-center tw-gap-8 mb-0 ps-0">
${desktopMenuItemsHtml}
              </ul>
            </nav>
          </div>
          <!-- Menu End  -->

          <!-- Header Right start -->
          <div class="header-right d-flex align-items-center tw-gap-705">
            <!-- Menu Button Start  -->
            <div class="header-three-menu d-lg-none">
              <button
                class="tw-offcanvas-open-btn tw-w-13 tw-h-13 lh-1 d-inline-flex justify-content-center align-items-center tw-transition-3 tw-rounded-md"
                aria-label="Open navigation menu"
              >
                <span><img
                    class="tw-transition-3"
                    src="/assets/images/icons/header-three-toggle.svg"
                    alt="toggle"
                /></span>
              </button>
            </div>
            <!-- Menu Button End  -->
${ctaButtonHtml}
          </div>
          <!-- Header Right End  -->
        </nav>
      </div>
    </header>`;
}

function generateMobileMenuUlHtml(header, currentPage = '/') {
  if (!header || !Array.isArray(header.menuItems)) return '';
  const menuItems = header.menuItems.filter(m => m.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
  return menuItems.map(item => {
    const isActive = (currentPage === item.url || (currentPage === '/work' && item.url === '/work'))
      ? ' active-nav-link text-main-two-600'
      : '';
    const sectionAttr = item.section ? ` data-section="${escapeHtml(item.section)}"` : '';
    return `                <li class="w-100">
                  <a class="fw-semibold tw-text-2xl text-white hover-text-main-two-600 tw-transition-2 d-block py-2${isActive}" href="${escapeHtml(item.url)}"${sectionAttr}>${escapeHtml(item.label)}</a>
                </li>`;
  }).join('\n');
}

function generateFooterHtml(footer, contactInfo) {
  if (!footer) return '';
  const whatsappUrl = (contactInfo && contactInfo.whatsappNumber)
    ? `https://api.whatsapp.com/send?phone=${contactInfo.whatsappNumber}&text=${encodeURIComponent(contactInfo.whatsappDefaultMessage || "Hi Abdul Moiz, I'd like to discuss my project.").replace(/'/g, '%27')}`
    : 'https://api.whatsapp.com/send?phone=923098828483&text=Hi%20Abdul%20Moiz%2C%20I%20came%20across%20your%20profile%20and%20would%20love%20to%20discuss%20my%20project.%20Let%27s%20connect';

  const btn1Link = footer.btn1Link || whatsappUrl;
  const btn2Link = footer.btn2Link || '/work';
  const quickLinks = Array.isArray(footer.quickLinks)
    ? [...footer.quickLinks].sort((a, b) => (a.order || 0) - (b.order || 0))
    : [];

  const quickLinksHtml = quickLinks.map(l => `                        <li>
                          <a class="tw-text-lg text-white hover-text-main-two-600" href="${escapeHtml(l.url)}"
                            >${escapeHtml(l.label)}</a
                          >
                        </li>`).join('\n');

  const rawThumb = footer.profileThumb || 'assets/images/thumbs/footer-three-thumb.jpg';
  const profileThumb = rawThumb.startsWith('/') || rawThumb.startsWith('http') ? rawThumb : ('/' + rawThumb);
  const rawLogo = footer.logo || 'assets/images/thumbs/final logo-footer.png';
  const footerLogo = rawLogo.startsWith('/') || rawLogo.startsWith('http') ? rawLogo : ('/' + rawLogo);
  const footerLogoWidth = footer.logoMaxWidth || '200px';

  return `        <section
          id="contact"
          class="footer-three-area pt-120 tw-pb-10 position-relative z-1"
        >
          <div class="container tw-container-1800-px">
            <div class="row justify-content-between pb-120">
              <div class="col-xl-5 col-lg-6">
                <div
                  class="footer-three-top-left tw-me-25"
                  data-aos="fade-up"
                  data-aos-duration="1000"
                  data-aos-delay="200"
                >
                  <div class="tw-mb-3">
                    <span class="text-main-two-600 text-uppercase fw-bold tw-text-sm tw-letter-spacing-2">
                      ${escapeHtml(footer.tagline || 'HAVE A WEBSITE PROJECT IN MIND?')}
                    </span>
                  </div>
                  <div class="tw-mb-6">
                    <h2 class="tw-text-15 text-white tw-char-animation">
                      ${escapeHtml(footer.heading || "LET'S BUILD SOMETHING THAT WORKS.")}
                    </h2>
                  </div>
                  <p class="text-white-50 tw-text-lg tw-mb-6">
                    ${escapeHtml(footer.description || '')}
                  </p>
                  <div class="d-flex align-items-center tw-gap-4 tw-mb-8 flex-wrap">
                    <a
                      class="tw-hover-btn bg-main-two-600 text-white fw-bold tw-py-4 tw-px-8 d-inline-block hover-text-heading text-uppercase tw-rounded-md"
                      href="${escapeHtml(btn1Link)}"
                    >
                      ${escapeHtml(footer.btn1Text || 'START A PROJECT')}
                      <span class="tw-hover-btn-circle-dot bg-white"></span>
                    </a>
                    <a
                      class="tw-hover-btn border border-white-50 text-white fw-semibold tw-py-4 tw-px-8 d-inline-block hover-bg-white hover-text-heading text-uppercase tw-rounded-md tw-transition-3"
                      href="${escapeHtml(btn2Link)}"
                    >
                      ${escapeHtml(footer.btn2Text || 'VIEW MY WORK')}
                    </a>
                  </div>
                  <div
                    class="footer-three-top-info tw-p-705 tw-rounded-lg d-flex tw-gap-6"
                  >
                    <div class="footer-three-top-thumb tw-w-160-px">
                      <img
                        class="tw-rounded-lg w-100"
                        src="${escapeHtml(profileThumb)}"
                        alt="${escapeHtml(footer.profileName || 'Abdul Moiz')} - Wix Studio Expert"
                      />
                    </div>
                    <div
                      class="footer-three-top-content d-flex justify-content-between flex-column"
                    >
                      <div>
                        <h3 class="tw-text-xl text-white tw-mb-1">
                          ${escapeHtml(footer.profileName || 'Abdul Moiz')}
                        </h3>
                        <p class="text-main-two-600 fw-semibold tw-text-sm tw-mb-2">
                          ${escapeHtml(footer.profileTitle || '')}
                        </p>
                        <p class="text-white-50 tw-text-sm">
                          ${escapeHtml(footer.profileBio || '')}
                        </p>
                      </div>
                      <div class="footer-three-social tw-mt-3">
                        <ul class="d-flex align-items-center tw-gap-2">
                          <li>
                            <a
                              class="tw-w-11 tw-h-101 lh-1 d-inline-flex align-items-center justify-content-center tw-rounded-lg tw-text-xl text-heading hover-bg-main-two-600 hover-text-white tw-transition-3"
                              href="https://www.linkedin.com/in/wixdesignerabdulmoiz"
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="LinkedIn"
                              ><i class="ph ph-linkedin-logo"></i
                            ></a>
                          </li>
                          <li>
                            <a
                              class="tw-w-11 tw-h-101 lh-1 d-inline-flex align-items-center justify-content-center tw-rounded-lg tw-text-xl text-heading hover-bg-main-two-600 hover-text-white tw-transition-3"
                              href="https://www.behance.net/moizstudio"
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Behance"
                              ><i class="ph ph-behance-logo"></i
                            ></a>
                          </li>
                          <li>
                            <a
                              class="tw-w-11 tw-h-101 lh-1 d-inline-flex align-items-center justify-content-center tw-rounded-lg tw-text-xl text-heading hover-bg-main-two-600 hover-text-white tw-transition-3"
                              href="https://github.com/AbdulMoiz-Studio"
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="GitHub"
                              ><i class="ph ph-github-logo"></i
                            ></a>
                          </li>
                          <li>
                            <a
                              class="tw-w-11 tw-h-101 lh-1 d-inline-flex align-items-center justify-content-center tw-rounded-lg tw-text-xl text-heading hover-bg-main-two-600 hover-text-white tw-transition-3"
                              href="${whatsappUrl}"
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="WhatsApp"
                              ><i class="ph ph-whatsapp-logo"></i
                            ></a>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="col-xl-6 col-lg-6">
                <div
                  id="contact-form"
                  class="footer-three-form"
                  data-aos="fade-up"
                  data-aos-duration="1000"
                  data-aos-delay="300"
                >
                  <form action="#" id="main-contact-form" novalidate>
                    <!-- Honeypot anti-spam field -->
                    <div style="position: absolute; left: -9999px; top: -9999px; opacity: 0; pointer-events: none;" aria-hidden="true">
                      <label for="contact-website">Website</label>
                      <input type="text" name="website" id="contact-website" tabindex="-1" autocomplete="off" />
                    </div>

                    <div class="row">
                      <div class="col-xl-12">
                        <div class="position-relative tw-mb-7">
                          <input
                            type="text"
                            name="firstName"
                            id="contact-first-name"
                            class="form-control bg-transparent shadow-none tw-rounded-lg text-white tw-ps-7 tw-pe-13 tw-placeholder-text-neutral-100 focus-border-main-two-600 tw-h-18 focus-tw-placeholder-text-hidden tw-placeholder-transition-2"
                            placeholder="First Name"
                            required
                          />
                        </div>
                      </div>
                      <div class="col-xl-12">
                        <div class="position-relative tw-mb-7">
                          <input
                            type="email"
                            name="email"
                            id="contact-email"
                            class="form-control bg-transparent shadow-none tw-rounded-lg text-white tw-ps-7 tw-pe-13 tw-placeholder-text-neutral-100 focus-border-main-two-600 tw-h-18 focus-tw-placeholder-text-hidden tw-placeholder-transition-2"
                            placeholder="Email Address"
                            required
                          />
                        </div>
                      </div>
                      <div class="col-xl-12">
                        <div class="position-relative tw-mb-7">
                          <textarea
                            name="message"
                            id="contact-message"
                            class="form-control bg-transparent shadow-none tw-h-196-px tw-rounded-lg text-white tw-ps-7 tw-pe-13 tw-placeholder-text-neutral-100 focus-border-main-two-600 focus-tw-placeholder-text-hidden tw-placeholder-transition-2"
                            placeholder="Message"
                            required
                          ></textarea>
                        </div>
                      </div>
                      <div class="col-xl-12">
                        <div class="contact-button">
                          <button
                            class="tw-hover-btn bg-main-two-600 text-white tw-text-xl fw-bold tw-py-4 tw-px-10 d-inline-flex justify-content-center w-100 hover-text-heading hover-bg-white tw-transition-3 tw-rounded-lg text-uppercase"
                            type="submit"
                            id="contact-submit-btn"
                          >
                            send a message
                          </button>
                        </div>
                        <div id="contact-status" class="contact-status-msg tw-mt-4 text-center" aria-live="polite" style="display: none;"></div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
          <div class="footer-three-border tw-px-18 tw-mb-10">
            <div class="container-fluid gx-0">
              <div class="row">
                <div class="col-xl-12">
                  <div
                    class="footer-three-middile d-flex align-items-center justify-content-between flex-wrap tw-gap-6"
                  >
                    <div
                      data-aos="fade-up"
                      data-aos-duration="1000"
                      data-aos-delay="200"
                    >
                      <h4 class="tw-text-2xl text-white tw-mb-2">
                        Quick Links
                      </h4>
                      <ul class="d-flex tw-gap-2 flex-wrap mb-0 ps-0">
${quickLinksHtml}
                      </ul>
                    </div>
                    <div
                      data-aos="fade-up"
                      data-aos-duration="1000"
                      data-aos-delay="300"
                    >
                      <a
                        class="footer-three-back-to-top tw-w-170 tw-h-170 lh-1 d-inline-flex justify-content-center align-items-center bg-main-two-600 text-white tw-text-3xl rounded-circle"
                        href="/"
                        data-route="/"
                        aria-label="Back to top"
                        ><i class="ph ph-arrow-up"></i
                      ></a>
                    </div>
                    <div
                      class="text-lg-end"
                      data-aos="fade-up"
                      data-aos-duration="1000"
                      data-aos-delay="400"
                    >
                      <img src="${escapeHtml(footerLogo)}" alt="Moiz Studio Logo" style="max-width: ${escapeHtml(footerLogoWidth)};">
                      <p class="tw-text-base text-white-50 tw-mb-1 tw-mt-2">
                        ${escapeHtml(footer.subText || '')}
                      </p>
                      <p class="tw-text-sm text-white-50 mb-0">
                        ${escapeHtml(footer.copyrightText || '© 2026 Moiz Studio. All rights reserved.')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div class="container tw-container-1800-px">
              <div class="row">
                <div class="col-xl-12">
                  <div class="footer-three-bottom">
                    <h5 class="footer-three-bottom-title text-white">
                      ${escapeHtml(footer.bottomBrandTitle || 'Moiz Studio')}
                    </h5>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div>
            <img
              class="position-absolute top-0 start-0 z-n1"
              src="/assets/images/shapes/footer-three-bg-shape.png"
              alt="footer shape"
            />
          </div>
        </section>`;
}

/**
 * Update works-data.js file in assets/js
 */
function renderWorksDataJs(content) {
  const filePath = path.join(ROOT_DIR, 'assets', 'js', 'works-data.js');
  const partners = content.workPage.trustedPartners.map(p => ({
    id: p.id,
    name: p.name,
    src: p.src,
    alt: p.alt
  }));

  const projects = content.projects.map(p => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    description: p.description,
    shortDesc: p.shortDesc,
    image: p.image,
    imageAlt: p.imageAlt || `${p.title} Case Study Preview`,
    industry: p.industry,
    industrySlug: p.industrySlug,
    services: p.services || [],
    tags: p.tags || [],
    url: `/work/${p.slug}`,
    liveUrl: p.liveUrl || '#',
    featured: Boolean(p.featured),
    status: p.status || 'published'
  }));

  const jsContent = `/**
 * Works Data Model - Single Source of Truth
 * Auto-generated by Admin CMS
 */

const WORKS_DATA = {
  industryPartners: ${JSON.stringify(partners, null, 2)},
  projects: ${JSON.stringify(projects, null, 2)}
};

if (typeof window !== "undefined") {
  window.WORKS_DATA = WORKS_DATA;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = WORKS_DATA;
}
`;
  safeWriteFileSync(filePath, jsContent, 'utf8');
}

/**
 * Render sitemap.xml
 */
function renderSitemap(content) {
  const domain = (content.settings.canonicalDomain || 'https://moizstudio.me').replace(/\/+$/, '');
  const now = new Date().toISOString().split('T')[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${domain}/</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${domain}/work</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${domain}/about</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${domain}/services</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${domain}/process</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${domain}/testimonials</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${domain}/contact</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
`;

  const published = content.projects.filter(p => p.status === 'published');
  for (const proj of published) {
    xml += `  <url>
    <loc>${domain}/work/${proj.slug}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
  </url>
`;
  }

  xml += `</urlset>\n`;
  safeWriteFileSync(path.join(ROOT_DIR, 'sitemap.xml'), xml, 'utf8');
}

/**
 * Render individual case study HTML page
 */
function renderCaseStudyPage(project, allProjects, content) {
  const domain = (content.settings.canonicalDomain || 'https://moizstudio.me').replace(/\/+$/, '');
  const slug = project.slug;
  const workDir = path.join(ROOT_DIR, 'work');
  const projectFolder = path.join(workDir, slug);

  try {
    if (!fs.existsSync(projectFolder)) {
      fs.mkdirSync(projectFolder, { recursive: true });
    }
  } catch (e) {}

  // Filter other published projects for Discover More
  const otherProjects = allProjects
    .filter(p => p.slug !== slug && p.status === 'published')
    .slice(0, 3);

  const themeTag = getThemeCss(content.theme);
  const social = content.contactInfo.socialLinks || [];
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${content.contactInfo.whatsappNumber}&text=${encodeURIComponent(content.contactInfo.whatsappDefaultMessage || "Hi Abdul Moiz, I'd like to discuss my project.").replace(/'/g, '%27')}`;

  // Gallery items markup
  let gallerySlides = '';
  if (project.gallery && project.gallery.length > 0) {
    for (const img of project.gallery) {
      gallerySlides += `
                  <div class="swiper-slide case-study-visual-slide">
                    <div class="case-study-visual-card">
                      <img
                        class="case-study-visual-img"
                        src="${img.src}"
                        alt="${escapeHtml(img.alt || project.title)}"
                        loading="lazy"
                      />
                    </div>
                  </div>`;
    }
  } else if (project.image) {
    gallerySlides = `
                  <div class="swiper-slide case-study-visual-slide">
                    <div class="case-study-visual-card">
                      <img
                        class="case-study-visual-img"
                        src="${project.image}"
                        alt="${escapeHtml(project.title)}"
                        loading="lazy"
                      />
                    </div>
                  </div>`;
  }

  // Discover more cards markup
  let moreProjectsCards = '';
  for (const more of otherProjects) {
    moreProjectsCards += `
                <div class="col-lg-4 col-md-6" data-aos="fade-up" data-aos-duration="1000">
                  <div class="portfolio-three-item tw-rounded-lg h-100 d-flex flex-column justify-content-between p-4" style="background: #f5f5f5; box-shadow: 0 4px 4px 0 rgba(0, 0, 0, 0.25), -4px -4px 0 0 rgba(255, 255, 255, 0.25);">
                    <div>
                      <span class="text-main-two-600 text-uppercase fw-bold tw-text-xs tw-letter-spacing-2 d-block tw-mb-2">
                        ${escapeHtml(more.breadcrumb || 'WIX STUDIO CASE STUDY')}
                      </span>
                      <h3 class="tw-text-xl fw-medium tw-mb-3">
                        <a href="/work/${more.slug}" class="text-heading hover-text-main-two-600">${escapeHtml(more.title)}</a>
                      </h3>
                      <p class="tw-text-sm text-neutral-600 tw-mb-4" style="line-height: 1.6;">
                        ${escapeHtml(more.shortDesc || more.description)}
                      </p>
                    </div>
                    <div>
                      <a href="/work/${more.slug}" class="d-block cursor-hide tw-rounded-lg overflow-hidden tw-mb-4" style="box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                        <img class="w-100 tw-rounded-lg tw-transition-3 hover-scale-105" src="${more.image}" alt="${escapeHtml(more.title)}" style="aspect-ratio: 16/10; object-fit: cover;" />
                      </a>
                      <a class="fw-bold text-heading hover-text-main-two-600 tw-text-xs text-uppercase d-inline-flex align-items-center" href="/work/${more.slug}">
                        VIEW CASE STUDY <i class="ph-bold ph-arrow-right tw-ms-1"></i>
                      </a>
                    </div>
                  </div>
                </div>`;
  }

  const metaTitle = (project.seo && project.seo.metaTitle) ? project.seo.metaTitle : `${project.title} | ${project.categorySubtitle || 'Wix Studio Website Design'} | Abdul Moiz Portfolio`;
  const metaDesc = (project.seo && project.seo.metaDescription) ? project.seo.metaDescription : project.description;
  const ogImg = (project.seo && project.seo.ogImage) ? project.seo.ogImage : project.image;

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(metaTitle)}</title>
    <meta name="description" content="${escapeHtml(metaDesc)}" />
    <link rel="canonical" href="${domain}/work/${slug}" />

    <!-- Open Graph -->
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${domain}/work/${slug}" />
    <meta property="og:title" content="${escapeHtml(metaTitle)}" />
    <meta property="og:description" content="${escapeHtml(metaDesc)}" />
    <meta property="og:image" content="${ogImg}" />

    <!-- Google Analytics (GA4) -->
    <script>
      window.GA_MEASUREMENT_ID = '${content.settings.googleAnalyticsId || 'G-XXXXXXXXXX'}';
      if (window.GA_MEASUREMENT_ID && window.GA_MEASUREMENT_ID !== 'G-XXXXXXXXXX') {
        var gaScript = document.createElement('script');
        gaScript.async = true;
        gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + window.GA_MEASUREMENT_ID;
        document.head.appendChild(gaScript);
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', window.GA_MEASUREMENT_ID);
      }
    </script>

    <!-- Favicon -->
    <link rel="icon" href="${content.settings.favicon}" type="image/png" />
    <link rel="apple-touch-icon" href="${content.settings.favicon}" />

    <!-- Google Fonts: Instrument Sans & Phudu -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=Phudu:wght@300..900&display=swap" />

    <!-- CSS files -->
    <link rel="stylesheet" href="/assets/css/bootstrap.min.css" />
    <link rel="stylesheet" href="/assets/css/swiper-bundle.min.css" />
    <link rel="stylesheet" href="/assets/css/magnific-popup.css" />
    <link rel="stylesheet" href="/assets/css/aos.css" />
    <link rel="stylesheet" href="/assets/css/main.css?v=20261018" />
    <link rel="stylesheet" href="/assets/css/work-page.css?v=20261018" />

    ${themeTag}
  </head>
  <body class="tw-magic-cursor position-relative">
    <div class="cursor"></div>
    <div class="cursor-follower"></div>

    <!-- Offcanvas Mobile Menu -->
    <div class="tw-offcanvas-2-area p-relative">
      <div class="tw-offcanvas-2-bg is-left left-box"></div>
      <div class="tw-offcanvas-2-bg is-right right-box d-none d-md-block"></div>
      <div class="tw-offcanvas-2-wrapper">
        <div class="tw-offcanvas-2-left left-box">
          <div class="tw-offcanvas-2-left-wrap d-flex justify-content-between align-items-center">
            <div class="twoffcanvas__logo">
                <a class="logo-1" href="/" data-route="/">
                  <img src="${(content.header?.offcanvasLogo || '/assets/images/thumbs/final-logo-footer.png')}" alt="${escapeHtml(content.header?.logoAlt || content.settings.siteTitle)}" style="max-width: ${escapeHtml(content.header?.logoMaxWidth || '230px')};">
              </a>
            </div>
            <div class="tw-offcanvas-2-close d-md-none text-end">
              <button class="tw-offcanvas-2-close-btn" aria-label="Close navigation">
                <span class="text"><span class="text-white">close</span></span>
                <span class="d-inline-block">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="32.621" height="1.00918" transform="matrix(0.704882 0.709325 -0.704882 0.709325 1.0061 0)" fill="currentcolor" />
                    <rect width="32.621" height="1.00918" transform="matrix(0.704882 -0.709325 0.704882 0.709325 0 23.2842)" fill="currentcolor" />
                  </svg>
                </span>
              </button>
            </div>
          </div>
          <div class="tw-offcanvas-mobile-social tw-my-6">
            <ul class="d-flex align-items-center tw-gap-2 mb-0 ps-0">
              ${social.filter(s => s.visible).map(s => `
              <li>
                <a class="tw-w-11 tw-h-101 lh-1 d-inline-flex align-items-center justify-content-center tw-rounded-lg tw-text-xl text-heading bg-white hover-bg-main-two-600 hover-text-white tw-transition-3" href="${s.url}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(s.name)}"><i class="${s.icon}"></i></a>
              </li>`).join('')}
            </ul>
          </div>
          <div class="tw-main-menu-mobile menu-hover-active">
            <nav class="main-menu">
              <ul class="d-flex flex-column align-items-start tw-gap-4 mb-0 ps-0">
${generateMobileMenuUlHtml(content.header, '/work')}
              </ul>
            </nav>
          </div>
        </div>
        <div class="tw-offcanvas-2-right right-box d-none d-md-block p-relative">
          <div class="tw-offcanvas-2-close text-end">
            <button class="tw-offcanvas-2-close-btn" aria-label="Close">
              <span class="text"><span>close</span></span>
            </button>
          </div>
          <div class="tw-offcanvas-2-right-inner d-flex flex-column justify-content-between h-100">
            <div class="twoffcanvas__contact-info">
              <div class="twoffcanvas__contact-title"><p class="twoffcanvas__contact-heading text-white mb-0">Contact us</p></div>
              <ul>
                <li><span class="text-main-two-600 tw-text-xl"><i class="ph ph-map-pin-line"></i></span><span class="text-white">${escapeHtml(content.contactInfo.location)}</span></li>
                <li><span class="text-main-two-600 tw-text-xl"><i class="ph ph-envelope"></i></span><a class="text-white" href="mailto:${escapeHtml(content.contactInfo.email)}">${escapeHtml(content.contactInfo.email)}</a></li>
                <li><span class="text-main-two-600 tw-text-xl"><i class="ph ph-phone-call"></i></span><a class="text-white" href="tel:${escapeHtml(content.contactInfo.phone)}">${escapeHtml(content.contactInfo.phone)}</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

${generateHeaderHtml(content.header, '/work')}

    <div id="smooth-wrapper">
      <div id="smooth-content">
        <main>
          <!-- 1. Hero -->
          <section class="project-hero-area position-relative z-1">
            <div class="container tw-container-1800-px">
              <div class="row align-items-end justify-content-between g-4">
                <div class="col-xl-8 col-lg-8">
                  <div class="project-hero-breadcrumb" data-aos="fade-up" data-aos-duration="800">
                    <span class="project-breadcrumb-badge text-main-two-600 text-uppercase">
                      <a href="/work" class="hover-text-main-two-600 text-neutral-500">WORK</a>
                      <span>/</span>
                      <span>${escapeHtml(project.breadcrumb || 'WIX STUDIO CASE STUDY')}</span>
                    </span>
                  </div>
                  <h1 class="project-hero-title text-heading" data-aos="fade-up" data-aos-duration="1000">
                    ${escapeHtml(project.title)}
                  </h1>
                  <p class="tw-text-base tw-text-md-xl text-neutral-600 tw-mb-0" style="max-width: 850px;" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200">
                    ${escapeHtml(project.heroIntro || project.description)}
                  </p>
                </div>
                ${project.liveUrl ? `
                <div class="col-xl-4 col-lg-4 text-lg-end" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="300">
                  <a class="tw-hover-btn bg-main-two-600 text-white fw-bold tw-py-4 tw-px-8 d-inline-flex align-items-center tw-gap-2 hover-text-white text-uppercase tw-rounded-md" href="${project.liveUrl}" target="_blank" rel="noopener noreferrer">
                    <span>VISIT LIVE SITE</span>
                    <i class="ph-bold ph-arrow-up-right tw-text-lg"></i>
                    <span class="tw-hover-btn-circle-dot bg-black"></span>
                  </a>
                </div>` : ''}
              </div>

              <!-- 2. Meta boxes -->
              <div class="row g-3 g-lg-4 tw-mt-8" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="300">
                <div class="col-6 col-lg-3">
                  <div class="tw-rounded-lg p-3 p-md-4 h-100" style="background: #f5f5f5; box-shadow: 0 4px 4px 0 rgba(0, 0, 0, 0.15), -2px -2px 0 0 rgba(255, 255, 255, 0.5);">
                    <span class="text-main-two-600 text-uppercase fw-bold tw-text-xs tw-letter-spacing-2 d-block tw-mb-2">Client</span>
                    <h2 class="tw-text-base tw-text-md-lg fw-medium text-heading mb-0">${escapeHtml((project.metaBoxes && project.metaBoxes.client) || 'CLIENT')}</h2>
                  </div>
                </div>
                <div class="col-6 col-lg-3">
                  <div class="tw-rounded-lg p-3 p-md-4 h-100" style="background: #f5f5f5; box-shadow: 0 4px 4px 0 rgba(0, 0, 0, 0.15), -2px -2px 0 0 rgba(255, 255, 255, 0.5);">
                    <span class="text-main-two-600 text-uppercase fw-bold tw-text-xs tw-letter-spacing-2 d-block tw-mb-2">Industry</span>
                    <h2 class="tw-text-base tw-text-md-lg fw-medium text-heading mb-0">${escapeHtml((project.metaBoxes && project.metaBoxes.industry) || project.industry || 'INDUSTRY')}</h2>
                  </div>
                </div>
                <div class="col-6 col-lg-3">
                  <div class="tw-rounded-lg p-3 p-md-4 h-100" style="background: #f5f5f5; box-shadow: 0 4px 4px 0 rgba(0, 0, 0, 0.15), -2px -2px 0 0 rgba(255, 255, 255, 0.5);">
                    <span class="text-main-two-600 text-uppercase fw-bold tw-text-xs tw-letter-spacing-2 d-block tw-mb-2">Platform</span>
                    <h2 class="tw-text-base tw-text-md-lg fw-medium text-heading mb-0">${escapeHtml((project.metaBoxes && project.metaBoxes.platform) || 'WIX STUDIO')}</h2>
                  </div>
                </div>
                <div class="col-6 col-lg-3">
                  <div class="tw-rounded-lg p-3 p-md-4 h-100" style="background: #f5f5f5; box-shadow: 0 4px 4px 0 rgba(0, 0, 0, 0.15), -2px -2px 0 0 rgba(255, 255, 255, 0.5);">
                    <span class="text-main-two-600 text-uppercase fw-bold tw-text-xs tw-letter-spacing-2 d-block tw-mb-2">Services</span>
                    <h2 class="tw-text-base tw-text-md-lg fw-medium text-heading mb-0">${escapeHtml((project.metaBoxes && project.metaBoxes.services) || 'DEVELOPMENT')}</h2>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- 3, 4, 5. Challenge, Solution, Outcome -->
          <section class="case-study-details-area position-relative z-1">
            <div class="container tw-container-1800-px">
              <div class="row g-4">
                <div class="col-lg-4 col-md-6" data-aos="fade-up" data-aos-duration="1000">
                  <div class="tw-rounded-lg p-4 p-md-5 h-100 d-flex flex-column justify-content-between" style="background: #f5f5f5; box-shadow: 0 4px 4px 0 rgba(0, 0, 0, 0.25), -4px -4px 0 0 rgba(255, 255, 255, 0.25);">
                    <div>
                      <span class="text-main-two-600 text-uppercase fw-bold tw-text-xs tw-letter-spacing-2 d-block tw-mb-2">${escapeHtml((project.challenge && project.challenge.num) || '01 / REQUIREMENT')}</span>
                      <h2 class="project-card-heading text-heading tw-mb-3">${escapeHtml((project.challenge && project.challenge.title) || 'THE CHALLENGE')}</h2>
                      <p class="tw-text-base text-neutral-600 mb-0">${escapeHtml((project.challenge && project.challenge.desc) || '')}</p>
                    </div>
                  </div>
                </div>
                <div class="col-lg-4 col-md-6" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200">
                  <div class="tw-rounded-lg p-4 p-md-5 h-100 d-flex flex-column justify-content-between" style="background: #f5f5f5; box-shadow: 0 4px 4px 0 rgba(0, 0, 0, 0.25), -4px -4px 0 0 rgba(255, 255, 255, 0.25);">
                    <div>
                      <span class="text-main-two-600 text-uppercase fw-bold tw-text-xs tw-letter-spacing-2 d-block tw-mb-2">${escapeHtml((project.solution && project.solution.num) || '02 / APPROACH')}</span>
                      <h2 class="project-card-heading text-heading tw-mb-3">${escapeHtml((project.solution && project.solution.title) || 'THE SOLUTION')}</h2>
                      <p class="tw-text-base text-neutral-600 mb-0">${escapeHtml((project.solution && project.solution.desc) || '')}</p>
                    </div>
                  </div>
                </div>
                <div class="col-lg-4 col-md-12" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="400">
                  <div class="tw-rounded-lg p-4 p-md-5 h-100 d-flex flex-column justify-content-between" style="background: #f5f5f5; box-shadow: 0 4px 4px 0 rgba(0, 0, 0, 0.25), -4px -4px 0 0 rgba(255, 255, 255, 0.25);">
                    <div>
                      <span class="text-main-two-600 text-uppercase fw-bold tw-text-xs tw-letter-spacing-2 d-block tw-mb-2">${escapeHtml((project.outcome && project.outcome.num) || '03 / DELIVERABLE')}</span>
                      <h2 class="project-card-heading text-heading tw-mb-3">${escapeHtml((project.outcome && project.outcome.title) || 'THE OUTCOME')}</h2>
                      <p class="tw-text-base text-neutral-600 mb-0">${escapeHtml((project.outcome && project.outcome.desc) || '')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- 6. Gallery Showcase -->
          <section class="project-visuals-area position-relative z-1">
            <div class="container tw-container-1800-px">
              <div class="text-center tw-mb-8" data-aos="fade-up" data-aos-duration="1000">
                <span class="text-main-two-600 text-uppercase fw-bold tw-text-sm tw-letter-spacing-2 d-block tw-mb-2">CASE STUDY SHOWCASE</span>
                <h2 class="project-section-title text-heading">PROJECT VISUALS</h2>
              </div>
              <div class="case-study-visuals-slider swiper" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200">
                <div class="swiper-wrapper">
                  ${gallerySlides}
                </div>
                <div class="visuals-slider-controls">
                  <button class="visuals-slider-btn visuals-slider-prev" aria-label="Previous Visual"><i class="ph ph-arrow-left"></i></button>
                  <div class="visuals-slider-pagination"></div>
                  <button class="visuals-slider-btn visuals-slider-next" aria-label="Next Visual"><i class="ph ph-arrow-right"></i></button>
                </div>
              </div>
            </div>
          </section>

          ${project.testimonial && project.testimonial.quote ? `
          <!-- 7. Client Testimonial -->
          <section class="case-study-testimonial-area position-relative z-1">
            <div class="container tw-container-1800-px">
              <div class="row justify-content-center">
                <div class="col-xl-10 col-lg-11" data-aos="fade-up" data-aos-duration="1000">
                  <div class="testimonial-three-wrapper tw-rounded-lg p-4 p-md-5" style="background: #f5f5f5; box-shadow: 0 4px 4px 0 rgba(0, 0, 0, 0.25), -4px -4px 0 0 rgba(255, 255, 255, 0.25);">
                    <div class="d-flex align-items-center justify-content-between tw-mb-6">
                      <div><span><img src="/assets/images/icons/testimonial-three-icon.svg" alt="Testimonial icon" /></span></div>
                      <span class="text-main-two-600 text-uppercase fw-bold tw-text-xs tw-letter-spacing-2">CLIENT TESTIMONIAL</span>
                    </div>
                    <div class="tw-mb-6">
                      <p class="testimonial-three-paragraph text-heading tw-text-xl fw-medium mb-0">"${escapeHtml(project.testimonial.quote)}"</p>
                    </div>
                    <div class="tw-pt-4 border-top">
                      <h3 class="tw-text-lg fw-medium tw-mb-1 text-heading">${escapeHtml(project.testimonial.author)}</h3>
                      <p class="tw-text-sm text-neutral-600 mb-0">${escapeHtml(project.testimonial.role)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>` : ''}

          <!-- 8. Discover More Projects -->
          <section class="case-study-more-area position-relative z-1">
            <div class="container tw-container-1800-px">
              <div class="text-center tw-mb-10" data-aos="fade-up" data-aos-duration="1000">
                <span class="text-main-two-600 text-uppercase fw-bold tw-text-sm tw-letter-spacing-2 d-block tw-mb-2">DISCOVER MORE</span>
                <h2 class="project-section-title text-heading">MORE SELECTED PROJECTS</h2>
              </div>
              <div class="row g-4 justify-content-center">
                ${moreProjectsCards}
              </div>
            </div>
          </section>
        </main>

${generateFooterHtml(content.footer, content.contactInfo)}
      </div>
    </div>

    <!-- Pinned WhatsApp Floating Button -->
    <a
      href="${whatsappUrl}"
      class="whatsapp-float-btn"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Abdul Moiz"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="currentColor">
        <path d="M16.002 2C8.28 2 2.002 8.278 2.002 16c0 2.656.744 5.234 2.158 7.466L2 30l6.732-2.126A13.924 13.924 0 0 0 16.002 30c7.722 0 14-6.278 14-14s-6.278-14-14-14zm0 25.642c-2.316 0-4.582-.628-6.554-1.814l-.47-.282-4.364 1.378 1.4-4.22-.308-.49A11.584 11.584 0 0 1 4.364 16c0-6.416 5.222-11.638 11.638-11.638s11.638 5.222 11.638 11.638-5.222 11.642-11.638 11.642zm6.384-8.73c-.35-.176-2.072-1.022-2.394-1.14-.322-.116-.556-.176-.79.176-.234.35-.904 1.14-1.11 1.374-.204.234-.41.264-.76.088s-1.482-.546-2.822-1.742c-1.044-.93-1.75-2.08-1.954-2.43-.204-.35-.022-.54.152-.714.158-.156.35-.41.526-.614.174-.204.234-.35.35-.584.118-.234.06-.438-.03-.614s-.79-1.9-1.082-2.602c-.284-.684-.572-.59-.79-.602l-.672-.012c-.234 0-.614.088-.936.438s-1.228 1.2-1.228 2.924c0 1.726 1.258 3.392 1.434 3.626.174.234 2.474 3.778 5.994 5.296.838.362 1.492.578 2.002.74.842.268 1.608.23 2.214.14.676-.1 2.072-.848 2.364-1.666.292-.818.292-1.52.204-1.666-.088-.146-.322-.234-.672-.41z"/>
      </svg>
    </a>

    <!-- Jquery js -->
    <script src="/assets/js/jquery-3.7.1.min.js"></script>
    <!-- phosphor Js -->
    <script src="/assets/js/phosphor-icon.js"></script>
    <!-- Bootstrap Bundle Js -->
    <script src="/assets/js/boostrap.bundle.min.js"></script>
    <!-- aos -->
    <script src="/assets/js/aos.js"></script>
    <!-- magnific popup js -->
    <script src="/assets/js/magnific-popup.min.js"></script>
    <!-- marquee -->
    <script src="/assets/js/jquery.marquee.min.js"></script>
    <!-- counterup js -->
    <script src="/assets/js/purecounter.js"></script>
    <!-- swiper bundle js -->
    <script src="/assets/js/swiper-bundle.min.js"></script>

    <!-- gsap js -->
    <script src="/assets/js/gsap/gsap.js"></script>
    <!-- Scroll plugin -->
    <script src="/assets/js/gsap/gsap-scroll-to-plugin.js"></script>
    <!-- Scroll smoother -->
    <script src="/assets/js/gsap/gsap-scroll-smoother.js"></script>
    <!-- Scroll Trigger -->
    <script src="/assets/js/gsap/gsap-scroll-trigger.js"></script>
    <!-- split text -->
    <script src="/assets/js/gsap/gsap-split-text.js"></script>
    <!-- chroma js -->
    <script src="/assets/js/gsap/chroma.min.js"></script>

    <!-- custom GSAP & Sliders -->
    <script src="/assets/js/slider-active.js?v=20261019-1"></script>
    <script src="/assets/js/custom-gsap.js?v=20261019-1"></script>
    <!-- main js -->
    <script src="/assets/js/main.js"></script>
    <!-- cursor js -->
    <script src="/assets/js/tw-cursor.js"></script>
    <!-- contact form automation js -->
    <script src="/assets/js/contact.js"></script>
    <!-- dynamic cms runtime sync -->
    <script src="/assets/js/cms-sync.js"></script>
  </body>
</html>`;

  safeWriteFileSync(path.join(workDir, `${slug}.html`), html, 'utf8');
  safeWriteFileSync(path.join(projectFolder, 'index.html'), html, 'utf8');
}

/**
 * Delete a case study page
 */
function deleteCaseStudyPage(slug) {
  const file1 = path.join(ROOT_DIR, 'work', `${slug}.html`);
  const folder = path.join(ROOT_DIR, 'work', slug);

  if (fs.existsSync(file1)) {
    try { fs.unlinkSync(file1); } catch (e) {}
  }
  if (fs.existsSync(folder)) {
    try { fs.rmSync(folder, { recursive: true, force: true }); } catch (e) {}
  }
}

/**
 * Render all pages and synchronizes the entire site
 */
function renderAll(content) {
  try {
    renderWorksDataJs(content);
    renderSitemap(content);

    // Render each project case study
    const published = content.projects.filter(p => p.status === 'published');
    for (const proj of published) {
      renderCaseStudyPage(proj, content.projects, content);
    }

    // Clean up any deleted projects
    const allSlugs = new Set(content.projects.map(p => p.slug));
    const workFiles = fs.readdirSync(path.join(ROOT_DIR, 'work'));
    for (const file of workFiles) {
      if (file.endsWith('.html') && file !== 'index.html') {
        const fileSlug = file.replace(/\.html$/, '');
        if (!allSlugs.has(fileSlug)) {
          deleteCaseStudyPage(fileSlug);
        }
      }
    }

    renderIndexHtml(content);
    renderWorkHtml(content);
    console.log('[Renderer] Synchronized case study pages, index.html, work.html, works-data.js, and sitemap.xml successfully.');
  } catch (err) {
    console.error('[Renderer Error]', err);
    throw err;
  }
}


/**
 * Synchronize index.html directly on disk
 */
function renderIndexHtml(content) {
  const filePath = path.join(ROOT_DIR, 'index.html');
  if (!fs.existsSync(filePath)) return;
  let html = fs.readFileSync(filePath, 'utf8');

  // 1. Services
  if (Array.isArray(content.services) && content.services.length) {
    const sortedServices = [...content.services].sort((a, b) => (a.order || 0) - (b.order || 0));
    const servicesInnerHtml = sortedServices.map((s, idx) => {
      const num = s.number || String(idx + 1).padStart(2, '0');
      const delay = 200 + ((idx % 4) * 100);
      const link = s.link || '#contact';
      const priceHtml = (s.showPrice && s.price) ? `
        <div class="tw-mb-3">
          <span class="tw-text-sm text-neutral-400">${escapeHtml(s.priceStartingFrom || 'Starting from')} </span>
          <span class="tw-text-lg fw-bold text-main-two-600">${escapeHtml(s.price)}</span>
        </div>` : '';

      const bulletsHtml = (Array.isArray(s.bullets) && s.bullets.length) ? `
        <div class="portfolio-list portfolio-two-list">
          <ul class="d-flex tw-gap-205 flex-wrap">
            ${s.bullets.map(b => `
              <li>
                <span class="service-tag text-uppercase fw-medium position-relative z-1 cursor-default">${escapeHtml(b)}</span>
              </li>
            `).join('\n')}
          </ul>
        </div>` : '';

      return `
        <div class="service-three-single" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="${delay}">
          <div class="service-three-item">
            <div class="service-three-content">
              <div class="tw-mb-4">
                <span class="service-three-number text-white tw-text-xl d-inline-flex align-items-center tw-gap-3 lh-1 tw-transition-3">
                  ${escapeHtml(num)}
                  <img class="tw-transition-3" src="assets/images/icons/service-three-arrow.svg" alt="arrow" />
                </span>
              </div>
              <div>
                <h2 class="service-three-title tw-text-10 text-white tw-mb-3">
                  ${escapeHtml(s.title)}
                </h2>
                <p class="text-neutral-400 tw-text-base tw-mb-4">
                  ${escapeHtml(s.description)}
                </p>
                ${priceHtml}
                ${bulletsHtml}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('\n');

    const servicesSectionHtml = `        <section id="services" class="service-three-area bg-black pt-120 tw-pb-15">
          <div class="container tw-container-1800-px">
            <div class="row">
              <div class="col-12">
                <div class="service-three-wrapper">
${servicesInnerHtml}
                </div>
              </div>
            </div>
          </div>
        </section>`;

    html = html.replace(/<section id="services"[\s\S]*?<\/section>/, servicesSectionHtml);
  }

  // 2. Testimonials
  if (Array.isArray(content.testimonials) && content.testimonials.length) {
    const visible = content.testimonials
      .filter(t => t.visible !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    let renderList = [...visible];
    if (renderList.length > 0 && renderList.length < 4) {
      while (renderList.length < 6) {
        renderList = renderList.concat(visible);
      }
    }

    const testimonialsInnerHtml = renderList.map(t => `
      <div class="swiper-slide">
        <div class="testimonial-three-wrapper tw-rounded-lg h-100 p-4 d-flex flex-column justify-content-between">
          <div class="testimonial-three-content w-100">
            <div class="d-flex align-items-center justify-content-between tw-mb-6">
              <div>
                <span><img src="assets/images/icons/testimonial-three-icon.svg" alt="icon" /></span>
              </div>
            </div>
            <div class="tw-mb-6">
              <p class="testimonial-three-paragraph text-heading tw-text-lg fw-medium">
                "${escapeHtml(t.quote)}"
              </p>
            </div>
          </div>
          <div class="tw-pt-4 border-top">
            <h2 class="tw-text-xl fw-medium tw-mb-1">${escapeHtml(t.author || t.person || '')}</h2>
            <p class="tw-text-base text-neutral-600 mb-0">${escapeHtml(t.role || t.company || t.subLabel || '')}</p>
          </div>
        </div>
      </div>
    `).join('\n');

    html = html.replace(
      /(<div class="swiper testimonial-three-active">\s*<div class="swiper-wrapper">)[\s\S]*?(<\/div>\s*<\/div>\s*<!-- Navigation arrows below boxes -->)/,
      `$1\n${testimonialsInnerHtml}\n$2`
    );
  }

  // 3. Platforms
  if (Array.isArray(content.platforms) && content.platforms.length) {
    const sortedPlatforms = [...content.platforms].sort((a, b) => (a.order || 0) - (b.order || 0));
    const platformsInnerHtml = sortedPlatforms.map((p, idx) => {
      const delay = 200 + ((idx % 4) * 50);
      const rawImg = p.src || p.logoUrl || p.image || p.logo || '';
      const imgUrl = rawImg ? (rawImg.startsWith('/') || rawImg.startsWith('http') ? rawImg : ('/' + rawImg)) : '';
      const name = p.name || p.alt || 'Platform Logo';
      const contentImg = `<img src="${imgUrl}" alt="${escapeHtml(name)}">`;
      const inner = p.link ? `<a href="${p.link}" target="_blank" rel="noopener noreferrer">${contentImg}</a>` : contentImg;
      return `
        <div class="col-xl-3 col-lg-3 col-md-4 col-sm-6 col-6">
          <div class="brand-item brand-three-item position-relative z-1 tw-mb-1 d-flex align-items-center justify-content-center text-center" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="${delay}">
            ${inner}
          </div>
        </div>
      `;
    }).join('\n');

    const platformsSectionHtml = `        <section class="brand-three-area brand-two-area pb-120 @@brandipClass">
          <div class="container tw-container-1800-px">
            <div class="row">
              <div class="col-xl-12">
                <div class="text-center tw-mb-15">
                  <h2 class="brand-three-title tw-text-xl tw-char-animation">
                    PLATFORMS & CORE EXPERTISE
                  </h2>
                </div>
              </div>
            </div>
            <div class="row gx-3 brand-expertise-row">
${platformsInnerHtml}
            </div>
          </div>
        </section>`;

    html = html.replace(/<section class="brand-three-area[\s\S]*?<\/section>/, platformsSectionHtml);
  }

  // 4. Process Steps (Interactive Curved Flow)
  if (Array.isArray(content.processSteps) && content.processSteps.length) {
    const sortedSteps = [...content.processSteps].sort((a, b) => (a.order || 0) - (b.order || 0));

    const stepIcons = [
      // Step 1: DISCOVER
      `<svg class="two26-icon-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="20" r="14" stroke="#FF5A1F" stroke-width="2.5" fill="#FFFFFF"/>
        <path d="M20 34h8M21 38h6" stroke="#FF5A1F" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M21 20a3 3 0 1 1 6 0c0 3-3 4-3 7" stroke="#FF5A1F" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="24" cy="30" r="1" fill="#FF5A1F"/>
        <path d="M12 8l-2-2M36 8l2-2M6 20H4M44 20h-2" stroke="#FF5A1F" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      // Step 2: PLAN
      `<svg class="two26-icon-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="8" y="10" width="32" height="28" rx="6" stroke="#FF5A1F" stroke-width="2.5" fill="#FFFFFF"/>
        <line x1="14" y1="18" x2="26" y2="18" stroke="#FF5A1F" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="14" y1="24" x2="34" y2="24" stroke="#FF5A1F" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 3"/>
        <line x1="14" y1="30" x2="28" y2="30" stroke="#FF5A1F" stroke-width="2" stroke-linecap="round"/>
        <circle cx="34" cy="18" r="3" fill="#FF5A1F"/>
      </svg>`,
      // Step 3: DESIGN
      `<svg class="two26-icon-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="8" width="36" height="30" rx="6" stroke="#FF5A1F" stroke-width="2.5" fill="#FFFFFF"/>
        <line x1="6" y1="17" x2="42" y2="17" stroke="#FF5A1F" stroke-width="1.8"/>
        <circle cx="12" cy="12.5" r="1.5" fill="#FF5A1F"/>
        <circle cx="17" cy="12.5" r="1.5" fill="#FF5A1F"/>
        <circle cx="22" cy="12.5" r="1.5" fill="#FF5A1F"/>
        <path d="M20 28l4-4 8 8M28 22l6 6" stroke="#FF5A1F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
      // Step 4: DEVELOP
      `<svg class="two26-icon-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="8" width="36" height="32" rx="6" stroke="#FF5A1F" stroke-width="2.5" fill="#FFFFFF"/>
        <path d="M15 20l-4 4 4 4M25 20l4 4-4 4M21 18l-2 12" stroke="#FF5A1F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="34" cy="24" r="2.5" fill="#FF5A1F"/>
      </svg>`,
      // Step 5: OPTIMIZE
      `<svg class="two26-icon-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 32a16 16 0 1 1 28 0" stroke="#FF5A1F" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M24 24l7-7" stroke="#FF5A1F" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="3" fill="#FF5A1F"/>
        <path d="M24 8v3M10 20h3M35 20h3" stroke="#FF5A1F" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      // Step 6: LAUNCH
      `<svg class="two26-icon-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 6c-6 3-10 10-10 18l4 4 6-2 6 2 4-4c0-8-4-15-10-18z" stroke="#FF5A1F" stroke-width="2.5" stroke-linejoin="round" fill="#FFFFFF"/>
        <circle cx="24" cy="18" r="3" stroke="#FF5A1F" stroke-width="2" fill="#FFFFFF"/>
        <path d="M14 24l-6 4 3 4 5-2M34 24l6 4-3 4-5-2M24 32v10M20 37l4 5 4-5" stroke="#FF5A1F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    ];

    const desktopStepsHtml = sortedSteps.map((st, idx) => `
      <div class="two26-step-node two26-step-${idx + 1}" data-step="${idx + 1}">
        <div class="two26-step-header">
          <span class="two26-step-num">${escapeHtml(st.num || st.stepNumber || String(idx + 1).padStart(2, '0'))}</span>
          <h3 class="two26-step-title">${escapeHtml(st.title)}</h3>
          <div class="two26-step-icon">
            ${stepIcons[idx % stepIcons.length]}
          </div>
        </div>
        <div class="two26-pill-wrap">
          <div class="two26-pill">
            <p class="two26-pill-desc">${escapeHtml(st.desc || st.description || '')}</p>
          </div>
        </div>
      </div>
    `).join('\n');

    const mobileStepsHtml = sortedSteps.map((st, idx) => `
      <div class="two26-step-node two26-mobile-step-${idx + 1}" data-step="${idx + 1}">
        <div class="two26-step-header">
          <span class="two26-step-num">${escapeHtml(st.num || st.stepNumber || String(idx + 1).padStart(2, '0'))}</span>
          <h3 class="two26-step-title">${escapeHtml(st.title)}</h3>
          <div class="two26-step-icon">
            ${stepIcons[idx % stepIcons.length]}
          </div>
        </div>
        <div class="two26-pill-wrap">
          <div class="two26-pill">
            <p class="two26-pill-desc">${escapeHtml(st.desc || st.description || '')}</p>
          </div>
        </div>
      </div>
    `).join('\n');

    html = html.replace(/(<div class="two26-steps-desktop">)[\s\S]*?(<\/div><!-- \/two26-steps-desktop -->)/, `$1\n${desktopStepsHtml}\n$2`);
    html = html.replace(/(<div class="two26-steps-mobile">)[\s\S]*?(<\/div><!-- \/two26-steps-mobile -->)/, `$1\n${mobileStepsHtml}\n$2`);
  }

  // 5. WhatsApp & Contact links
  if (content.contactInfo && content.contactInfo.whatsappNumber) {
    const num = content.contactInfo.whatsappNumber;
    const msg = encodeURIComponent(content.contactInfo.whatsappDefaultMessage || "Hi Abdul Moiz, I'd like to discuss my project.").replace(/'/g, '%27');
    const targetUrl = `https://api.whatsapp.com/send?phone=${num}&text=${msg}`;
    html = html.replace(/https:\/\/api\.whatsapp\.com\/send\?phone=[^"\s]+/g, targetUrl);
  }

  // 6. Theme CSS
  const themeCss = getThemeCss(content.theme);
  if (html.includes('<style id="dynamic-theme-vars">')) {
    html = html.replace(/<style id="dynamic-theme-vars">[\s\S]*?<\/style>/, themeCss);
  } else {
    html = html.replace('</head>', `${themeCss}\n</head>`);
  }

  // 7. Header (Desktop & Mobile)
  if (content.header) {
    const headerHtml = generateHeaderHtml(content.header, '/');
    html = html.replace(/<header[\s\S]*?<\/header>/, headerHtml);

    // Mobile menu inside offcanvas
    const mobileMenuUl = generateMobileMenuUlHtml(content.header, '/');
    html = html.replace(
      /(<div class="tw-main-menu-mobile menu-hover-active">\s*<nav class="main-menu">\s*<ul[^>]*>)[\s\S]*?(<\/ul>\s*<\/nav>\s*<\/div>)/,
      `$1\n${mobileMenuUl}\n            </ul>\n          </nav>\n        </div>`
    );

    // Mobile offcanvas logo (white logo for dark drawer)
    const oLogo = content.header?.offcanvasLogo || '/assets/images/thumbs/final-logo-footer.png';
    html = html.replace(
      /(<div class="twoffcanvas__logo">\s*<a[^>]*>\s*<img[^>]*src=")[^"]*("[^>]*alt=")[^"]*("[^>]*style="[^"]*max-width:\s*)[^;"]*(;?[^"]*"\s*>\s*<\/a>\s*<\/div>)/,
      `$1${escapeHtml(oLogo)}$2${escapeHtml(content.header?.logoAlt || 'Moiz Studio Logo')}$3${escapeHtml(content.header?.logoMaxWidth || '230px')}$4`
    );
  }

  // 8. Footer
  if (content.footer) {
    const footerHtml = generateFooterHtml(content.footer, content.contactInfo);
    html = html.replace(/<(section|footer)[^>]*class="[^"]*footer-three-area[^"]*"[\s\S]*?<\/(section|footer)>/, footerHtml);
  }

  safeWriteFileSync(filePath, html, 'utf8');
}

/**
 * Synchronize work.html and work/index.html directly on disk
 */
function renderWorkHtml(content) {
  const files = [
    path.join(ROOT_DIR, 'work.html'),
    path.join(ROOT_DIR, 'work', 'index.html')
  ];

  const wp = content.workPage || {};
  const themeCss = getThemeCss(content.theme);

  for (const filePath of files) {
    if (!fs.existsSync(filePath)) continue;
    let html = fs.readFileSync(filePath, 'utf8');

    // Title & Intro
    if (wp.title) {
      html = html.replace(
        /(<h1 class="work-hero-title"[^>]*>)[^<]*(<span[^>]*>[^<]*<\/span>)?(<\/h1>)/,
        `$1${escapeHtml(wp.title)} <span class="text-main-two-600">${escapeHtml(wp.titleAccent || '')}</span>$3`
      );
    }
    if (wp.intro) {
      html = html.replace(
        /(<p class="work-hero-desc"[^>]*>)[\s\S]*?(<\/p>)/,
        `$1${escapeHtml(wp.intro)}$2`
      );
    }
    if (wp.statsPillCount && wp.statsPillLabel) {
      html = html.replace(
        /(<span class="work-stats-text"[^>]*>)[\s\S]*?(<\/span>)/,
        `$1${escapeHtml(wp.statsPillCount)} ${escapeHtml(wp.statsPillLabel).toUpperCase()}$2`
      );
    }

    // Trusted Partners Strip (Infinite Marquee LTR)
    if (Array.isArray(wp.trustedPartners) && wp.trustedPartners.length) {
      let list = [...wp.trustedPartners];
      if (list.length > 0 && list.length < 6) {
        while (list.length < 6) {
          list = list.concat(wp.trustedPartners);
        }
      }
      const partnersHtml = list.map(p => `
                <div class="work-trusted-item" title="${escapeHtml(p.name)}"><img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.alt || p.name)}" width="140" height="32" loading="lazy" /></div>
      `.trim()).join('\n                ');

      const stripHtml = `          <section class="work-trusted-strip-area position-relative z-1">
            <div class="container tw-container-1800-px">
              <p class="work-trusted-intro" data-aos="fade-up" data-aos-duration="800">
                ${escapeHtml(wp.trustedIntro || 'Over 80+ businesses globally have relied on us to craft their digital products')}
              </p>
              <div id="trustedPartnersRow" class="work-trusted-pill-box" data-aos="fade-up" data-aos-duration="800">
                <div class="work-trusted-marquee-track">
                  <div class="work-trusted-marquee-group">
                    ${partnersHtml}
                  </div>
                  <div class="work-trusted-marquee-group" aria-hidden="true">
                    ${partnersHtml}
                  </div>
                </div>
              </div>
            </div>
          </section>`;

      html = html.replace(/<section class="work-trusted-strip-area[\s\S]*?<\/section>/, stripHtml);
    }

    // WhatsApp
    if (content.contactInfo && content.contactInfo.whatsappNumber) {
      const num = content.contactInfo.whatsappNumber;
      const msg = encodeURIComponent(content.contactInfo.whatsappDefaultMessage || "Hi Abdul Moiz, I'd like to discuss my project.").replace(/'/g, '%27');
      const targetUrl = `https://api.whatsapp.com/send?phone=${num}&text=${msg}`;
      html = html.replace(/https:\/\/api\.whatsapp\.com\/send\?phone=[^"\s]+/g, targetUrl);
    }

    // Theme
    if (html.includes('<style id="dynamic-theme-vars">')) {
      html = html.replace(/<style id="dynamic-theme-vars">[\s\S]*?<\/style>/, themeCss);
    } else {
      html = html.replace('</head>', `${themeCss}\n</head>`);
    }

    // Header (Desktop & Mobile)
    if (content.header) {
      const headerHtml = generateHeaderHtml(content.header, '/work');
      html = html.replace(/<header[\s\S]*?<\/header>/, headerHtml);

      const mobileMenuUl = generateMobileMenuUlHtml(content.header, '/work');
      html = html.replace(
        /(<div class="tw-main-menu-mobile menu-hover-active">\s*<nav class="main-menu">\s*<ul[^>]*>)[\s\S]*?(<\/ul>\s*<\/nav>\s*<\/div>)/,
        `$1\n${mobileMenuUl}\n            </ul>\n          </nav>\n        </div>`
      );

      const oLogo = content.header?.offcanvasLogo || '/assets/images/thumbs/final-logo-footer.png';
      html = html.replace(
        /(<div class="twoffcanvas__logo">\s*<a[^>]*>\s*<img[^>]*src=")[^"]*("[^>]*alt=")[^"]*("[^>]*style="[^"]*max-width:\s*)[^;"]*(;?[^"]*"\s*>\s*<\/a>\s*<\/div>)/,
        `$1${escapeHtml(oLogo)}$2${escapeHtml(content.header?.logoAlt || 'Moiz Studio Logo')}$3${escapeHtml(content.header?.logoMaxWidth || '230px')}$4`
      );
    }

    // Footer
    if (content.footer) {
      const footerHtml = generateFooterHtml(content.footer, content.contactInfo);
      html = html.replace(/<(section|footer)[^>]*class="[^"]*footer-three-area[^"]*"[\s\S]*?<\/(section|footer)>/, footerHtml);
    }

    safeWriteFileSync(filePath, html, 'utf8');
  }
}

module.exports = {
  renderIndexHtml,
  renderWorkHtml,
  renderAll,
  renderCaseStudyPage,
  deleteCaseStudyPage,
  renderSitemap,
  renderWorksDataJs,
  getThemeCss
};
