import '../css/styles.css';
import profileImg from '../assets/profile.jpg';

document.addEventListener('DOMContentLoaded', () => {
  initProfileImages();
  initFlipCards();
  initNavigation();
  initScrollReveal();
  initProjectFilters();
  initServiceEstimator();
  initBlogInteractions();
  initContactInteractions();
  initResumeActions();

  // Lazy-load Three.js particle engine so initial page render is non-blocking
  import(/* webpackChunkName: "three-particles" */ './particles')
    .then(({ initParticles }) => {
      const particleController = initParticles();
      initParticleToggle(particleController);
    })
    .catch(() => {
      // Gracefully ignore if WebGL/chunk fails to load
    });
});

function initProfileImages() {
  document.querySelectorAll('img[data-profile-img]').forEach((img) => {
    img.src = profileImg;
  });
}

function initFlipCards() {
  document.querySelectorAll('.flip-card').forEach((card) => {
    card.addEventListener('click', () => {
      card.classList.toggle('is-flipped');
    });
  });
}

function initParticleToggle(controller) {
  const btn = document.getElementById('particle-toggle');
  if (!btn || !controller) return;

  const updateLabel = (paused) => {
    btn.setAttribute('aria-pressed', String(paused));
    btn.innerHTML = paused
      ? '<span class="w-2 h-2 rounded-full bg-slate-500"></span><span>3D Particles: Paused</span>'
      : '<span class="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span><span>3D Particles: Active</span>';
  };

  updateLabel(controller.isPaused());
  btn.addEventListener('click', () => {
    const paused = controller.togglePause();
    updateLabel(paused);
  });
}

function initNavigation() {
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav-link]').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentFile || (currentFile === '' && href === 'index.html')) {
      link.classList.add('text-sky-400', 'bg-sky-500/10', 'border-sky-500/30');
      link.classList.remove('text-slate-300', 'border-transparent');
      link.setAttribute('aria-current', 'page');
    }
  });

  const toggleBtn = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!toggleBtn || !mobileMenu) return;

  const setOpen = (open) => {
    toggleBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('hidden', !open);
    document.body.classList.toggle('overflow-hidden', open);
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
}

function initScrollReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

function initProjectFilters() {
  const buttons = document.querySelectorAll('[data-filter-btn]');
  const cards = document.querySelectorAll('[data-project-card]');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.filterBtn;

      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('bg-sky-500/20', active);
        b.classList.toggle('text-sky-300', active);
        b.classList.toggle('border-sky-400/50', active);
        b.classList.toggle('text-slate-400', !active);
        b.classList.toggle('border-white/10', !active);
      });

      cards.forEach((card) => {
        const cardCats = (card.dataset.category || '').split(' ');
        const match = category === 'all' || cardCats.includes(category);
        card.classList.toggle('hidden', !match);
      });
    });
  });
}

function initServiceEstimator() {
  const form = document.getElementById('scope-estimator');
  if (!form) return;

  const timelineEl = document.getElementById('est-timeline');
  const stackEl = document.getElementById('est-stack');
  const summaryEl = document.getElementById('est-summary');

  const calculate = () => {
    const appType = form.querySelector('input[name="appType"]:checked')?.value || 'mvp';
    const features = Array.from(form.querySelectorAll('input[name="features"]:checked')).map(
      (el) => el.value
    );

    const baseWeeks = { mvp: 4, enterprise: 8, superapp: 12 }[appType] || 6;
    const totalWeeks = baseWeeks + features.length * 1.5;
    const minW = Math.round(totalWeeks);
    const maxW = Math.round(totalWeeks + 2);

    const stack = ['Flutter 3', 'Dart', 'GetX / MVVM'];
    if (features.includes('realtime')) stack.push('WebSocket', 'Firebase');
    if (features.includes('payments')) stack.push('Bakong KHQR');
    if (features.includes('maps')) stack.push('Google Maps SDK');
    if (features.includes('ai')) stack.push('AI Assistant API');

    if (timelineEl) timelineEl.textContent = `${minW} – ${maxW} Weeks`;
    if (stackEl) stackEl.textContent = stack.join(' · ');
    if (summaryEl) {
      summaryEl.textContent = `Cross-platform iOS & Android build with ${features.length} specialized integration${features.length === 1 ? '' : 's'}.`;
    }
  };

  form.addEventListener('change', calculate);
  calculate();
}

