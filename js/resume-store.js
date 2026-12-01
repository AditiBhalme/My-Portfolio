(() => {
  'use strict';

  const STORAGE_KEY = 'aditi_portfolio_resume_v6';

  /**
   * Default resume profile seeded from Aditi Bhalme's resume.
   * Users can edit any field live in the browser via the "Edit Resume" drawer,
   * or export/update this file for permanent static deployment.
   */
  const DEFAULT_RESUME = {
    name: 'Aditi Bhalme',
    brandTag: '.DEV',
    statusBadge: 'OPEN TO FULL-STACK & MERN DEVELOPER ROLES',
    eyebrow: 'System.Init(); // Full-Stack Software Developer',
    headlineRole: 'MERN Stack Developer',
    typingRoles: [
      'MERN Stack Developer',
      'Full-Stack Web Developer',
      'React.js & Node.js Engineer',
      'AI-Driven App Builder'
    ],
    summary:
      'MERN Stack Developer with internship experience and hands-on knowledge of React.js, Node.js, Express.js, JavaScript, and MongoDB. Skilled in building full-stack web applications, REST APIs, JWT authentication, and responsive interfaces with an interest in AI-driven solutions and scalable software development.',
    location: 'Nagpur, Maharashtra, India',
    shortLocation: 'Nagpur, Maharashtra',
    degreeBadge: 'B.Tech in IT',
    coreStackLabel: 'React · Node · MongoDB',
    interestLabel: 'AI & Scalable Apps',
    profileId: 'B.TECH IT · 2027',
    photoUrl: 'assets/avatar-placeholder.svg',
    email: 'bhalmeaditi@gmail.com',
    phone: '+91-7385209305',
    linkedin: 'https://www.linkedin.com/in/aditi-bhalme-194739305/',
    github: 'https://github.com/AditiBhalme',
    githubSecondary: 'https://github.com/Aditi5160',
    metrics: [
      { value: '4+', label: 'Full-Stack & AI Projects' },
      { value: '50%', label: 'Faster Invoice Retrieval' },
      { value: 'MERN', label: 'Certified Stack Developer' }
    ],
    aboutParagraphs: [
      'I am an Information Technology undergraduate and MERN Stack Developer with industry internship experience at Fourise Software Solutions Pvt. Ltd., where I built responsive interfaces, POS reservation workflows, and billing modules integrated with backend APIs.',
      'Across personal and academic engineering projects—from e-commerce and music streaming platforms to cotton industry management systems and generative-AI ERP frameworks—I focus on clean architecture, JWT-secured endpoints, and reliable CRUD operations.',
      'I enjoy working in Agile Scrum teams and continuously expanding my skills in full-stack JavaScript, Java, AI-powered querying, and data visualization.'
    ],
    skills: {
      languages: ['Java', 'JavaScript', 'HTML', 'CSS'],
      frameworks: ['React.js', 'Node.js', 'Express.js', 'Bootstrap', 'REST APIs', 'JWT Authentication'],
      databasesAndTools: ['MongoDB', 'Git', 'GitHub', 'VS Code', 'Agile Scrum']
    },
    experience: [
      {
        title: 'Frontend-Focused Full Stack Developer Intern',
        organization: 'Fourise Software Solutions Pvt. Ltd.',
        period: 'Apr 2025 – Jul 2025',
        bullets: [
          'Developed responsive web pages using HTML, CSS, JavaScript, and Bootstrap.',
          'Built POS system features for table allocation and reservations.',
          'Developed a billing module that reduced invoice retrieval time by 50%.',
          'Connected frontend applications with backend APIs for data management.',
          'Improved website navigation and overall user experience.',
          'Collaborated with the development team using Agile Scrum practices.'
        ],
        tags: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'REST APIs', 'Agile Scrum']
      }
    ],
    education: [
      {
        degree: 'B.Tech in Information Technology',
        institution: 'Tulsiramji Gaikwad Patil College of Engineering and Technology, Nagpur',
        period: '2023 – 2027',
        details: 'Currently Pursuing — focusing on full-stack web development, databases, and scalable software engineering.'
      },
      {
        degree: 'HSC (12th) — Information Technology',
        institution: 'Insight Junior College, Jamtha, Nagpur',
        period: '2022 – 2023',
        details: 'Percentage: 52.57% — Information Technology stream.'
      },
      {
        degree: 'SSC (10th) — State Board',
        institution: 'St. Claret English Medium School, Chimur',
        period: '2020 – 2021',
        details: 'Percentage: 56.60% — State Board.'
      }
    ],
    projects: [
      {
        title: 'Amazona Clone — E-Commerce Platform',
        category: 'mern',
        categoryLabel: 'MERN Stack',
        description:
          'Full-stack e-commerce application with product catalogs, shopping cart, checkout flow, user authentication, product search, filtering, and admin product/order management.',
        impact: 'REST APIs and JWT authentication securing users, products, carts, and orders.',
        tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
        repoUrl: 'https://github.com/Aditi5160/Amazone-Clone',
        liveUrl: 'https://aditi5160.github.io/Amazone-Clone/',
        imageUrl: 'assets/projects/amazona-clone.jpg'
      },
      {
        title: 'Spotify Clone — Music Streaming App',
        category: 'mern',
        categoryLabel: 'MERN Stack',
        description:
          'Interactive music streaming web app featuring playlists, favorites, recently played tracking, music search, and responsive audio playback controls.',
        impact: 'REST APIs and JWT-protected sessions for users, songs, albums, and playlists.',
        tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST API'],
        repoUrl: 'https://github.com/Aditi5160/Spotify-Clone',
        liveUrl: 'https://aditi5160.github.io/Spotify-Clone/',
        imageUrl: 'assets/projects/spotify-clone.jpg'
      },
      {
        title: 'CCIC Website — Cotton Industry Management',
        category: 'mern enterprise',
        categoryLabel: 'Enterprise · MERN',
        description:
          'MERN-based operational system built to manage farmer records, cotton purchases, inventory tracking, and sales workflows with fast search, filtering, and reporting.',
        impact: 'JWT login, structured REST APIs, and full CRUD operations for rapid record lookup.',
        tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'CRUD'],
        repoUrl: 'https://github.com/AditiBhalme',
        imageUrl: 'assets/projects/ccic-system.jpg'
      },
      {
        title: 'ERPGen — Generative AI ERP Framework',
        category: 'enterprise ai',
        categoryLabel: 'AI & Analytics · ERP',
        description:
          'AI-powered ERP platform enabling natural-language student data querying with multi-condition filtering, dynamic dashboards, statistical charts, and Excel imports.',
        impact: 'JWT authentication, RESTful CRUD APIs, Excel bulk import, and automated report generation.',
        tags: ['Generative AI', 'REST APIs', 'JWT Auth', 'Dashboards', 'Excel Import'],
        repoUrl: 'https://github.com/AditiBhalme/GenERP',
        liveUrl: 'https://aditibhalme.github.io/GenERP/',
        imageUrl: 'assets/projects/erpgen-ai.jpg'
      },
      {
        title: 'My-Portfolio',
        category: 'mern ai',
        categoryLabel: 'Portfolio · AI',
        description:
          'Interactive developer portfolio and live resume builder featuring real-time section editing, AI-assisted workflows, dynamic project category filtering, and one-click Resume/CV PDF export.',
        impact:
          'Built with a Live Resume Editor, localStorage persistence, responsive UI, and printable PDF CV generation.',
        tags: ['HTML5', 'CSS3', 'JavaScript', 'AI', 'PDF Export'],
        repoUrl: 'https://github.com/AditiBhalme/My-Portfolio',
        liveUrl: 'https://aditibhalme.github.io/My-Portfolio/',
        imageUrl: 'https://i.postimg.cc/6qFH28s8/Screenshot-2026-11-30-213229.png'
      }
    ],
    certifications: [
      {
        name: 'MERN Stack Development Certificate',
        issuer: 'Frontend Development and Database Basics',
        badge: 'Certified'
      },
      {
        name: 'POS & Billing Systems Engineering',
        issuer: 'Fourise Software Solutions Internship',
        badge: '50% Faster'
      },
      {
        name: 'Full-Stack Authentication & CRUD APIs',
        issuer: 'JWT, Express.js & MongoDB Workflows',
        badge: 'Verified'
      },
      {
        name: 'Generative AI Data Querying',
        issuer: 'ERPGen Framework & Automated Reporting',
        badge: 'AI Focus'
      }
    ]
  };

  const CODE_HASH_KEY = `${STORAGE_KEY}_code_hash`;

  function computeDefaultHash() {
    const str = JSON.stringify(DEFAULT_RESUME);
    let hash = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_RESUME));
  }

  function loadResume() {
    try {
      const currentHash = computeDefaultHash();
      const savedHash = localStorage.getItem(CODE_HASH_KEY);
      if (savedHash !== currentHash) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.setItem(CODE_HASH_KEY, currentHash);
        return cloneDefault();
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      return {
        ...cloneDefault(),
        ...parsed,
        skills: {
          ...cloneDefault().skills,
          ...(parsed.skills || {})
        }
      };
    } catch (_) {
      return cloneDefault();
    }
  }

  function saveResume(data) {
    try {
      localStorage.setItem(CODE_HASH_KEY, computeDefaultHash());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (_) {
      return false;
    }
  }

  function resetResume() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(CODE_HASH_KEY, computeDefaultHash());
    } catch (_) {
      // Ignore storage failures
    }
    return cloneDefault();
  }

  window.ResumeStore = {
    DEFAULT_RESUME,
    loadResume,
    saveResume,
    resetResume,
    cloneDefault
  };
})();
