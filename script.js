/* ============================================================
   SYED ABDULLAH PORTFOLIO — script.js
   ============================================================ */

'use strict';

/* ── UTIL ── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   1. NOISE CANVAS
   ============================================================ */
(function initNoise() {
  const canvas = qs('#noise-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, frame = 0;

  function resize() {
    w = canvas.width  = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function drawNoise() {
    const img = ctx.createImageData(w, h);
    const d   = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.random() * 255 | 0;
      d[i] = d[i+1] = d[i+2] = v;
      d[i+3] = 18; // alpha
    }
    ctx.putImageData(img, 0, 0);
    frame++;
    if (frame % 3 === 0) requestAnimationFrame(drawNoise);
    else setTimeout(() => requestAnimationFrame(drawNoise), 80);
  }
  drawNoise();
})();

/* ============================================================
   2. LOADER
   ============================================================ */
(function initLoader() {
  const loader  = qs('#loader');
  const bar     = qs('.loader-bar');
  const pctEl   = qs('#loader-pct');
  if (!loader) return;

  let pct = 0;
  const interval = setInterval(() => {
    const step = pct < 60 ? 2 : pct < 85 ? 1.2 : 0.6;
    pct = Math.min(100, pct + step + Math.random() * step);
    bar.style.width = pct + '%';
    pctEl.textContent = Math.floor(pct);
    if (pct >= 100) {
      clearInterval(interval);
      setTimeout(() => loader.classList.add('hidden'), 300);
    }
  }, 28);
})();

/* ============================================================
   3. CURSOR + TRAIL (HIGH RESPONSIVENESS FIX)
   ============================================================ */
(function initCursor() {
  const dot  = qs('#cursor-dot');
  const glow = qs('#cursor-glow');
  if (!dot) return;

  let mx = -100, my = -100;
  let gx = -100, gy = -100;

  const TRAIL_COUNT = 10;
  const trailColors = [
    '#7c5cfc','#8b6bff','#9a7aff','#a688ff',
    '#b597ff','#c4a6ff','#4bffb5','#3aeea4',
    '#29dd93','#18cc82','#07bb71','#06aa60',
    '#7c5cfc','#8b6bff','#9a7aff','#a688ff'
  ];
  const trails = [];
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < TRAIL_COUNT; i++) {
    const el = document.createElement('div');
    el.classList.add('cursor-trail-dot');
    const sz = Math.max(2, 8 - i * 0.38);
    
    el.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: ${sz}px; 
      height: ${sz}px;
      background: ${trailColors[i % trailColors.length]};
      opacity: ${Math.max(0, 0.72 - i * 0.045)};
      pointer-events: none;
      will-change: transform;
    `;
    fragment.appendChild(el);
    // Setting independent drag/damping values for each dot
    // Higher index = slightly higher damping (slower catchup, but instant startup)
    trails.push({ el, x: -100, y: -100, ease: 0.35 - (i * 0.018) });
  }
  document.body.appendChild(fragment);

  document.addEventListener('mousemove', e => { 
    mx = e.clientX; 
    my = e.clientY; 
  }, { passive: true });

  // Event Delegation for Hovers
  document.body.addEventListener('mouseover', e => {
    if (e.target.closest('a, button, .proj-card, .about-card, .clink-row, .chip')) {
      document.body.classList.add('cursor-hover');
    }
  });
  document.body.addEventListener('mouseout', e => {
    if (e.target.closest('a, button, .proj-card, .about-card, .clink-row, .chip')) {
      document.body.classList.remove('cursor-hover');
    }
  });

  function animateCursor() {
    // Lead pointer
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

    // Main background glow element
    gx += (mx - gx) * 0.15;
    gy += (my - gy) * 0.15;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;

    // Process every trail item in parallel relative to actual mouse coordinates (mx, my)
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const t = trails[i];
      
      // Make sure easing factor stays snappier and doesn't bottom out close to 0
      const currentEase = Math.max(0.08, t.ease);
      
      t.x += (mx - t.x) * currentEase;
      t.y += (my - t.y) * currentEase;
      
      t.el.style.transform = `translate3d(${t.x}px, ${t.y}px, 0)`;
    }

    requestAnimationFrame(animateCursor);
  }
  
  requestAnimationFrame(animateCursor);
})();

/* ============================================================
   4. NAV — scroll shrink + active link
   ============================================================ */
(function initNav() {
  const nav = qs('#nav');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // Magnetic nav links
  qsa('.nav-center a').forEach(link => {
    link.addEventListener('mousemove', e => {
      const rect = link.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) * 0.22;
      const dy = (e.clientY - cy) * 0.22;
      link.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    link.addEventListener('mouseleave', () => {
      link.style.transform = '';
    });
  });
})();

/* ============================================================
   5. HERO TITLE — letter scramble on load
   ============================================================ */
(function initScramble() {
  const CHARS = '!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%';

  function scramble(element, finalText, delay = 0) {
    const len = finalText.length;
    let iter  = 0;

    setTimeout(() => {
      const id = setInterval(() => {
        element.textContent = finalText
          .split('')
          .map((ch, i) => {
            if (i < Math.floor(iter / 2.2)) return ch;
            return ch === ' ' ? ' ' : CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join('');
        iter++;
        if (iter > len * 2.2) {
          clearInterval(id);
          element.textContent = finalText;
        }
      }, 32);
    }, delay);
  }

  // Wait for DOM + fonts
  window.addEventListener('load', () => {
    qsa('.ht-line').forEach((el, i) => {
      const word = el.dataset.word || el.textContent;
      el.textContent = '';
      scramble(el, word, 600 + i * 380);
    });
  });
})();

/* ============================================================
   6. INTERSECTION OBSERVER — generic scroll reveal
   ============================================================ */
(function initReveal() {
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  qsa('.proj-card, .skill-block, .reveal-up').forEach(el => revealObs.observe(el));

  // Staggered skill blocks
  qsa('.skill-block').forEach((el, i) => {
    el.style.transitionDelay = (parseInt(el.dataset.delay) || i * 120) + 'ms';
  });
})();

/* ============================================================
   7. SKILL BARS — animate on scroll into view
   ============================================================ */
(function initSkillBars() {
  const barObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        qsa('.skill-fill', entry.target).forEach(fill => {
          const target = fill.dataset.w + '%';
          fill.style.width = target;
        });
        barObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  qsa('.skill-block').forEach(block => barObs.observe(block));
})();

/* ============================================================
   8. TRUTHLENS SCORE ANIMATION
   ============================================================ */
(function initScoreAnim() {
  const ring      = qs('#scoreRing');
  const numEl     = qs('#scoreNum');
  const verdictEl = qs('#verdictBadge');
  if (!ring || !numEl) return;

  const TARGET   = 78;
  const CIRC     = 2 * Math.PI * 50; // r=50

  const scoreObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateScore();
        scoreObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  const container = ring.closest('.pv-score-ui');
  if (container) scoreObs.observe(container);

  function animateScore() {
    let current = 0;
    const step  = TARGET / 80;
    const id = setInterval(() => {
      current = Math.min(TARGET, current + step);
      const offset = CIRC - (current / 100) * CIRC;
      ring.style.strokeDashoffset = offset;
      numEl.textContent = Math.round(current);

      // Color shift
      if (current > 60) ring.style.stroke = '#7c5cfc';
      if (current > 75) ring.style.stroke = '#4bffb5';

      if (current >= TARGET) {
        clearInterval(id);
        setTimeout(() => {
          if (verdictEl) {
            verdictEl.textContent = 'MISLEADING';
            verdictEl.style.borderColor = '#f7b731';
            verdictEl.style.color = '#f7b731';
          }
        }, 400);
      }
    }, 20);
  }
})();

/* ============================================================
   9. TERMINAL TYPEWRITER (Project 1)
   ============================================================ */
(function initTerminal() {
  const termBody = qs('.pv-term-body');
  if (!termBody) return;

  const lines = qsa('.term-line', termBody);
  lines.forEach(l => { l.style.opacity = '0'; });

  const termObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        lines.forEach((line, i) => {
          setTimeout(() => {
            line.style.opacity = '1';
            line.style.transition = 'opacity 0.3s';
          }, i * 300);
        });
        termObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  termObs.observe(termBody);
})();

/* ============================================================
   10. SMOOTH SECTION SCROLL
   ============================================================ */
(function initSmoothScroll() {
  qsa('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = qs(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    });
  });
})();

/* ============================================================
   11. PROJECT CARDS — magnetic tilt on hover
   ============================================================ */
(function initTilt() {
  qsa('.proj-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${-y * 2.5}deg) rotateY(${x * 2.5}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.6s cubic-bezier(0.4,0,0.2,1), opacity 0.7s, border-color 0.35s';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s, opacity 0.7s, border-color 0.35s';
    });
  });
})();

/* ============================================================
   12. ABOUT SECTION — stagger cards
   ============================================================ */
(function initAboutCards() {
  const cards = qsa('.about-card');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        cards.forEach((c, i) => {
          setTimeout(() => {
            c.style.opacity = '1';
            c.style.transform = 'translateX(0)';
          }, i * 130);
        });
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  cards.forEach(c => {
    c.style.opacity = '0';
    c.style.transform = 'translateX(-20px)';
    c.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  const aboutRight = qs('.about-right');
  if (aboutRight) obs.observe(aboutRight);
})();

/* ============================================================
   13. HERO ORBs — parallax on mouse move
   ============================================================ */
(function initOrbParallax() {
  const orbs  = qsa('.orb');
  const hero  = qs('#hero');
  if (!hero || !orbs.length) return;

  hero.addEventListener('mousemove', e => {
    const rect = hero.getBoundingClientRect();
    const cx   = (e.clientX - rect.left) / rect.width  - 0.5;
    const cy   = (e.clientY - rect.top)  / rect.height - 0.5;
    orbs.forEach((orb, i) => {
      const strength = (i + 1) * 18;
      orb.style.transform = `translate(${cx * strength}px, ${cy * strength}px)`;
      orb.style.transition = 'transform 0.8s cubic-bezier(0.4,0,0.2,1)';
    });
  });
})();

/* ============================================================
   14. CONTACT — section reveal
   ============================================================ */
(function initContactReveal() {
  const contactLeft  = qs('.contact-left');
  const contactRight = qs('.contact-right');
  if (!contactLeft) return;

  [contactLeft, contactRight].filter(Boolean).forEach((el, i) => {
    el.style.opacity   = '0';
    el.style.transform = i === 0 ? 'translateX(-30px)' : 'translateX(30px)';
    el.style.transition = `opacity 0.7s ${i * 0.15}s ease, transform 0.7s ${i * 0.15}s ease`;
  });

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        [contactLeft, contactRight].filter(Boolean).forEach(el => {
          el.style.opacity   = '1';
          el.style.transform = 'translateX(0)';
        });
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  obs.observe(contactLeft);
})();