const BLOG_ARTICLES = {
  'mvvm-getx': {
    title: 'Scaling Flutter Super Apps with MVVM & GetX',
    meta: 'Architecture · 6 min read · May 2026',
    body: [
      'When building multi-domain platforms like the 5L Business Service Platform—which unites Land, Legal, Life, Loan, and Logistic modules—state isolation becomes critical.',
      'By pairing MVVM (Model-View-ViewModel) boundaries with GetX reactive controllers, each feature module owns its bindings, repository interfaces, and disposable controllers without polluting global state.',
      'Key takeaway: Keep business logic inside pure Dart services, bind controllers per route using GetxService only for shared auth/session state, and standardize API error mapping in a single BaseRepository.',
    ],
  },
  'realtime-bakong': {
    title: 'Real-Time Logistics & Bakong KHQR Integration in Production',
    meta: 'Real-Time & Fintech · 5 min read · Mar 2026',
    body: [
      'Logistics platforms like TABA168 and BOB Express require sub-second status updates alongside reliable digital payment verification.',
      'Combining WebSocket channels for live driver coordinates with idempotent REST polling fallbacks ensures delivery states never drift even on flaky mobile networks.',
      'For Bakong payments, always verify transaction hashes server-side before unlocking order dispatch states, and surface clear pending/confirmed UI states to avoid duplicate payment attempts.',
    ],
  },
  'ui-library': {
    title: 'Designing 30+ Reusable Flutter UI Components Across Teams',
    meta: 'Flutter UI · 4 min read · Jan 2026',
    body: [
      'Across 6 production apps at IDG, rebuilding buttons, bottom sheets, status badges, and form inputs slowed down feature delivery.',
      'Creating an internal Flutter UI kit with strict ThemeExtension tokens, consistent spacing scales, and accessible tap targets cut new screen assembly time dramatically.',
      'Documenting each widget with clear constructor defaults and interactive states lets backend-integrated features ship twice as fast.',
    ],
  },
};

function initBlogInteractions() {
  const filterBtns = document.querySelectorAll('[data-blog-filter]');
  const cards = document.querySelectorAll('[data-blog-card]');
  const modal = document.getElementById('article-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalMeta = document.getElementById('modal-meta');
  const modalBody = document.getElementById('modal-body');
  const closeModalBtn = document.getElementById('modal-close');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.blogFilter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('bg-sky-500/20', active);
        b.classList.toggle('text-sky-300', active);
        b.classList.toggle('border-sky-400/50', active);
        b.classList.toggle('text-slate-400', !active);
        b.classList.toggle('border-white/10', !active);
      });
      cards.forEach((card) => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  if (modal && modalTitle && modalMeta && modalBody) {
    document.querySelectorAll('[data-read-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const article = BLOG_ARTICLES[btn.dataset.readArticle];
        if (!article) return;
        modalTitle.textContent = article.title;
        modalMeta.textContent = article.meta;
        modalBody.innerHTML = article.body
          .map((p) => `<p class="text-slate-300 leading-relaxed">${p}</p>`)
          .join('');
        modal.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
      });
    });

    const closeModal = () => {
      modal.classList.add('hidden');
      document.body.classList.remove('overflow-hidden');
    };

    closeModalBtn?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
    });
  }
}

function initContactInteractions() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      const label = btn.querySelector('[data-copy-label]');
      try {
        await navigator.clipboard.writeText(value);
        if (label) {
          const original = label.textContent;
          label.textContent = 'Copied!';
          setTimeout(() => {
            label.textContent = original;
          }, 1800);
        }
      } catch {
        // Fallback ignored if clipboard permission denied
      }
    });
  });

  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (!form || !status) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#name')?.value.trim();
    const email = form.querySelector('#email')?.value.trim();
    const message = form.querySelector('#message')?.value.trim();

    if (!name || !email || !message) {
      status.textContent = 'Please fill in your name, email, and message.';
      status.className = 'text-sm text-amber-400 mt-3';
      return;
    }

    status.textContent = `Thanks ${name}! Your inquiry is ready—opening your mail client or reach me directly on Telegram @ImPH_EA.`;
    status.className = 'text-sm text-emerald-400 mt-3';
    form.reset();
  });
}

function initResumeActions() {
  const printBtn = document.getElementById('print-resume');
  if (!printBtn) return;
  printBtn.addEventListener('click', () => window.print());
}
