(() => {
  'use strict';

  // ===== THEME TOGGLE =====
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('theme');

  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // ===== MOBILE NAV TOGGLE =====
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // ===== NAV SCROLL EFFECT =====
  const nav = document.getElementById('nav');
  const isHomepage = !!document.getElementById('hero');
  const sections = document.querySelectorAll('.section');
  const navItems = navLinks.querySelectorAll('a');

  if (isHomepage) {
    const onScroll = () => {
      const scrollY = window.scrollY;

      nav.classList.toggle('nav--scrolled', scrollY > 50);

      let current = '';
      sections.forEach(section => {
        const top = section.offsetTop - 120;
        if (scrollY >= top) {
          current = section.getAttribute('id');
        }
      });

      navItems.forEach(item => {
        item.classList.toggle('active', item.getAttribute('href') === `#${current}`);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ===== COUNTER ANIMATION =====
  const animateCounters = () => {
    const counters = document.querySelectorAll('.stat__number');
    counters.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      const duration = 1500;
      const start = performance.now();

      const step = (timestamp) => {
        const progress = Math.min((timestamp - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = Math.floor(eased * target);
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          counter.textContent = target;
        }
      };

      requestAnimationFrame(step);
    });
  };

  // ===== BLOG FILTER =====
  const blogFilter = document.getElementById('blogFilter');
  if (blogFilter) {
    const buttons = blogFilter.querySelectorAll('.blog-filter__btn');
    const cards = document.querySelectorAll('.blog-card');

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');
        cards.forEach(card => {
          const match = filter === 'all' || card.getAttribute('data-category') === filter;
          card.classList.toggle('hidden', !match);
          if (match) {
            card.classList.remove('fade-in');
            void card.offsetWidth;
            card.classList.add('fade-in', 'visible');
          }
        });
      });
    });
  }

  // ===== SCROLL REVEAL =====
  const revealElements = () => {
    const targets = document.querySelectorAll(
      '.highlight-card, .skill-group, .project-card, .timeline__item, .edu-card, .contact-card, .blog-card'
    );
    targets.forEach(el => el.classList.add('fade-in'));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(el => observer.observe(el));

    // Counter animation trigger
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounters();
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });

      counterObserver.observe(aboutSection);
    }
  };

  revealElements();

  // ===== PARTICLE BACKGROUND =====
  const canvas = (() => {
    const container = document.getElementById('particles');
    if (!container) return;

    const cvs = document.createElement('canvas');
    cvs.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
    container.appendChild(cvs);

    const ctx = cvs.getContext('2d');
    let particles = [];
    let w, h;
    let animId;

    const resize = () => {
      w = cvs.width = container.offsetWidth;
      h = cvs.height = container.offsetHeight;
    };

    const createParticles = () => {
      const count = Math.floor((w * h) / 12000);
      particles = Array.from({ length: Math.min(count, 100) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.5 + 0.5,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(45, 212, 191, 0.5)';

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw connections
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = dx * dx + dy * dy;
          if (dist < 15000) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(draw);
    };

    resize();
    createParticles();
    draw();

    window.addEventListener('resize', () => {
      resize();
      createParticles();
    });

    return { destroy: () => cancelAnimationFrame(animId) };
  })();

})();
