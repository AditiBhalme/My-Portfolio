(() => {
  'use strict';

  const store = window.ResumeStore;
  if (!store) return;

  let resumeData = store.loadResume();
  let activeProjectFilter = 'all';
  let activeDocMode = document.body.dataset.defaultDoc === 'cv' ? 'cv' : 'resume';

  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const THEME_KEY = 'portfolio-theme';

  // -------------------------------------------------------------------------
  // Utilities
  // -------------------------------------------------------------------------
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const toast = document.getElementById('liveToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function splitCsv(val) {
    return String(val || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function splitLines(val) {
    return String(val || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  // -------------------------------------------------------------------------
  // 1. Day (Light) & Night (Dark) Theme Toggle
  // -------------------------------------------------------------------------
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? 'Day Mode' : 'Night Mode';
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {
      // Ignore storage errors
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (_) {
      return null;
    }
  })();

  if (savedTheme === 'light' || savedTheme === 'dark') {
    applyTheme(savedTheme);
  } else {
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(prefersLight ? 'light' : 'dark');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // -------------------------------------------------------------------------
  // 2. Live Portfolio Renderer (Updates Every Section + Printable Resume)
  // -------------------------------------------------------------------------
  function renderPortfolio(data) {
    document.title = `${data.name} | ${data.headlineRole} Portfolio`;

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText('brandName', data.name);
    setText('heroStatus', data.statusBadge);

    const initials = (data.name || 'AB')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'AB';
    document.querySelectorAll('.brand-mark').forEach((el) => {
      el.textContent = initials;
    });
    setText('heroEyebrow', data.eyebrow);
    setText('heroName', data.name);
    setText('heroSummary', data.summary);
    setText('profileIdBadge', data.profileId);
    setText('footerName', data.name);
    setText('resumeModalTitle', `${activeDocMode === 'cv' ? 'Curriculum Vitae' : 'Resume'} — ${data.name}`);

    const typedRoleEl = document.getElementById('typedRole');
    if (typedRoleEl && !typewriterActive) {
      typedRoleEl.textContent = data.headlineRole;
    }

    const footerCopy = document.getElementById('footerCopy');
    if (footerCopy) {
      footerCopy.innerHTML = `&copy; ${new Date().getFullYear()} ${esc(data.name)}. ${esc(data.shortLocation || data.location)}.`;
    }

    const heroGithub = document.getElementById('heroGithub');
    if (heroGithub && data.github) heroGithub.href = data.github;

    const heroGithub2 = document.getElementById('heroGithub2');
    if (heroGithub2) {
      if (data.githubSecondary) {
        heroGithub2.href = data.githubSecondary;
        heroGithub2.style.display = '';
      } else {
        heroGithub2.style.display = 'none';
      }
    }

    const heroLinkedin = document.getElementById('heroLinkedin');
    if (heroLinkedin && data.linkedin) heroLinkedin.href = data.linkedin;

    const profilePhoto = document.getElementById('profilePhoto');
    if (profilePhoto) {
      profilePhoto.src = data.photoUrl || 'assets/avatar-placeholder.svg';
      profilePhoto.alt = `${data.name} — Developer Portrait`;
    }

    // Metrics
    const metricsEl = document.getElementById('heroMetrics');
    if (metricsEl) {
      metricsEl.innerHTML = (data.metrics || [])
        .map(
          (m) => `
        <div class="metric-card">
          <div class="metric-value">${esc(m.value)}</div>
          <div class="metric-label">${esc(m.label)}</div>
        </div>`
        )
        .join('');
    }

    // Profile Meta Grid
    const metaGrid = document.getElementById('profileMetaGrid');
    if (metaGrid) {
      metaGrid.innerHTML = `
        <div class="profile-meta-item">
          <span class="profile-meta-label">Location</span>
          <span class="profile-meta-value">${esc(data.shortLocation || data.location)}</span>
        </div>
        <div class="profile-meta-item">
          <span class="profile-meta-label">Degree</span>
          <span class="profile-meta-value">${esc(data.degreeBadge)}</span>
        </div>
        <div class="profile-meta-item">
          <span class="profile-meta-label">Core Stack</span>
          <span class="profile-meta-value">${esc(data.coreStackLabel)}</span>
        </div>
        <div class="profile-meta-item">
          <span class="profile-meta-label">Interest</span>
          <span class="profile-meta-value">${esc(data.interestLabel)}</span>
        </div>`;
    }

    // About Prose & Highlights
    const aboutProse = document.getElementById('aboutProse');
    if (aboutProse) {
      const paras = data.aboutParagraphs && data.aboutParagraphs.length
        ? data.aboutParagraphs
        : [data.summary];
      aboutProse.innerHTML = paras.map((p) => `<p>${esc(p)}</p>`).join('');
    }

    const aboutHighlights = document.getElementById('aboutHighlights');
    if (aboutHighlights) {
      aboutHighlights.innerHTML = `
        <div class="highlight-row">
          <span class="highlight-icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
          </span>
          <div>
            <div class="highlight-label">Primary Specialization</div>
            <div class="highlight-value">${esc(data.headlineRole)} (${esc((data.skills.frameworks || []).slice(0, 3).join(', '))})</div>
          </div>
        </div>
        <div class="highlight-row">
          <span class="highlight-icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
          </span>
          <div>
            <div class="highlight-label">API &amp; Security</div>
            <div class="highlight-value">RESTful Services, JWT Authentication &amp; Role Access</div>
          </div>
        </div>
        <div class="highlight-row">
          <span class="highlight-icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M3 9h18M9 21V9"></path></svg>
          </span>
          <div>
            <div class="highlight-label">Emerging Focus</div>
            <div class="highlight-value">${esc(data.interestLabel)} &amp; Automated Reporting</div>
          </div>
        </div>`;
    }

    // Experience Timeline
    const expTimeline = document.getElementById('experienceTimeline');
    if (expTimeline) {
      expTimeline.innerHTML = (data.experience || [])
        .map(
          (item) => `
        <article class="card timeline-item">
          <div class="timeline-top">
            <h4 class="timeline-title">${esc(item.title)}</h4>
            <span class="timeline-period">${esc(item.period)}</span>
          </div>
          <div class="timeline-org">${esc(item.organization)}</div>
          <ul class="timeline-bullets">
            ${(item.bullets || []).map((b) => `<li>${esc(b)}</li>`).join('')}
          </ul>
          <div class="tag-row">
            ${(item.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
          </div>
        </article>`
        )
        .join('');
    }

    // Education Timeline
    const eduTimeline = document.getElementById('educationTimeline');
    if (eduTimeline) {
      eduTimeline.innerHTML = (data.education || [])
        .map(
          (item) => `
        <article class="card timeline-item">
          <div class="timeline-top">
            <h4 class="timeline-title">${esc(item.degree)}</h4>
            <span class="timeline-period">${esc(item.period)}</span>
          </div>
          <div class="timeline-org">${esc(item.institution)}</div>
          ${item.details ? `<ul class="timeline-bullets"><li>${esc(item.details)}</li></ul>` : ''}
        </article>`
        )
        .join('');
    }

    // Projects Grid
    const projectsGrid = document.getElementById('projectsGrid');
    if (projectsGrid) {
      projectsGrid.innerHTML = (data.projects || [])
        .map((proj) => {
          const cats = (proj.category || 'mern').split(/\s+/);
          const hiddenClass =
            activeProjectFilter === 'all' || cats.includes(activeProjectFilter)
              ? ''
              : ' is-hidden';
          return `
        <article class="card project-card${hiddenClass}" data-category="${esc(proj.category || 'mern')}">
          ${proj.imageUrl ? `
          <div class="project-thumb">
            <img src="${esc(proj.imageUrl)}" alt="${esc(proj.title)} preview" loading="lazy" />
          </div>` : ''}
          <div class="project-top">
            <span class="project-category">${esc(proj.categoryLabel || 'Project')}</span>
            <div class="project-links">
              ${proj.repoUrl ? `
              <a href="${esc(proj.repoUrl)}" target="_blank" rel="noopener noreferrer" class="project-icon-link" aria-label="GitHub repository for ${esc(proj.title || 'project')}" title="Source Code">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"></path></svg>
              </a>` : ''}
              ${proj.liveUrl ? `
              <a href="${esc(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="project-live-link" aria-label="Live site for ${esc(proj.title || 'project')}">
                Live Site
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
              </a>` : ''}
            </div>
          </div>
          <h3 class="project-title">${esc(proj.title || 'Untitled Project')}</h3>
          <p class="project-desc">${esc(proj.description || '')}</p>
          ${proj.impact ? `<div class="project-impact"><strong>Highlights:</strong> ${esc(proj.impact)}</div>` : ''}
          ${(proj.tags && proj.tags.length) ? `<div class="tag-row">${proj.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
        </article>`;
        })
        .join('');
    }

    // Skills
    const renderChips = (id, list) => {
      const el = document.getElementById(id);
      if (el) {
        el.innerHTML = (list || []).map((s) => `<span class="skill-chip">${esc(s)}</span>`).join('');
      }
    };
    renderChips('skillsLanguages', data.skills.languages);
    renderChips('skillsFrameworks', data.skills.frameworks);
    renderChips('skillsDatabases', data.skills.databasesAndTools);

    // Certifications
    const certList = document.getElementById('certList');
    if (certList) {
      certList.innerHTML = (data.certifications || [])
        .map(
          (c) => `
        <div class="cert-item">
          <div>
            <div class="cert-name">${esc(c.name)}</div>
            <div class="cert-issuer">${esc(c.issuer)}</div>
          </div>
          <span class="cert-badge">${esc(c.badge || 'Verified')}</span>
        </div>`
        )
        .join('');
    }

    // Contact List
    const contactList = document.getElementById('contactList');
    if (contactList) {
      const linkedinShort = (data.linkedin || '').replace(/^https?:\/\/(www\.)?/, '');
      const githubShort = (data.github || '').replace(/^https?:\/\/(www\.)?/, '');
      const github2Short = (data.githubSecondary || '').replace(/^https?:\/\/(www\.)?/, '');
      contactList.innerHTML = `
        <div class="contact-item">
          <div class="contact-item-main">
            <span class="contact-item-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>
            </span>
            <div style="min-width:0">
              <span class="contact-item-label">Email</span>
              <a href="mailto:${esc(data.email)}" class="contact-item-value">${esc(data.email)}</a>
            </div>
          </div>
          <button type="button" class="copy-btn" data-copy="${esc(data.email)}">Copy</button>
        </div>

        <div class="contact-item">
          <div class="contact-item-main">
            <span class="contact-item-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            </span>
            <div style="min-width:0">
              <span class="contact-item-label">Phone</span>
              <a href="tel:${esc(data.phone.replace(/\s+/g, ''))}" class="contact-item-value">${esc(data.phone)}</a>
            </div>
          </div>
          <button type="button" class="copy-btn" data-copy="${esc(data.phone)}">Copy</button>
        </div>

        <div class="contact-item">
          <div class="contact-item-main">
            <span class="contact-item-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"></path></svg>
            </span>
            <div style="min-width:0">
              <span class="contact-item-label">LinkedIn</span>
              <a href="${esc(data.linkedin)}" target="_blank" rel="noopener noreferrer" class="contact-item-value">${esc(linkedinShort)}</a>
            </div>
          </div>
        </div>

        <div class="contact-item">
          <div class="contact-item-main">
            <span class="contact-item-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"></path></svg>
            </span>
            <div style="min-width:0">
              <span class="contact-item-label">GitHub (Primary)</span>
              <a href="${esc(data.github)}" target="_blank" rel="noopener noreferrer" class="contact-item-value">${esc(githubShort)}</a>
            </div>
          </div>
        </div>

        ${data.githubSecondary ? `
        <div class="contact-item">
          <div class="contact-item-main">
            <span class="contact-item-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"></path></svg>
            </span>
            <div style="min-width:0">
              <span class="contact-item-label">GitHub (Projects)</span>
              <a href="${esc(data.githubSecondary)}" target="_blank" rel="noopener noreferrer" class="contact-item-value">${esc(github2Short)}</a>
            </div>
          </div>
        </div>` : ''}

        <div class="contact-item">
          <div class="contact-item-main">
            <span class="contact-item-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            </span>
            <div style="min-width:0">
              <span class="contact-item-label">Location</span>
              <span class="contact-item-value">${esc(data.location)}</span>
            </div>
          </div>
        </div>`;
    }

    // Printable Resume Sheet (Classic Serif ATS-Friendly CV Layout)
    const resumeSheet = document.getElementById('resumeSheetContent');
    if (resumeSheet) {
      const cleanUrl = (url) => String(url || '').replace(/\/$/, '');
      const contactLine1 = [
        data.shortLocation || data.location ? `<span>${esc(data.shortLocation || data.location)}</span>` : '',
        data.email ? `<a href="mailto:${esc(data.email)}">${esc(data.email)}</a>` : '',
        data.phone ? `<a href="tel:${esc(data.phone.replace(/\s+/g, ''))}">${esc(data.phone)}</a>` : ''
      ].filter(Boolean);

      const contactLine2 = [
        data.linkedin ? `<a href="${esc(data.linkedin)}" target="_blank" rel="noopener noreferrer">${esc(cleanUrl(data.linkedin))}</a>` : '',
        data.github ? `<a href="${esc(data.github)}" target="_blank" rel="noopener noreferrer">${esc(cleanUrl(data.github))}</a>` : '',
        data.githubSecondary ? `<a href="${esc(data.githubSecondary)}" target="_blank" rel="noopener noreferrer">${esc(cleanUrl(data.githubSecondary))}</a>` : ''
      ].filter(Boolean);

      resumeSheet.setAttribute('data-doc-mode', activeDocMode);
      resumeSheet.innerHTML = `
        <table class="cv-print-frame" role="presentation">
          <thead class="cv-print-head" aria-hidden="true"><tr><td class="cv-page-spacer"></td></tr></thead>
          <tbody class="cv-print-body"><tr><td>
            <header class="cv-header">
              <h3 class="cv-name">${esc(data.name)}</h3>
              ${activeDocMode === 'cv' && data.headlineRole ? `<div class="cv-role-line">${esc(data.headlineRole)}${data.degreeBadge ? ` &nbsp;|&nbsp; ${esc(data.degreeBadge)}` : ''}</div>` : ''}
              ${contactLine1.length ? `<div class="cv-contact-line">${contactLine1.join('<span class="cv-sep">|</span>')}</div>` : ''}
              ${contactLine2.length ? `<div class="cv-contact-line">${contactLine2.join('<span class="cv-sep">|</span>')}</div>` : ''}
            </header>

            ${data.summary ? `
            <section class="cv-section">
              <h4 class="cv-section-title">Professional Summary</h4>
              <p class="cv-summary">${esc(data.summary)}</p>
            </section>` : ''}

            <section class="cv-section">
              <h4 class="cv-section-title">Technical Skills</h4>
              <div class="cv-skills-table">
                ${(data.skills.languages && data.skills.languages.length) ? `<div class="cv-skill-row"><strong>Languages:</strong> <span>${esc(data.skills.languages.join(', '))}</span></div>` : ''}
                ${(data.skills.frameworks && data.skills.frameworks.length) ? `<div class="cv-skill-row"><strong>Frameworks &amp; APIs:</strong> <span>${esc(data.skills.frameworks.join(', '))}</span></div>` : ''}
                ${(data.skills.databasesAndTools && data.skills.databasesAndTools.length) ? `<div class="cv-skill-row"><strong>Databases &amp; Tools:</strong> <span>${esc(data.skills.databasesAndTools.join(', '))}</span></div>` : ''}
              </div>
            </section>

            ${(data.experience && data.experience.length) ? `
            <section class="cv-section">
              <h4 class="cv-section-title">Experience</h4>
              ${data.experience
                .map(
                  (ex) => `
                <div class="cv-entry">
                  <div class="cv-entry-head">
                    <div class="cv-entry-title">${esc(ex.title)}${ex.organization ? ` &ndash; ${esc(ex.organization)}` : ''}</div>
                    <div class="cv-entry-meta">${esc(ex.period || '')}</div>
                  </div>
                  ${(ex.bullets && ex.bullets.length) ? `
                  <ul class="cv-bullets">
                    ${ex.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}
                  </ul>` : ''}
                </div>`
                )
                .join('')}
            </section>` : ''}

            ${(data.projects && data.projects.length) ? `
            <section class="cv-section">
              <h4 class="cv-section-title">Projects</h4>
              ${data.projects
                .map(
                  (pr) => `
                <div class="cv-entry">
                  <div class="cv-entry-head">
                    <div class="cv-entry-title">${esc(pr.title)}</div>
                    <div class="cv-entry-links">
                      ${pr.repoUrl ? `<a href="${esc(pr.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
                      ${pr.liveUrl ? `<a href="${esc(pr.liveUrl)}" target="_blank" rel="noopener noreferrer">Live</a>` : ''}
                    </div>
                  </div>
                  ${(pr.tags && pr.tags.length) ? `<div class="cv-entry-tech-line">${esc(pr.tags.join(', '))}</div>` : ''}
                  <ul class="cv-bullets">
                    ${pr.description ? `<li>${esc(pr.description)}</li>` : ''}
                    ${pr.impact ? `<li>${esc(pr.impact)}</li>` : ''}
                  </ul>
                </div>`
                )
                .join('')}
            </section>` : ''}

            ${(data.education && data.education.length) ? `
            <section class="cv-section">
              <h4 class="cv-section-title">Education</h4>
              ${data.education
                .map(
                  (ed) => `
                <div class="cv-entry">
                  <div class="cv-entry-head">
                    <div class="cv-entry-title">${esc(ed.institution || ed.degree)}</div>
                    <div class="cv-entry-meta">${esc(ed.period || '')}</div>
                  </div>
                  <div class="cv-entry-sub">${esc(ed.degree)}${ed.details ? ` &ndash; ${esc(ed.details)}` : ''}</div>
                </div>`
                )
                .join('')}
            </section>` : ''}

            ${(data.certifications && data.certifications.length) ? `
            <section class="cv-section">
              <h4 class="cv-section-title">Certifications</h4>
              <ul class="cv-cert-bullets">
                ${data.certifications
                  .map(
                    (c) => `
                  <li class="cv-cert-row">
                    <span class="cv-cert-main">
                      <strong>${esc(c.name)}</strong>${c.issuer ? ` &mdash; <span class="cv-cert-issuer">${esc(c.issuer)}</span>` : ''}
                    </span>
                    ${c.badge ? `<span class="cv-cert-badge">${esc(c.badge)}</span>` : ''}
                  </li>`
                  )
                  .join('')}
              </ul>
            </section>` : ''}
          </td></tr></tbody>
          <tfoot class="cv-print-foot" aria-hidden="true"><tr><td class="cv-page-spacer"></td></tr></tfoot>
        </table>`;
    }
  }

  function commitAndRender() {
    store.saveResume(resumeData);
    renderPortfolio(resumeData);
  }

  // -------------------------------------------------------------------------
  // 3. Mobile Drawer & Scroll Spy
  // -------------------------------------------------------------------------
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinksContainer = document.getElementById('navLinks');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  if (mobileMenuBtn && navLinksContainer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = navLinksContainer.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navLinksContainer.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const sections = Array.from(document.querySelectorAll('main section[id]'));
  function updateActiveNav() {
    const scrollPos = window.scrollY + 120;
    let activeId = sections[0]?.id || 'home';
    for (const sec of sections) {
      if (scrollPos >= sec.offsetTop) activeId = sec.id;
    }
    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', target === activeId);
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // -------------------------------------------------------------------------
  // 4. Subtle Hero Typewriter
  // -------------------------------------------------------------------------
  const typedRoleEl = document.getElementById('typedRole');
  let typewriterActive = false;

  if (typedRoleEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typewriterActive = true;
    let roleIdx = 0;
    let charIdx = (resumeData.headlineRole || 'MERN Stack Developer').length;
    let deleting = true;

    const tick = () => {
      const rolePool = [resumeData.headlineRole, ...(resumeData.typingRoles || [])].filter(Boolean);
      const uniqueRoles = Array.from(new Set(rolePool));
      if (!uniqueRoles.length) return;
      const currentRole = uniqueRoles[roleIdx % uniqueRoles.length];

      if (deleting) {
        charIdx = Math.max(0, charIdx - 1);
        typedRoleEl.textContent = currentRole.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % uniqueRoles.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 36);
      } else {
        charIdx++;
        typedRoleEl.textContent = currentRole.slice(0, charIdx);
        if (charIdx >= currentRole.length) {
          deleting = true;
          setTimeout(tick, 2100);
          return;
        }
        setTimeout(tick, 62);
      }
    };

    setTimeout(tick, 2200);
  }

  // -------------------------------------------------------------------------
  // 5. Project Filter Buttons & Delegated Copy Buttons
  // -------------------------------------------------------------------------
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeProjectFilter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderPortfolio(resumeData);
    });
  });

  document.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('.copy-btn');
    if (!copyBtn) return;
    const text = copyBtn.dataset.copy;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const orig = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = orig;
      }, 1800);
    } catch (_) {
      copyBtn.textContent = text;
    }
  });

  // -------------------------------------------------------------------------
  // 6. Contact Form Validation & Mailto Handoff
  // -------------------------------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const subject = document.getElementById('subject').value.trim();
      const message = document.getElementById('message').value.trim();

      if (!name || !email || !subject || !message) {
        formStatus.style.color = '#ef4444';
        formStatus.textContent = 'Please complete all fields before sending.';
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formStatus.style.color = '#ef4444';
        formStatus.textContent = 'Please enter a valid email address.';
        return;
      }

      formStatus.style.color = 'var(--accent-secondary)';
      formStatus.textContent = `Thanks, ${name}! Opening your email client for ${resumeData.email}.`;

      const mailtoBody = `From: ${name} (${email})\n\n${message}`;
      window.location.href = `mailto:${encodeURIComponent(resumeData.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;
      contactForm.reset();
    });
  }

  // -------------------------------------------------------------------------
  // 7. Printable Resume Modal
  // -------------------------------------------------------------------------
  const resumeModal = document.getElementById('resumeModal');
  const openResumeHero = document.getElementById('openResumeHero');
  const closeResumeBtn = document.getElementById('closeResumeBtn');
  const printResumeBtn = document.getElementById('printResumeBtn');
  const editFromModalBtn = document.getElementById('editFromModalBtn');

  function openResumeModal() {
    if (!resumeModal) return;
    resumeModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeResumeModal() {
    if (!resumeModal) return;
    resumeModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  const docModeBtns = Array.from(document.querySelectorAll('.doc-mode-btn'));
  function setDocMode(mode) {
    activeDocMode = mode === 'cv' ? 'cv' : 'resume';
    docModeBtns.forEach((btn) => {
      const isMatch = btn.dataset.docMode === activeDocMode;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    renderPortfolio(resumeData);
  }

  docModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setDocMode(btn.dataset.docMode));
  });

  if (openResumeHero) openResumeHero.addEventListener('click', openResumeModal);
  if (closeResumeBtn) closeResumeBtn.addEventListener('click', closeResumeModal);
  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      const prevTitle = document.title;
      const safeName = (resumeData.name || 'Document').trim().replace(/\s+/g, '_');
      const suffix = activeDocMode === 'cv' ? 'CV' : 'Resume';
      document.title = `${safeName}_${suffix}`;
      const restoreTitle = () => {
        document.title = prevTitle;
        window.removeEventListener('afterprint', restoreTitle);
      };
      window.addEventListener('afterprint', restoreTitle);
      window.print();
      setTimeout(restoreTitle, 1500);
    });
  }
  if (editFromModalBtn) {
    editFromModalBtn.addEventListener('click', () => {
      closeResumeModal();
      openEditor();
    });
  }

  if (resumeModal) {
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) closeResumeModal();
    });
  }

  // -------------------------------------------------------------------------
  // 8. Live Resume Editor Slide-Over Drawer (Instant Real-Time Sync)
  // -------------------------------------------------------------------------
  const editorBackdrop = document.getElementById('editorDrawerBackdrop');
  const openEditorNav = document.getElementById('openEditorNav');
  const closeEditorBtn = document.getElementById('closeEditorBtn');
  const saveCloseEditorBtn = document.getElementById('saveCloseEditorBtn');
  const previewFromEditorBtn = document.getElementById('previewFromEditorBtn');
  const resetResumeBtn = document.getElementById('resetResumeBtn');

  const drawerTabs = Array.from(document.querySelectorAll('.drawer-tab'));
  const drawerPanels = Array.from(document.querySelectorAll('.drawer-panel'));

  function switchDrawerTab(target) {
    drawerTabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === target));
    drawerPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
  }

  drawerTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchDrawerTab(tab.dataset.tab);
    });
  });

  const goToPublishBtn = document.getElementById('goToPublishBtn');
  if (goToPublishBtn) {
    goToPublishBtn.addEventListener('click', () => {
      switchDrawerTab('sync');
    });
  }

  // Basic field bindings
  const basicFieldMap = [
    ['edName', 'name'],
    ['edRole', 'headlineRole'],
    ['edStatusBadge', 'statusBadge'],
    ['edSummary', 'summary'],
    ['edEmail', 'email'],
    ['edPhone', 'phone'],
    ['edLocation', 'location'],
    ['edDegreeBadge', 'degreeBadge'],
    ['edLinkedin', 'linkedin'],
    ['edGithub', 'github'],
    ['edGithub2', 'githubSecondary'],
    ['edPhotoUrl', 'photoUrl']
  ];

  function populateEditorFields() {
    basicFieldMap.forEach(([elId, key]) => {
      const el = document.getElementById(elId);
      if (el) el.value = resumeData[key] || '';
    });

    const langEl = document.getElementById('edSkillsLang');
    const fwEl = document.getElementById('edSkillsFrameworks');
    const dbEl = document.getElementById('edSkillsDb');
    if (langEl) langEl.value = (resumeData.skills.languages || []).join(', ');
    if (fwEl) fwEl.value = (resumeData.skills.frameworks || []).join(', ');
    if (dbEl) dbEl.value = (resumeData.skills.databasesAndTools || []).join(', ');

    renderExpEditor();
    renderProjEditor();
    renderEduEditor();
    renderCertEditor();
  }

  basicFieldMap.forEach(([elId, key]) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.addEventListener('input', () => {
      resumeData[key] = el.value;
      if (key === 'location') {
        resumeData.shortLocation = el.value.split(',').slice(0, 2).join(',').trim() || el.value;
      }
      commitAndRender();
    });
  });

  // Skills live input listeners
  [
    ['edSkillsLang', 'languages'],
    ['edSkillsFrameworks', 'frameworks'],
    ['edSkillsDb', 'databasesAndTools']
  ].forEach(([elId, key]) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.addEventListener('input', () => {
      resumeData.skills[key] = splitCsv(el.value);
      commitAndRender();
    });
  });

  // Photo upload & reset
  const edPhotoFile = document.getElementById('edPhotoFile');
  const resetPhotoBtn = document.getElementById('resetPhotoBtn');
  if (edPhotoFile) {
    edPhotoFile.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resumeData.photoUrl = reader.result;
          const urlInput = document.getElementById('edPhotoUrl');
          if (urlInput) urlInput.value = '(Uploaded Image)';
          commitAndRender();
          showToast('Profile photo updated');
        }
      };
      reader.readAsDataURL(file);
    });
  }
  if (resetPhotoBtn) {
    resetPhotoBtn.addEventListener('click', () => {
      resumeData.photoUrl = 'assets/avatar-placeholder.svg';
      const urlInput = document.getElementById('edPhotoUrl');
      if (urlInput) urlInput.value = resumeData.photoUrl;
      commitAndRender();
      showToast('Photo reset to placeholder');
    });
  }

  // Repeatable List Editors
  function renderExpEditor() {
    const host = document.getElementById('expEditorList');
    if (!host) return;
    host.innerHTML = (resumeData.experience || [])
      .map(
        (ex, i) => `
      <div class="editor-fieldset" data-exp-idx="${i}">
        <div class="editor-fieldset-head">
          <span class="editor-fieldset-title">Experience #${i + 1}</span>
          <button type="button" class="btn-danger-sm" data-remove-exp="${i}">Remove</button>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Role Title</label>
            <input type="text" class="form-control" data-exp-field="title" value="${esc(ex.title)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Period</label>
            <input type="text" class="form-control" data-exp-field="period" value="${esc(ex.period)}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Company / Organization</label>
          <input type="text" class="form-control" data-exp-field="organization" value="${esc(ex.organization)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Highlights (one bullet per line)</label>
          <textarea class="form-control" style="min-height:85px" data-exp-field="bullets">${esc((ex.bullets || []).join('\n'))}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Tech Tags (comma-separated)</label>
          <input type="text" class="form-control" data-exp-field="tags" value="${esc((ex.tags || []).join(', '))}" />
        </div>
      </div>`
      )
      .join('');
  }

  function renderProjEditor() {
    const host = document.getElementById('projEditorList');
    if (!host) return;
    const categoryOptions = [
      { value: 'mern', label: 'MERN Stack' },
      { value: 'enterprise', label: 'Enterprise' },
      { value: 'ai', label: 'AI & Analytics' },
      { value: 'mern ai', label: 'MERN Stack · AI' },
      { value: 'mern enterprise', label: 'Enterprise · MERN' },
      { value: 'enterprise ai', label: 'AI & Analytics · ERP' }
    ];

    host.innerHTML = (resumeData.projects || [])
      .map((pr, i) => {
        const headingLabel = pr.title ? `Project #${i + 1} — ${pr.title}` : `Project #${i + 1} (New)`;
        const currentCat = pr.category || 'mern';
        const hasStandardCat = categoryOptions.some((opt) => opt.value === currentCat);
        const optionsMarkup = [
          ...categoryOptions,
          ...(!hasStandardCat ? [{ value: currentCat, label: currentCat }] : [])
        ]
          .map(
            (opt) =>
              `<option value="${esc(opt.value)}"${opt.value === currentCat ? ' selected' : ''}>${esc(opt.label)}</option>`
          )
          .join('');

        return `
      <div class="editor-fieldset" data-proj-idx="${i}">
        <div class="editor-fieldset-head">
          <span class="editor-fieldset-title">${esc(headingLabel)}</span>
          <button type="button" class="btn-danger-sm" data-remove-proj="${i}">Remove</button>
        </div>
        <div class="form-group">
          <label class="form-label">Project Title</label>
          <input type="text" class="form-control" data-proj-field="title" value="${esc(pr.title || '')}" placeholder="e.g. Portfolio Website" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Category Filter</label>
            <select class="form-control" data-proj-field="category">
              ${optionsMarkup}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Badge Label</label>
            <input type="text" class="form-control" data-proj-field="categoryLabel" value="${esc(pr.categoryLabel || '')}" placeholder="e.g. Full-Stack Web" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea class="form-control" style="min-height:76px" data-proj-field="description" placeholder="Summarize what you built, core features, and purpose...">${esc(pr.description || '')}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Key Highlight / Architecture</label>
          <input type="text" class="form-control" data-proj-field="impact" value="${esc(pr.impact || '')}" placeholder="e.g. Built with REST APIs, JWT auth, and responsive UI" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">GitHub Repo URL</label>
            <input type="url" class="form-control" data-proj-field="repoUrl" value="${esc(pr.repoUrl || '')}" placeholder="https://github.com/username/repo" />
          </div>
          <div class="form-group">
            <label class="form-label">Live Site URL (optional)</label>
            <input type="url" class="form-control" data-proj-field="liveUrl" value="${esc(pr.liveUrl || '')}" placeholder="https://..." />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Tech Stack Tags (comma-separated)</label>
          <input type="text" class="form-control" data-proj-field="tags" value="${esc((pr.tags || []).join(', '))}" placeholder="e.g. HTML, CSS, JavaScript" />
        </div>
        <div class="form-group">
          <label class="form-label">Preview Image (optional)</label>
          ${pr.imageUrl ? `
          <div class="editor-thumb-preview">
            <img src="${esc(pr.imageUrl)}" alt="Preview" />
            <span class="editor-thumb-meta">${esc(pr.imageUrl.startsWith('data:') ? 'Uploaded image' : pr.imageUrl)}</span>
            <button type="button" class="btn-danger-sm" data-clear-proj-img="${i}" style="margin-left:auto">Clear</button>
          </div>` : ''}
          <input type="text" class="form-control" data-proj-field="imageUrl" value="${esc(pr.imageUrl && !pr.imageUrl.startsWith('data:') ? pr.imageUrl : '')}" placeholder="assets/projects/my-project.jpg or upload below" />
          <div class="photo-upload-row">
            <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
              Upload Image
              <input type="file" accept="image/*" class="sr-only" data-proj-upload="${i}" />
            </label>
          </div>
        </div>
      </div>`;
      })
      .join('');
  }

  function renderEduEditor() {
    const host = document.getElementById('eduEditorList');
    if (!host) return;
    host.innerHTML = (resumeData.education || [])
      .map(
        (ed, i) => `
      <div class="editor-fieldset" data-edu-idx="${i}">
        <div class="editor-fieldset-head">
          <span class="editor-fieldset-title">Education #${i + 1}</span>
          <button type="button" class="btn-danger-sm" data-remove-edu="${i}">Remove</button>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Degree / Certificate</label>
            <input type="text" class="form-control" data-edu-field="degree" value="${esc(ed.degree)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Years / Period</label>
            <input type="text" class="form-control" data-edu-field="period" value="${esc(ed.period)}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">School / College</label>
          <input type="text" class="form-control" data-edu-field="institution" value="${esc(ed.institution)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Details / Score</label>
          <input type="text" class="form-control" data-edu-field="details" value="${esc(ed.details || '')}" />
        </div>
      </div>`
      )
      .join('');
  }

  function renderCertEditor() {
    const host = document.getElementById('certEditorList');
    if (!host) return;
    host.innerHTML = (resumeData.certifications || [])
      .map(
        (c, i) => `
      <div class="editor-fieldset" data-cert-idx="${i}">
        <div class="editor-fieldset-head">
          <span class="editor-fieldset-title">Certification #${i + 1}</span>
          <button type="button" class="btn-danger-sm" data-remove-cert="${i}">Remove</button>
        </div>
        <div class="form-group">
          <label class="form-label">Certification Name</label>
          <input type="text" class="form-control" data-cert-field="name" value="${esc(c.name)}" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Issuer / Topic</label>
            <input type="text" class="form-control" data-cert-field="issuer" value="${esc(c.issuer)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Badge Label</label>
            <input type="text" class="form-control" data-cert-field="badge" value="${esc(c.badge)}" />
          </div>
        </div>
      </div>`
      )
      .join('');
  }

  // Event delegation for live inputs in Experience, Projects, Education, Certs
  const drawerBody = document.querySelector('.drawer-body');
  if (drawerBody) {
    drawerBody.addEventListener('input', (e) => {
      const expCard = e.target.closest('[data-exp-idx]');
      if (expCard) {
        const idx = Number(expCard.dataset.expIdx);
        const field = e.target.dataset.expField;
        if (field === 'bullets') resumeData.experience[idx].bullets = splitLines(e.target.value);
        else if (field === 'tags') resumeData.experience[idx].tags = splitCsv(e.target.value);
        else if (field) resumeData.experience[idx][field] = e.target.value;
        commitAndRender();
        return;
      }

      const projCard = e.target.closest('[data-proj-idx]');
      if (projCard) {
        const idx = Number(projCard.dataset.projIdx);
        const field = e.target.dataset.projField;
        if (field === 'tags') {
          resumeData.projects[idx].tags = splitCsv(e.target.value);
        } else if (field) {
          resumeData.projects[idx][field] = e.target.value;
          if (field === 'title') {
            const titleEl = projCard.querySelector('.editor-fieldset-title');
            if (titleEl) {
              titleEl.textContent = e.target.value
                ? `Project #${idx + 1} — ${e.target.value}`
                : `Project #${idx + 1} (New)`;
            }
          }
        }
        commitAndRender();
        return;
      }

      const eduCard = e.target.closest('[data-edu-idx]');
      if (eduCard) {
        const idx = Number(eduCard.dataset.eduIdx);
        const field = e.target.dataset.eduField;
        if (field) resumeData.education[idx][field] = e.target.value;
        commitAndRender();
        return;
      }

      const certCard = e.target.closest('[data-cert-idx]');
      if (certCard) {
        const idx = Number(certCard.dataset.certIdx);
        const field = e.target.dataset.certField;
        if (field) resumeData.certifications[idx][field] = e.target.value;
        commitAndRender();
      }
    });

    drawerBody.addEventListener('change', (e) => {
      const projCard = e.target.closest('[data-proj-idx]');
      if (projCard && e.target.tagName === 'SELECT' && e.target.dataset.projField === 'category') {
        const idx = Number(projCard.dataset.projIdx);
        resumeData.projects[idx].category = e.target.value;
        commitAndRender();
        return;
      }

      const uploadInput = e.target.closest('[data-proj-upload]');
      if (!uploadInput) return;
      const idx = Number(uploadInput.dataset.projUpload);
      const file = uploadInput.files?.[0];
      if (!file || !resumeData.projects[idx]) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resumeData.projects[idx].imageUrl = reader.result;
          renderProjEditor();
          commitAndRender();
          showToast('Project image updated');
        }
      };
      reader.readAsDataURL(file);
    });

    drawerBody.addEventListener('click', (e) => {
      const clearImgBtn = e.target.closest('[data-clear-proj-img]');
      if (clearImgBtn) {
        const idx = Number(clearImgBtn.dataset.clearProjImg);
        if (resumeData.projects[idx]) {
          resumeData.projects[idx].imageUrl = '';
          renderProjEditor();
          commitAndRender();
        }
        return;
      }
      const rmExp = e.target.closest('[data-remove-exp]');
      if (rmExp) {
        resumeData.experience.splice(Number(rmExp.dataset.removeExp), 1);
        renderExpEditor();
        commitAndRender();
        return;
      }
      const rmProj = e.target.closest('[data-remove-proj]');
      if (rmProj) {
        resumeData.projects.splice(Number(rmProj.dataset.removeProj), 1);
        renderProjEditor();
        commitAndRender();
        return;
      }
      const rmEdu = e.target.closest('[data-remove-edu]');
      if (rmEdu) {
        resumeData.education.splice(Number(rmEdu.dataset.removeEdu), 1);
        renderEduEditor();
        commitAndRender();
        return;
      }
      const rmCert = e.target.closest('[data-remove-cert]');
      if (rmCert) {
        resumeData.certifications.splice(Number(rmCert.dataset.removeCert), 1);
        renderCertEditor();
        commitAndRender();
      }
    });
  }

  // Add item buttons (append blank entry & focus new card)
  function focusNewCard(containerId, selector) {
    const host = document.getElementById(containerId);
    if (!host || !host.lastElementChild) return;
    host.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const firstInput = host.lastElementChild.querySelector(selector);
    if (firstInput) firstInput.focus();
  }

  const addExpBtn = document.getElementById('addExpBtn');
  if (addExpBtn) {
    addExpBtn.addEventListener('click', () => {
      resumeData.experience.push({
        title: '',
        organization: '',
        period: '',
        bullets: [],
        tags: []
      });
      renderExpEditor();
      commitAndRender();
      focusNewCard('expEditorList', 'input[data-exp-field="title"]');
    });
  }

  const addProjBtn = document.getElementById('addProjBtn');
  if (addProjBtn) {
    addProjBtn.addEventListener('click', () => {
      resumeData.projects.push({
        title: '',
        category: 'mern',
        categoryLabel: '',
        description: '',
        impact: '',
        tags: [],
        repoUrl: '',
        liveUrl: '',
        imageUrl: ''
      });
      renderProjEditor();
      commitAndRender();
      focusNewCard('projEditorList', 'input[data-proj-field="title"]');
    });
  }

  const addEduBtn = document.getElementById('addEduBtn');
  if (addEduBtn) {
    addEduBtn.addEventListener('click', () => {
      resumeData.education.push({
        degree: '',
        institution: '',
        period: '',
        details: ''
      });
      renderEduEditor();
      commitAndRender();
      focusNewCard('eduEditorList', 'input[data-edu-field="degree"]');
    });
  }

  const addCertBtn = document.getElementById('addCertBtn');
  if (addCertBtn) {
    addCertBtn.addEventListener('click', () => {
      resumeData.certifications.push({
        name: '',
        issuer: '',
        badge: 'Verified'
      });
      renderCertEditor();
      commitAndRender();
      focusNewCard('certEditorList', 'input[data-cert-field="name"]');
    });
  }

  // Export & Import for permanent static deployment
  function triggerDownload(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const exportJsonBtn = document.getElementById('exportJsonBtn');
  if (exportJsonBtn) {
    exportJsonBtn.addEventListener('click', () => {
      triggerDownload('resume-data.json', JSON.stringify(resumeData, null, 2), 'application/json');
      showToast('Exported resume-data.json');
    });
  }

  function buildResumeStoreJs(data) {
    return `(() => {\n  'use strict';\n  const STORAGE_KEY = 'aditi_portfolio_resume_v6';\n  const CODE_HASH_KEY = \`\${STORAGE_KEY}_code_hash\`;\n  const DEFAULT_RESUME = ${JSON.stringify(data, null, 2)};\n  function computeDefaultHash() {\n    const str = JSON.stringify(DEFAULT_RESUME);\n    let hash = 2166136261;\n    for (let i = 0; i < str.length; i += 1) {\n      hash ^= str.charCodeAt(i);\n      hash = Math.imul(hash, 16777619);\n    }\n    return (hash >>> 0).toString(36);\n  }\n  function cloneDefault() { return JSON.parse(JSON.stringify(DEFAULT_RESUME)); }\n  function loadResume() {\n    try {\n      const currentHash = computeDefaultHash();\n      const savedHash = localStorage.getItem(CODE_HASH_KEY);\n      if (savedHash !== currentHash) {\n        localStorage.removeItem(STORAGE_KEY);\n        localStorage.setItem(CODE_HASH_KEY, currentHash);\n        return cloneDefault();\n      }\n      const raw = localStorage.getItem(STORAGE_KEY);\n      if (!raw) return cloneDefault();\n      const parsed = JSON.parse(raw);\n      return { ...cloneDefault(), ...parsed, skills: { ...cloneDefault().skills, ...(parsed.skills || {}) } };\n    } catch (_) { return cloneDefault(); }\n  }\n  function saveResume(data) {\n    try {\n      localStorage.setItem(CODE_HASH_KEY, computeDefaultHash());\n      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));\n      return true;\n    } catch (_) { return false; }\n  }\n  function resetResume() {\n    try {\n      localStorage.removeItem(STORAGE_KEY);\n      localStorage.setItem(CODE_HASH_KEY, computeDefaultHash());\n    } catch (_) {}\n    return cloneDefault();\n  }\n  window.ResumeStore = { DEFAULT_RESUME, loadResume, saveResume, resetResume, cloneDefault };\n})();\n`;
  }

  function encodeUtf8Base64(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function parseDataImageUrl(dataUrl) {
    const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl || '');
    if (!match) return null;
    const rawExt = match[1].toLowerCase();
    const ext = rawExt === 'jpeg' ? 'jpg' : rawExt === 'svg+xml' ? 'svg' : rawExt;
    return { ext, base64: match[2] };
  }

  async function checkGitHubAccess(token, repo, branch) {
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json'
    };

    const userRes = await fetch('https://api.github.com/user', { headers });
    if (!userRes.ok) {
      throw new Error('Invalid or expired GitHub token. Please generate a new token.');
    }
    const userData = await userRes.json();

    const repoRes = await fetch(`https://api.github.com/repos/${repo}`, { headers });
    if (!repoRes.ok) {
      throw new Error(
        `Token (@${userData.login}) cannot access ${repo}. Ensure you are logged in as the repo owner and granted access.`
      );
    }
    const repoData = await repoRes.json();
    if (repoData.permissions && repoData.permissions.push === false) {
      throw new Error(
        `Token belongs to @${userData.login}, which only has read access to ${repo}. Create a Classic token with "repo" scope (or Fine-grained token with Contents: Read & write) as @AditiBhalme.`
      );
    }

    const branchRes = await fetch(`https://api.github.com/repos/${repo}/branches/${encodeURIComponent(branch)}`, { headers });
    if (!branchRes.ok) {
      throw new Error(`Branch "${branch}" not found in ${repo}.`);
    }
    return userData.login;
  }

  async function putGitHubFile(token, repo, branch, filePath, base64Content, commitMessage) {
    const apiBase = `https://api.github.com/repos/${repo}/contents/${filePath}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };

    let sha;
    const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(branch)}`, { headers });
    if (getRes.ok) {
      const existing = await getRes.json();
      sha = existing.sha;
    } else if (getRes.status !== 404) {
      const err = await getRes.json().catch(() => ({}));
      throw new Error(err.message || `GitHub read failed (${getRes.status})`);
    }

    const putRes = await fetch(apiBase, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: commitMessage,
        content: base64Content,
        branch,
        ...(sha ? { sha } : {})
      })
    });
    if (!putRes.ok) {
      const err = await putRes.json().catch(() => ({}));
      throw new Error(err.message || `GitHub update failed (${putRes.status})`);
    }
    return putRes.json();
  }

  const GH_TOKEN_STORAGE_KEY = 'aditi_portfolio_gh_token';
  const GH_REPO_STORAGE_KEY = 'aditi_portfolio_gh_repo';
  const GH_BRANCH_STORAGE_KEY = 'aditi_portfolio_gh_branch';
  const ghRepoInput = document.getElementById('ghRepoInput');
  const ghBranchInput = document.getElementById('ghBranchInput');
  const ghTokenInput = document.getElementById('ghTokenInput');
  const publishGithubBtn = document.getElementById('publishGithubBtn');
  const clearGhTokenBtn = document.getElementById('clearGhTokenBtn');
  const publishStatus = document.getElementById('publishStatus');

  if (clearGhTokenBtn) {
    clearGhTokenBtn.addEventListener('click', () => {
      if (ghTokenInput) ghTokenInput.value = '';
      try {
        localStorage.removeItem(GH_TOKEN_STORAGE_KEY);
      } catch (_) {
        // Ignore storage failures
      }
      if (publishStatus) publishStatus.textContent = 'Token cleared. Paste a Classic token (ghp_...) from @AditiBhalme.';
      showToast('Token cleared');
    });
  }

  try {
    const savedToken = localStorage.getItem(GH_TOKEN_STORAGE_KEY);
    const savedRepo = localStorage.getItem(GH_REPO_STORAGE_KEY);
    const savedBranch = localStorage.getItem(GH_BRANCH_STORAGE_KEY);
    if (ghTokenInput && savedToken) ghTokenInput.value = savedToken;
    if (ghRepoInput && savedRepo) ghRepoInput.value = savedRepo;
    if (ghBranchInput && savedBranch) ghBranchInput.value = savedBranch;
  } catch (_) {
    // Ignore storage failures
  }

  if (publishGithubBtn) {
    publishGithubBtn.addEventListener('click', async () => {
      const token = (ghTokenInput?.value || '').trim();
      const repo = (ghRepoInput?.value || 'AditiBhalme/My-Portfolio').trim();
      const branch = (ghBranchInput?.value || 'main').trim();
      if (!token) {
        if (publishStatus) publishStatus.textContent = 'Please enter your GitHub Personal Access Token first.';
        showToast('GitHub token required');
        return;
      }

      try {
        localStorage.setItem(GH_TOKEN_STORAGE_KEY, token);
        localStorage.setItem(GH_REPO_STORAGE_KEY, repo);
        localStorage.setItem(GH_BRANCH_STORAGE_KEY, branch);
      } catch (_) {
        // Ignore storage failures
      }

      publishGithubBtn.disabled = true;
      const originalLabel = publishGithubBtn.textContent;
      publishGithubBtn.textContent = 'Publishing...';
      if (publishStatus) publishStatus.textContent = 'Verifying GitHub token and repository access...';

      try {
        const ghUser = await checkGitHubAccess(token, repo, branch);
        const publishData = JSON.parse(JSON.stringify(resumeData));
        const cacheBust = Date.now();

        const profileImg = parseDataImageUrl(publishData.photoUrl);
        if (profileImg) {
          const profilePath = `assets/profile.${profileImg.ext}`;
          if (publishStatus) publishStatus.textContent = `Uploading ${profilePath} as @${ghUser}...`;
          await putGitHubFile(token, repo, branch, profilePath, profileImg.base64, 'Update profile photo from Live Editor');
          publishData.photoUrl = `${profilePath}?v=${cacheBust}`;
        }

        if (Array.isArray(publishData.projects)) {
          for (let i = 0; i < publishData.projects.length; i += 1) {
            const projImg = parseDataImageUrl(publishData.projects[i].imageUrl);
            if (projImg) {
              const projPath = `assets/projects/project-${i + 1}.${projImg.ext}`;
              if (publishStatus) publishStatus.textContent = `Uploading ${projPath}...`;
              await putGitHubFile(token, repo, branch, projPath, projImg.base64, `Update project ${i + 1} preview image`);
              publishData.projects[i].imageUrl = `${projPath}?v=${cacheBust}`;
            }
          }
        }

        if (publishStatus) publishStatus.textContent = 'Publishing resume data...';
        const storeJs = buildResumeStoreJs(publishData);
        await putGitHubFile(
          token,
          repo,
          branch,
          'js/resume-store.js',
          encodeUtf8Base64(storeJs),
          'Publish portfolio updates from Live Editor'
        );

        resumeData = publishData;
        store.saveResume(resumeData);
        populateEditorFields();
        renderPortfolio(resumeData);
        if (publishStatus) {
          publishStatus.textContent =
            `Published to ${repo} (${branch})! GitHub Pages is rebuilding — all devices will see your changes in ~30–60 seconds.`;
        }
        showToast('Published live to all devices!');
      } catch (err) {
        if (publishStatus) {
          const isPatPerm = /resource not accessible by personal access token/i.test(err.message || '');
          publishStatus.textContent = isPatPerm
            ? 'Publish failed: That token lacks write access. Click "Clear Token", create a Classic token (ghp_...) at github.com/settings/tokens/new as @AditiBhalme with "repo" checked, and paste it.'
            : `Publish failed: ${err.message}`;
        }
        showToast('Publish failed');
      } finally {
        publishGithubBtn.disabled = false;
        publishGithubBtn.textContent = originalLabel;
      }
    });
  }

  const exportStoreJsBtn = document.getElementById('exportStoreJsBtn');
  if (exportStoreJsBtn) {
    exportStoreJsBtn.addEventListener('click', () => {
      const content = buildResumeStoreJs(resumeData);
      triggerDownload('resume-store.js', content, 'application/javascript');
      showToast('Downloaded updated js/resume-store.js');
    });
  }

  const importJsonFile = document.getElementById('importJsonFile');
  if (importJsonFile) {
    importJsonFile.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          resumeData = {
            ...store.cloneDefault(),
            ...parsed,
            skills: { ...store.cloneDefault().skills, ...(parsed.skills || {}) }
          };
          populateEditorFields();
          commitAndRender();
          showToast('Resume JSON imported and applied');
        } catch (_) {
          showToast('Invalid JSON file');
        }
      };
      reader.readAsText(file);
    });
  }

  // Open / Close / Reset Editor Drawer
  function openEditor() {
    if (!editorBackdrop) return;
    populateEditorFields();
    editorBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeEditor() {
    if (!editorBackdrop) return;
    editorBackdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (openEditorNav) openEditorNav.addEventListener('click', openEditor);
  if (closeEditorBtn) closeEditorBtn.addEventListener('click', closeEditor);
  if (saveCloseEditorBtn) {
    saveCloseEditorBtn.addEventListener('click', () => {
      commitAndRender();
      closeEditor();
      showToast('Portfolio updated');
    });
  }
  if (previewFromEditorBtn) {
    previewFromEditorBtn.addEventListener('click', () => {
      closeEditor();
      openResumeModal();
    });
  }
  if (resetResumeBtn) {
    resetResumeBtn.addEventListener('click', () => {
      resumeData = store.resetResume();
      populateEditorFields();
      renderPortfolio(resumeData);
      showToast('Reset to original resume');
    });
  }
  if (editorBackdrop) {
    editorBackdrop.addEventListener('click', (e) => {
      if (e.target === editorBackdrop) closeEditor();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeResumeModal();
      closeEditor();
    }
  });

  // Initial Hydrate
  renderPortfolio(resumeData);
  updateActiveNav();
})();
