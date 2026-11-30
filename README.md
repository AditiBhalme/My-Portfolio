# Aditi Bhalme — Live-Editable IT Professional Portfolio

A clean, static **HTML5 / CSS3 / Vanilla JavaScript** portfolio website (**no Vite, no React, no build tools**) featuring **Day Mode (Light)**, **Night Mode (Dark)**, and a built-in **Live Resume Editor** so resume updates appear across the website and printable PDF view immediately.

## Key Features
- **Zero-Build Static Website:** Open `index.html` directly in any browser or deploy straight to GitHub Pages / Netlify.
- **Instant Live Resume Editing:** Click **Edit Resume** in the top navigation bar to update your bio, photo, experience, projects, education, skills, and certifications—every edit updates the live page and printable resume in real time and persists in `localStorage`.
- **Permanent Publish Export:** Use **Export / Import → Download `resume-store.js`** inside the editor drawer and replace `js/resume-store.js` before pushing to GitHub/Netlify so every visitor sees your updated resume.
- **Day & Night Themes:** Switch seamlessly between dark cyber-engineering (**Night Mode**) and executive navy-teal (**Day Mode**).

## Structure
- `index.html` — Semantic portfolio layout, printable Resume modal, and Live Resume Editor drawer.
- `css/styles.css` — Dual Day/Night CSS variables, responsive layouts, editor drawer styling, and `@media print` rules.
- `js/resume-store.js` — Seeded resume data (`DEFAULT_RESUME`) and `localStorage` persistence helpers.
- `js/main.js` — Real-time portfolio renderer, editor drawer bindings, project filters, theme switcher, and contact form handler.
- `assets/avatar-placeholder.svg` — Default portrait image (can also be replaced live inside **Edit Resume → Basic & Photo → Upload Photo**).
