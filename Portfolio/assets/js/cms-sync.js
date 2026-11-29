/**
 * Client-side Dynamic Synchronization (cms-sync.js)
 * Fully connects every frontend section to the central CMS database.
 * Syncs testimonials, services, process steps, platforms, hero, stats,
 * about teaser, work page, contact links, and theme colors dynamically.
 */

(function () {
  'use strict';

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // 1. Theme Tokens
  function syncTheme(theme) {
    if (!theme || !theme.tokens) return;
    const root = document.documentElement;
    const t = theme.tokens;
    if (t.brandOrange) {
      root.style.setProperty('--main-two-600', t.brandOrange);
    }
    if (t.brandLime) {
      root.style.setProperty('--main-600', t.brandLime);
    }
    if (t.bgLight && (theme.activeTheme === 'default' || theme.activeTheme === 'warm-light' || theme.activeTheme === 'mono-orange')) {
      root.style.setProperty('--theme-bg', t.bgLight);
    }
    if (t.bgDark && theme.activeTheme === 'dark') {
      root.style.setProperty('--theme-bg', t.bgDark);
    }
    if (t.cardBgLight && (theme.activeTheme === 'default' || theme.activeTheme === 'warm-light' || theme.activeTheme === 'mono-orange')) {
      root.style.setProperty('--theme-card-bg', t.cardBgLight);
    }
  }

  // 2. Contact Information & Socials
  function syncContactInfo(contactInfo) {
    if (!contactInfo) return;

    // WhatsApp
    if (contactInfo.whatsappNumber) {
      const num = contactInfo.whatsappNumber;
      const msg = encodeURIComponent(contactInfo.whatsappDefaultMessage || "Hi Abdul Moiz, I'd like to discuss my project.").replace(/'/g, '%27');
      const targetUrl = `https://api.whatsapp.com/send?phone=${num}&text=${msg}`;

      document.querySelectorAll('a[href*="whatsapp.com/send"]').forEach(el => {
        el.href = targetUrl;
      });
    }

    // Email
    if (contactInfo.email) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
        el.href = `mailto:${contactInfo.email}`;
        if (el.textContent.includes('@')) {
          el.textContent = contactInfo.email;
        }
      });
      document.querySelectorAll('.__cf_email__').forEach(el => {
        el.textContent = contactInfo.email;
      });
    }

    // Phone
    if (contactInfo.phone) {
      document.querySelectorAll('a[href^="tel:"]').forEach(el => {
        el.href = `tel:${contactInfo.phone}`;
        el.textContent = contactInfo.phone;
      });
    }

    // Social Links
    if (Array.isArray(contactInfo.socialLinks)) {
      contactInfo.socialLinks.forEach(item => {
        if (!item.url) return;
        const key = (item.id || item.name || '').toLowerCase();
        document.querySelectorAll(`a[href*="${key}"]`).forEach(a => {
          a.href = item.url;
        });
      });
    }
  }

  // 3. Home Hero Section & Stats Counters
  function syncHomeHero(hero, stats) {
    if (hero) {
      const badgeTitleEl = document.querySelector('.banner-three-title');
      if (badgeTitleEl && hero.badgeTitle) badgeTitleEl.textContent = hero.badgeTitle;

      const leftTitleEl = document.querySelector('.banner-three-left-title');
      if (leftTitleEl && hero.heading) leftTitleEl.textContent = hero.heading;

      const leftDescEl = document.querySelector('.banner-three-left p');
      if (leftDescEl && hero.description) leftDescEl.textContent = hero.description;

      const desktopBadgeEl = document.querySelector('.banner-three-center-title .d-xl-inline');
      if (desktopBadgeEl && hero.badgeDesktop) desktopBadgeEl.textContent = hero.badgeDesktop;

      const mobileDescEl = document.querySelector('.banner-three-center-title .hero-mobile-desc');
      if (mobileDescEl && (hero.badgeMobile || hero.heading)) mobileDescEl.textContent = hero.badgeMobile || hero.heading;

      // Buttons
      const btn1 = document.querySelector('.banner-three-button a:nth-child(1)');
      if (btn1) {
        if (hero.btn1Text) {
          btn1.innerHTML = `${esc(hero.btn1Text)} <span class="tw-hover-btn-circle-dot bg-main-two-600"></span>`;
        }
        if (hero.btn1Link) btn1.href = hero.btn1Link;
      }

      const btn2 = document.querySelector('.banner-three-button a:nth-child(2)');
      if (btn2) {
        if (hero.btn2Text) {
          btn2.innerHTML = `${esc(hero.btn2Text)} <span class="tw-hover-btn-circle-dot bg-black"></span>`;
        }
        if (hero.btn2Link) btn2.href = hero.btn2Link;
      }
    }

    // Stats Counters
    if (Array.isArray(stats) && stats.length >= 4) {
      const counterItems = document.querySelectorAll('.banner-three-right .banner-three-counter-item');
      if (counterItems.length >= 4) {
        stats.forEach((st, idx) => {
          const item = counterItems[idx];
          if (!item) return;

          const countSpan = item.querySelector('.purecounter');
          const titleEl = item.querySelector('.banner-three-counter-title');
          const labelEl = item.querySelector('.banner-three-counter-paragraph');

          if (countSpan) {
            countSpan.setAttribute('data-purecounter-end', st.count);
            countSpan.textContent = st.count;
          } else if (titleEl) {
            titleEl.textContent = `${st.count}${st.suffix || ''}`;
          }

          if (labelEl && st.label) {
            labelEl.textContent = st.label;
          }
        });
      }
    }
  }

  // 4. Home About Teaser (Preserve SplitText character scroll animation)
  function syncHomeAbout(aboutTeaser) {
    if (!aboutTeaser) return;
    const headingEl = document.querySelector('.about-three-title');
    if (headingEl && aboutTeaser.heading) {
      const currentClean = headingEl.textContent.trim().replace(/\s+/g, ' ');
      const newClean = aboutTeaser.heading.trim().replace(/\s+/g, ' ');
      if (currentClean !== newClean) {
        headingEl.textContent = aboutTeaser.heading;
        if (typeof window.reinitScrollTextAnim === 'function') {
          window.reinitScrollTextAnim(headingEl);
        }
      }
    }

    if (Array.isArray(aboutTeaser.paragraphs) && aboutTeaser.paragraphs.length) {
      const contentWrap = document.querySelector('.about-three-content');
      if (contentWrap) {
        const existingPs = contentWrap.querySelectorAll('p');
        aboutTeaser.paragraphs.forEach((pText, idx) => {
          if (existingPs[idx]) {
            existingPs[idx].textContent = pText;
          }
        });
      }
    }

    const badgeYears = document.querySelector('.about-three-thumb-circle h4');
    if (badgeYears && aboutTeaser.circleBadgeYears) badgeYears.textContent = aboutTeaser.circleBadgeYears;
  }

  // 5. Services Section (Full Dynamic Render)
  function syncServices(services) {
    if (!Array.isArray(services)) return;
    const wrapper = document.querySelector('#services .service-three-wrapper');
    if (!wrapper) return;

    const sorted = [...services].sort((a, b) => (a.order || 0) - (b.order || 0));
    if (!sorted.length) return;

    const servicesHtml = sorted.map((s, idx) => {
      const num = s.number || String(idx + 1).padStart(2, '0');
      const delay = 200 + ((idx % 4) * 100);
      const link = s.link || '#contact';

      const priceHtml = (s.showPrice && s.price) ? `
        <div class="tw-mb-3">
          <span class="tw-text-sm text-neutral-400">${esc(s.priceStartingFrom || 'Starting from')} </span>
          <span class="tw-text-lg fw-bold text-main-two-600">${esc(s.price)}</span>
        </div>` : '';

      const bulletsHtml = (Array.isArray(s.bullets) && s.bullets.length) ? `
        <div class="portfolio-list portfolio-two-list">
          <ul class="d-flex tw-gap-205 flex-wrap">
            ${s.bullets.map(b => `
              <li>
                <span class="service-tag text-uppercase fw-medium position-relative z-1 cursor-default">${esc(b)}</span>
              </li>
            `).join('')}
          </ul>
        </div>` : '';

      return `
        <div class="service-three-single" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="${delay}">
          <div class="service-three-item">
            <div class="service-three-content">
              <div class="tw-mb-4">
                <span class="service-three-number text-white tw-text-xl d-inline-flex align-items-center tw-gap-3 lh-1 tw-transition-3">
                  ${esc(num)}
                  <img class="tw-transition-3" src="assets/images/icons/service-three-arrow.svg" alt="arrow" />
                </span>
              </div>
              <div>
                <h2 class="service-three-title tw-text-10 text-white tw-mb-3">
                  ${esc(s.title)}
                </h2>
                <p class="text-neutral-400 tw-text-base tw-mb-4">
                  ${esc(s.description)}
                </p>
                ${priceHtml}
                ${bulletsHtml}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    wrapper.innerHTML = servicesHtml;
  }

  // 6. Testimonials Section (Full Dynamic Render & Swiper Re-init)
  function syncTestimonials(testimonials) {
    if (!Array.isArray(testimonials)) return;
    const swiperWrapper = document.querySelector('.testimonial-three-active .swiper-wrapper');
    if (!swiperWrapper) return;

    const visible = testimonials
      .filter(t => t.visible !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    if (!visible.length) return;

    // For seamless Swiper looping, duplicate items to reach at least 6 slides if small
    let renderList = [...visible];
    if (renderList.length > 0 && renderList.length < 4) {
      while (renderList.length < 6) {
        renderList = renderList.concat(visible);
      }
    }

    const slidesHtml = renderList.map(t => `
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
                "${esc(t.quote)}"
              </p>
            </div>
          </div>
          <div class="tw-pt-4 border-top">
            <h2 class="tw-text-xl fw-medium tw-mb-1">${esc(t.author || t.person || '')}</h2>
            <p class="tw-text-base text-neutral-600 mb-0">${esc(t.role || t.company || t.subLabel || '')}</p>
          </div>
        </div>
      </div>
    `).join('');

    swiperWrapper.innerHTML = slidesHtml;

    // Re-initialize slider with updated slides
    if (typeof window.initTestimonialSlider === 'function') {
      window.initTestimonialSlider();
    } else if (window.testimonialSwiperInstance && typeof window.testimonialSwiperInstance.update === 'function') {
      window.testimonialSwiperInstance.update();
    }
  }

  // 7. Platforms & Core Expertise
  function syncPlatforms(platforms) {
    if (!Array.isArray(platforms)) return;
    const row = document.querySelector('.brand-expertise-row');
    if (!row) return;

    const sorted = [...platforms].sort((a, b) => (a.order || 0) - (b.order || 0));
    if (!sorted.length) return;

    row.innerHTML = sorted.map((p, idx) => {
      const delay = 200 + ((idx % 4) * 50);
      const rawUrl = p.src || p.logoUrl || p.image || p.logo || '';
      const imgUrl = rawUrl ? (rawUrl.startsWith('/') || rawUrl.startsWith('http') ? rawUrl : ('/' + rawUrl)) : '';
      const name = p.name || p.alt || 'Platform';
      const content = `<img src="${imgUrl}" alt="${esc(name)}">`;
      const inner = p.link ? `<a href="${p.link}" target="_blank" rel="noopener noreferrer">${content}</a>` : content;

      return `
        <div class="col-xl-3 col-lg-3 col-md-4 col-sm-6 col-6">
          <div class="brand-item brand-three-item position-relative z-1 tw-mb-1 d-flex align-items-center justify-content-center text-center" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="${delay}">
            ${inner}
          </div>
        </div>
      `;
    }).join('');
  }

  // 8. Process Steps Flow (two26 interactive curved flow)
  function syncProcess(steps) {
    if (!Array.isArray(steps) || !steps.length) return;
    const sorted = [...steps].sort((a, b) => (a.order || 0) - (b.order || 0));

    // Update new interactive flow if present
    const hasTwo26 = document.querySelector('.two26-steps-desktop') || document.querySelector('.two26-steps-mobile');
    if (hasTwo26) {
      sorted.forEach((st, idx) => {
        const stepIndex = idx + 1;
        const deskNode = document.querySelector(`.two26-step-${stepIndex}`);
        if (deskNode) {
          const titleEl = deskNode.querySelector('.two26-step-title');
          const descEl = deskNode.querySelector('.two26-pill-desc');
          const numEl = deskNode.querySelector('.two26-step-num');
          if (titleEl) titleEl.textContent = st.title;
          if (descEl) descEl.textContent = st.desc || st.description || '';
          if (numEl) numEl.textContent = st.num || st.stepNumber || String(stepIndex).padStart(2, '0');
        }
        const mobNode = document.querySelector(`.two26-mobile-step-${stepIndex}`);
        if (mobNode) {
          const titleEl = mobNode.querySelector('.two26-step-title');
          const descEl = mobNode.querySelector('.two26-pill-desc');
          const numEl = mobNode.querySelector('.two26-step-num');
          if (titleEl) titleEl.textContent = st.title;
          if (descEl) descEl.textContent = st.desc || st.description || '';
          if (numEl) numEl.textContent = st.num || st.stepNumber || String(stepIndex).padStart(2, '0');
        }
      });
      return;
    }

    // Fallback for classic columns
    const leftCol = document.querySelector('.process-column-left');
    const rightCol = document.querySelector('.process-column-right');
    const mobileFlow = document.querySelector('.process-mobile-flow');
    if (!leftCol && !rightCol && !mobileFlow) return;

    if (leftCol && rightCol) {
      const leftSteps = sorted.filter((_, idx) => idx % 2 === 0);
      const rightSteps = sorted.filter((_, idx) => idx % 2 === 1);

      const renderCard = (st, idx) => `
        <div class="process-card-wrap">
          <div class="process-card">
            <div class="process-step-num">${esc(st.num || st.stepNumber || String(idx + 1).padStart(2, '0'))}</div>
            <h3 class="process-step-title">${esc(st.title)}</h3>
            <p class="process-step-desc">${esc(st.desc || st.description || '')}</p>
          </div>
        </div>
      `;

      leftCol.innerHTML = leftSteps.map((st, i) => renderCard(st, i * 2)).join('');
      rightCol.innerHTML = rightSteps.map((st, i) => renderCard(st, (i * 2) + 1)).join('');
    }

    if (mobileFlow) {
      const mobileConnector = `
        <div class="process-connector-mobile" aria-hidden="true">
          <svg viewBox="0 0 24 38" fill="none" width="24" height="38">
            <path d="M12 2 L12 26" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>
            <polygon points="7,25 12,34 17,25" fill="#94a3b8"/>
          </svg>
        </div>
      `;

      mobileFlow.innerHTML = sorted.map((st, idx) => `
        <div class="process-card-wrap">
          <div class="process-card">
            <div class="process-step-num">${esc(st.num || st.stepNumber || String(idx + 1).padStart(2, '0'))}</div>
            <h3 class="process-step-title">${esc(st.title)}</h3>
            <p class="process-step-desc">${esc(st.desc || st.description || '')}</p>
          </div>
        </div>
        ${idx < sorted.length - 1 ? mobileConnector : ''}
      `).join('');
    }
  }

  // 9. Home Featured Work Section
  function syncHomeFeaturedWork(projects, featuredWork) {
    if (!Array.isArray(projects) || !projects.length) return;
    const portfolioWrapper = document.querySelector('.portfolio-three-wrapper');
    if (!portfolioWrapper) return;

    // Published and featured projects
    const featured = projects.filter(p => p.status === 'published' && p.featured);
    if (!featured.length) return;

    // Preserve the bottom circle button
    const circleBtn = portfolioWrapper.querySelector('.portfolio-three-counter');
    const circleBtnHtml = circleBtn ? circleBtn.outerHTML : '';

    const itemsHtml = featured.map(p => {
      const caseUrl = `/work/${p.slug}`;
      const imgUrl = p.image || '/assets/images/work/mikenellis-main.png';
      const pills = Array.isArray(p.services) ? p.services.slice(0, 3) : (p.tags || []).slice(0, 3);

      return `
        <div class="portfolio-three-item tw-rounded-lg tw-mb-705 portfolio-wrapper">
          <div class="portfolio-three-wrap d-flex justify-content-between flex-wrap row-gap-2">
            <div class="tw-mb-6">
              <div>
                <h2 class="tw-text-605 fw-medium tw-mb-2">
                  <a class="hover-text-main-two-600" href="${caseUrl}">${esc(p.title)}</a>
                </h2>
              </div>
              <p class="text-main-two-600 fw-semibold tw-text-sm tw-mb-2 text-uppercase">
                ${esc(p.subtitle || p.industry || 'WIX STUDIO WEBSITE')}
              </p>
              <p class="tw-text-base text-neutral-600 tw-mb-4">
                ${esc(p.shortDesc || p.description || '')}
              </p>
              <div class="portfolio-three-list portfolio-list tw-mb-4">
                <ul class="d-flex tw-gap-2 flex-wrap">
                  ${pills.map(tag => `
                    <li>
                      <span class="text-uppercase text-heading fw-medium tw-text-xs border px-2 py-1 rounded">${esc(tag)}</span>
                    </li>
                  `).join('')}
                </ul>
              </div>
              <div>
                <a class="fw-bold text-heading hover-text-main-two-600 tw-text-sm text-uppercase" href="${caseUrl}">
                  VIEW CASE STUDY <i class="ph-bold ph-arrow-right tw-ms-1"></i>
                </a>
              </div>
            </div>
            <div class="portfolio-three-button">
              <a class="portfolio-three-btn tw-w-8 tw-h-8 lh-1 d-inline-flex justify-content-center align-items-center text-heading rounded-circle hover-bg-main-two-600 hover-text-white" href="${caseUrl}" aria-label="View ${esc(p.title)} case study">
                <i class="ph ph-arrow-up-right"></i>
              </a>
            </div>
          </div>
          <div class="portfolio-thumb not-hide-cursor fw-bold mb-0 tw-rounded-lg" data-cursor="View">
            <a class="d-block cursor-hide tw-rounded-lg" href="${caseUrl}">
              <img class="w-100 tw-rounded-lg" src="${imgUrl}" alt="${esc(p.title)} Case Study" />
            </a>
          </div>
        </div>
      `;
    }).join('');

    portfolioWrapper.innerHTML = itemsHtml + circleBtnHtml;
  }

  // 10. Work Page Hero & Stats
  function syncWorkPage(workPage, projects) {
    if (!workPage) return;

    const titleEl = document.querySelector('.work-hero-title');
    if (titleEl && workPage.title) {
      titleEl.innerHTML = `${esc(workPage.title)} <span class="text-main-two-600">${esc(workPage.titleAccent || '')}</span>`;
    }

    const descEl = document.querySelector('.work-hero-desc');
    if (descEl && workPage.intro) {
      descEl.textContent = workPage.intro;
    }

    const statsTextEl = document.querySelector('.work-stats-text');
    if (statsTextEl && workPage.statsPillCount && workPage.statsPillLabel) {
      statsTextEl.textContent = `${workPage.statsPillCount} ${workPage.statsPillLabel.toUpperCase()}`;
    }

    // Dynamic update for Trusted Partners Strip (Infinite Marquee LTR - Gapless)
    const partnersRow = document.getElementById('trustedPartnersRow');
    if (partnersRow && Array.isArray(workPage.trustedPartners) && workPage.trustedPartners.length) {
      let list = [...workPage.trustedPartners];
      if (list.length > 0) {
        while (list.length < 18) {
          list = list.concat(workPage.trustedPartners);
        }
      }
      const itemsHtml = list.map(p => `
        <div class="work-trusted-item" title="${esc(p.name)}">
          <img src="${esc(p.src)}" alt="${esc(p.alt || p.name)}" width="140" height="36" loading="lazy" />
        </div>
      `).join('');

      partnersRow.innerHTML = `
        <div class="work-trusted-marquee-track">
          <div class="work-trusted-marquee-group">
            ${itemsHtml}
          </div>
          <div class="work-trusted-marquee-group" aria-hidden="true">
            ${itemsHtml}
          </div>
        </div>
      `;
    }

    // Refresh dynamic Work Page Grid & Slideshow if on /work
    if (typeof window.refreshWorkPage === 'function' && Array.isArray(projects)) {
      window.refreshWorkPage(projects, workPage);
    }
  }

  // 11. CTA Section
  function syncCta(ctaSection) {
    if (!ctaSection) return;
    const headingEl = document.querySelector('.footer-three-content h2, .work-cta-heading');
    if (headingEl && ctaSection.heading) headingEl.textContent = ctaSection.heading;

    const descEl = document.querySelector('.footer-three-content p, .work-cta-desc');
    if (descEl && ctaSection.description) descEl.textContent = ctaSection.description;
  }

  // 12. Header (Desktop & Mobile)
  function syncHeader(header) {
    if (!header) return;

    // Header Logo (Desktop Nav)
    if (header.logo) {
      document.querySelectorAll('.header-logo img').forEach(img => {
        img.src = header.logo;
        if (header.logoAlt) img.alt = header.logoAlt;
        if (header.logoMaxWidth) img.style.maxWidth = header.logoMaxWidth;
      });
    }

    // Offcanvas / Hamburger Menu Logo (White logo for dark drawer)
    const offLogo = header.offcanvasLogo || '/assets/images/thumbs/final-logo-footer.png';
    document.querySelectorAll('.twoffcanvas__logo img').forEach(img => {
      img.src = offLogo;
      if (header.logoAlt) img.alt = header.logoAlt;
      if (header.logoMaxWidth) img.style.maxWidth = header.logoMaxWidth;
    });

    // Header Menu Items
    if (Array.isArray(header.menuItems)) {
      const visibleItems = header.menuItems
        .filter(m => m.visible !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0));

      const isCurrent = (url) => {
        const p = window.location.pathname;
        if (url === '/' && (p === '/' || p === '/index.html' || p === '')) return true;
        if (url === '/work' && p.startsWith('/work')) return true;
        if (url !== '/' && p.startsWith(url)) return true;
        return false;
      };

      // Desktop menu
      const desktopUl = document.querySelector('.header-three-menu-nav .main-menu ul');
      if (desktopUl && visibleItems.length > 0) {
        desktopUl.innerHTML = visibleItems.map(item => {
          const activeClass = isCurrent(item.url) ? ' active-nav-link text-main-two-600' : '';
          const sec = item.section ? ` data-section="${esc(item.section)}"` : '';
          return `<li><a class="fw-semibold tw-text-base text-heading hover-text-main-two-600 tw-transition-2${activeClass}" href="${esc(item.url)}"${sec}>${esc(item.label)}</a></li>`;
        }).join('');
      }

      // Mobile offcanvas menu
      const mobileUl = document.querySelector('.tw-main-menu-mobile .main-menu ul');
      if (mobileUl && visibleItems.length > 0) {
        mobileUl.innerHTML = visibleItems.map(item => {
          const activeClass = isCurrent(item.url) ? ' active-nav-link text-main-two-600' : '';
          const sec = item.section ? ` data-section="${esc(item.section)}"` : '';
          return `<li class="w-100"><a class="fw-semibold tw-text-2xl text-white hover-text-main-two-600 tw-transition-2 d-block py-2${activeClass}" href="${esc(item.url)}"${sec}>${esc(item.label)}</a></li>`;
        }).join('');
      }
    }

    // Header Action Button
    if (header.ctaButton) {
      const btnWrapper = document.querySelector('.header-three-button');
      if (btnWrapper) {
        if (header.ctaButton.visible === false) {
          btnWrapper.style.display = 'none';
        } else {
          btnWrapper.style.display = '';
          const btnLink = btnWrapper.querySelector('a');
          if (btnLink) {
            if (header.ctaButton.link) {
              btnLink.href = header.ctaButton.link;
              if (header.ctaButton.link.startsWith('#') || header.ctaButton.link.startsWith('/')) {
                btnLink.removeAttribute('target');
                btnLink.removeAttribute('rel');
              } else if (header.ctaButton.link.startsWith('http')) {
                btnLink.setAttribute('target', '_blank');
                btnLink.setAttribute('rel', 'noopener noreferrer');
              }
            }
            if (header.ctaButton.text) {
              btnLink.innerHTML = `${esc(header.ctaButton.text)} <span class="tw-hover-btn-circle-dot bg-main-two-600"></span>`;
            }
          }
        }
      }
    }
  }

  // 13. Footer
  function syncFooter(footer) {
    if (!footer) return;

    // CTA Banner
    const taglineEl = document.querySelector('.footer-three-top-left span.text-main-two-600');
    if (taglineEl && footer.tagline) taglineEl.textContent = footer.tagline;

    const headingEl = document.querySelector('.footer-three-top-left h2');
    if (headingEl && footer.heading) headingEl.textContent = footer.heading;

    const descEl = document.querySelector('.footer-three-top-left p.text-white-50');
    if (descEl && footer.description) descEl.textContent = footer.description;

    const btn1 = document.querySelector('.footer-three-top-left a:nth-of-type(1)');
    if (btn1) {
      if (footer.btn1Text) {
        btn1.innerHTML = `${esc(footer.btn1Text)} <span class="tw-hover-btn-circle-dot bg-white"></span>`;
      }
      if (footer.btn1Link) btn1.href = footer.btn1Link;
    }

    const btn2 = document.querySelector('.footer-three-top-left a:nth-of-type(2)');
    if (btn2) {
      if (footer.btn2Text) btn2.textContent = footer.btn2Text;
      if (footer.btn2Link) btn2.href = footer.btn2Link;
    }

    // Bio Card
    if (footer.profileThumb) {
      const thumbImg = document.querySelector('.footer-three-top-thumb img');
      if (thumbImg) thumbImg.src = footer.profileThumb;
    }
    const nameEl = document.querySelector('.footer-three-top-content h3');
    if (nameEl && footer.profileName) nameEl.textContent = footer.profileName;

    const titleEl = document.querySelector('.footer-three-top-content .text-main-two-600');
    if (titleEl && footer.profileTitle) titleEl.textContent = footer.profileTitle;

    const bioEl = document.querySelector('.footer-three-top-content .text-white-50');
    if (bioEl && footer.profileBio) bioEl.textContent = footer.profileBio;

    // Quick Links
    if (Array.isArray(footer.quickLinks)) {
      const qlUl = document.querySelector('.footer-three-middile ul');
      if (qlUl && footer.quickLinks.length > 0) {
        const sorted = [...footer.quickLinks].sort((a, b) => (a.order || 0) - (b.order || 0));
        qlUl.innerHTML = sorted.map(l => `<li><a class="tw-text-lg text-white hover-text-main-two-600" href="${esc(l.url)}">${esc(l.label)}</a></li>`).join('');
      }
    }

    // Footer Logo & Subtext & Copyright
    const footerLogoImg = document.querySelector('.footer-three-middile .text-lg-end img');
    if (footerLogoImg && footer.logo) {
      footerLogoImg.src = footer.logo;
      if (footer.logoMaxWidth) footerLogoImg.style.maxWidth = footer.logoMaxWidth;
    }
    const footerSubEl = document.querySelector('.footer-three-middile .text-lg-end p.tw-text-base');
    if (footerSubEl && footer.subText) footerSubEl.textContent = footer.subText;

    const copyrightEl = document.querySelector('.footer-three-middile .text-lg-end p.tw-text-sm');
    if (copyrightEl && footer.copyrightText) copyrightEl.textContent = footer.copyrightText;

    // Bottom brand title / watermark
    const brandTitleEl = document.querySelector('.footer-three-bottom-title');
    if (brandTitleEl && footer.bottomBrandTitle) brandTitleEl.textContent = footer.bottomBrandTitle;
  }

  // Master Synchronizer
  async function syncSite() {
    try {
      const res = await fetch('/api/content');
      if (!res.ok) return;
      const data = await res.json();
      if (!data) return;

      // 1. Theme
      syncTheme(data.theme);

      // 2. Contact info & WhatsApp everywhere
      syncContactInfo(data.contactInfo);

      // 3. Home Hero & Stats
      if (data.home) {
        syncHomeHero(data.home.hero, data.home.stats);
        syncHomeAbout(data.home.aboutTeaser);
        syncCta(data.home.ctaSection);
      }

      // 4. Services
      if (data.services) {
        syncServices(data.services);
      }

      // 5. Testimonials
      if (data.testimonials) {
        syncTestimonials(data.testimonials);
      }

      // 6. Platforms
      if (data.platforms) {
        syncPlatforms(data.platforms);
      }

      // 7. Process
      if (data.processSteps) {
        syncProcess(data.processSteps);
      }

      // 8. Home Featured Work
      if (data.projects) {
        syncHomeFeaturedWork(data.projects, data.home?.featuredWork);
      }

      // 9. Work Page (if on /work)
      if (data.workPage) {
        syncWorkPage(data.workPage, data.projects);
      }

      // 10. Header
      if (data.header) {
        syncHeader(data.header);
      }

      // 11. Footer
      if (data.footer) {
        syncFooter(data.footer);
      }

    } catch (e) {
      console.warn('[CMS Sync Runtime Info]', e.message);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncSite);
  } else {
    syncSite();
  }
})();
