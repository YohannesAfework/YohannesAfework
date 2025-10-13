/* ===================================================
   script.js — Full site script
   Purpose: contains dark-mode toggle, connect button,
            scroll animations (IO), lucide init, and
            helper code. Removes the previous custom
            cursor + zoom lens logic entirely.
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  
  /* ===================================================
     1. SAFETY CHECKS & DOM SHORTCUTS
     =================================================== */
  const root = document.documentElement;
  const connectBtn = document.getElementById('final-connect-btn');
  const navToggle = document.getElementById('nav-toggle');
  const header = document.querySelector('.main-header');
  const siteNav = document.getElementById('site-nav');
  const heroCanvas = document.getElementById('hero-webgl');
  const contactForm = document.getElementById('contact-form');
  const backToTop = document.getElementById('back-to-top');

  /* ===================================================
     2. DARK MODE TOGGLE (persist preference)
     =================================================== */
  // NOTE: This section has been updated to support the new checkbox toggle.
  const toggleContainer = document.getElementById('dark-mode-toggle');

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('site-theme', theme); } catch(_) {}
  }

  if (toggleContainer) {
    const toggleCheckbox = toggleContainer.querySelector('input[type="checkbox"]');

    (function initTheme() {
      try {
        const savedTheme = localStorage.getItem('site-theme');
        // Default to dark theme if nothing is saved or the value is not 'light'
        const currentTheme = (savedTheme === 'light') ? 'light' : 'dark';
        
        root.setAttribute('data-theme', currentTheme);
        
        if (toggleCheckbox) {
          // Sync checkbox state: checked means dark mode is on.
          toggleCheckbox.checked = (currentTheme === 'dark');
        }

      } catch (err) {
        // Fallback if localStorage is disabled or fails
        if (!root.hasAttribute('data-theme')) {
          root.setAttribute('data-theme', 'dark');
        }
        if (toggleCheckbox) {
          toggleCheckbox.checked = (root.getAttribute('data-theme') === 'dark');
        }
      }
    })();

    if (toggleCheckbox) {
      toggleCheckbox.addEventListener('change', () => {
        const newTheme = toggleCheckbox.checked ? 'dark' : 'light';
        setTheme(newTheme);
      });
    }
  }


  /* ===================================================
     3. CONNECT BUTTON
     =================================================== */
  if (connectBtn) {
    connectBtn.addEventListener('click', (e) => {
      const email = connectBtn.getAttribute('data-email') || 'jhonafework@gmail.com';
      // use mailto to open email client
      window.location.href = `mailto:${email}`;
    });
  }

  /* ===================================================
     3b. MOBILE NAV TOGGLE
     =================================================== */
  if (navToggle && header && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = header.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    // close on link click (mobile)
    siteNav.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        header.classList.remove('nav-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ===================================================
     4. REMOVE LENS ZOOM — NOOP (explicit, in case other scripts added it)
     =================================================== */
  // If any prior code created a lens, remove it now.
  (function removeLensIfExists(){
    const existing = document.getElementById('zoom-lens');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    // Also remove any lingering listeners that may have been attached to .about-bio
    // (we can't directly remove anonymous listeners, but we can re-bind safe ones)
    const aboutBio = document.querySelector('.about-bio');
    if (aboutBio) {
      // ensure it has no inline mouse handlers
      aboutBio.onmouseenter = null;
      aboutBio.onmouseleave = null;
      aboutBio.onmousemove = null;
      // ensure style resets
      aboutBio.style.transform = 'none';
    }
  })();

  /* ===================================================
     5. SCROLL ANIMATIONS (IntersectionObserver)
     =================================================== */
  (function initScrollAnimations(){
    const animated = document.querySelectorAll('[data-scroll-animation]');
    if (!animated || animated.length === 0) return;

    const opts = {
      root: null,
      rootMargin: '0px',
      threshold: 0.15
    };

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          obs.unobserve(entry.target);
        }
      });
    }, opts);

    animated.forEach(el => io.observe(el));
  })();

  /* ===================================================
     4b. PAGE TRANSITIONS for internal links (fade)
     =================================================== */
  (function pageTransitions(){
    const supportsNav = 'pushState' in history && 'querySelector' in document;
    if (!supportsNav) return;

    function isInternal(href){
      try{
        const u = new URL(href, location.href);
        return u.origin === location.origin;
      }catch{ return false; }
    }

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[data-transition]');
      if (!link) return;
      if (!isInternal(link.href)) return;
      e.preventDefault();
      document.body.style.transition = 'opacity .25s ease';
      document.body.style.opacity = '0';
      setTimeout(() => { window.location.href = link.href; }, 200);
    });

    window.addEventListener('pageshow', () => {
      document.body.style.transition = 'opacity .25s ease';
      document.body.style.opacity = '1';
      setTimeout(() => { document.body.style.transition = ''; }, 300);
    });
  })();

  /* ===================================================
     5b. PARALLAX / TILT MICRO-INTERACTIONS (reduced-motion aware)
     =================================================== */
  (function microInteractions(){
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const parallaxTargets = document.querySelectorAll('[data-depth]');
    if (parallaxTargets.length > 0) {
      window.addEventListener('mousemove', (e) => {
        const { innerWidth: w, innerHeight: h } = window;
        const rx = (e.clientX / w - 0.5);
        const ry = (e.clientY / h - 0.5);
        parallaxTargets.forEach(el => {
          const depth = parseFloat(el.getAttribute('data-depth') || '0');
          el.style.transform = `translate3d(${rx * depth * 40}px, ${ry * depth * 40}px, 0)`;
        });
      });
    }

    // subtle tilt for cards
    const tiltCards = document.querySelectorAll('.work-item, .skill-card, .testimonial-card');
    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        const rx = ((cy / rect.height) - 0.5) * -6;
        const ry = ((cx / rect.width) - 0.5) * 6;
        card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  })();

  /* ===================================================
     5c. CONTACT FORM: validate + mailto fallback
     =================================================== */
  if (contactForm) {
    const status = contactForm.querySelector('.form-status');
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const message = contactForm.message.value.trim();
      if (!name || !email || !message) {
        status.textContent = 'Please fill in all fields.';
        return;
      }
      const emailValid = /.+@.+\..+/.test(email);
      if (!emailValid) { status.textContent = 'Please enter a valid email.'; return; }
      status.textContent = 'Sending...';
      const recipient = contactForm.getAttribute('data-recipient') || 'jhonafework1s@gmail.com';
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('message', message);
      formData.append('_subject', 'New Portfolio Inquiry');
      formData.append('_replyto', email);

      // Use FormSubmit endpoint (no account required)
      fetch('https://formsubmit.co/ajax/' + encodeURIComponent(recipient), {
        method: 'POST',
        body: formData
      }).then(async (res) => {
        if (!res.ok) throw new Error('Request failed');
        const data = await res.json().catch(() => ({}));
        status.textContent = 'Thank you! Your message was sent successfully.';
        contactForm.reset();
      }).catch(() => {
        // Fallback to Gmail compose
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        const url = `https://mail.google.com/mail/u/0/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent('New Portfolio Inquiry')}&body=${body}`;
        window.open(url, '_blank');
        status.textContent = 'Opened your email client. You can send it from there.';
      });
    });
  }

  /* ===================================================
     5d. ACTIVE NAV HIGHLIGHT (scrollspy)
     =================================================== */
  (function scrollSpy(){
    if (!siteNav) return;
    const links = Array.from(siteNav.querySelectorAll('a[href^="#"]'));
    const targets = links
      .map(a => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);
    if (targets.length === 0) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const id = `#${entry.target.id}`;
        const link = links.find(a => a.getAttribute('href') === id);
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach(a => a.removeAttribute('aria-current'));
          link.setAttribute('aria-current', 'page');
        }
      });
    }, { rootMargin: '-55% 0px -40% 0px', threshold: 0.01 });

    targets.forEach(t => { if (t.id) io.observe(t); });
  })();

  /* ===================================================
     5e. BACK TO TOP button
     =================================================== */
  (function initBackToTop(){
    if (!backToTop) return;
    const toggle = () => {
      if (window.scrollY > 800) backToTop.classList.add('visible');
      else backToTop.classList.remove('visible');
    };
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  })();

  /* ===================================================
     6. THREE.JS HERO BACKGROUND (lazy loaded, reduced-motion aware)
     =================================================== */
  (function initHeroWebGL(){
    if (!heroCanvas) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) { heroCanvas.remove(); return; }

    // Lazy-load Three.js from CDN
    const threeUrl = 'https://unpkg.com/three@0.158.0/build/three.min.js';
    const loader = document.createElement('script');
    loader.src = threeUrl;
    loader.async = true;
    loader.onload = () => {
      try { startThreeScene(); } catch(_) {}
    };
    document.head.appendChild(loader);

    function startThreeScene(){
      if (!window.THREE) return;
      const THREE = window.THREE;

      const renderer = new THREE.WebGLRenderer({ canvas: heroCanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.z = 6;

      const clock = new THREE.Clock();

      // Particle field
      const count = 2000;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++){
        positions[i*3 + 0] = (Math.random() - 0.5) * 30;
        positions[i*3 + 1] = (Math.random() - 0.5) * 18;
        positions[i*3 + 2] = (Math.random() - 0.5) * 20;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const material = new THREE.PointsMaterial({ size: 0.02, color: 0xB4A582, transparent: true, opacity: 0.9 });
      const points = new THREE.Points(geometry, material);
      scene.add(points);

      // Subtle gradient fog
      scene.fog = new THREE.FogExp2(0x0b0b0b, 0.03);

      // Resize
      function resize(){
        const rect = heroCanvas.getBoundingClientRect();
        const w = rect.width; const h = rect.height;
        renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix();
      }
      resize();
      window.addEventListener('resize', resize);

      // Mouse parallax
      let targetRX = 0, targetRY = 0;
      window.addEventListener('mousemove', (e) => {
        const rx = (e.clientY / window.innerHeight - 0.5) * -0.2;
        const ry = (e.clientX / window.innerWidth - 0.5) * 0.2;
        targetRX = rx; targetRY = ry;
      });

      let rafId;
      function animate(){
        const t = clock.getElapsedTime();
        points.rotation.y = t * 0.03;
        camera.rotation.x += (targetRX - camera.rotation.x) * 0.04;
        camera.rotation.y += (targetRY - camera.rotation.y) * 0.04;
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      }
      animate();

      // Cleanup on visibility change or unload
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          cancelAnimationFrame(rafId);
        } else {
          animate();
        }
      });
      window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
    }
  })();

  /* ===================================================
     6. LUCIDE ICONS
     =================================================== */
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    try { lucide.createIcons(); } catch (err) { /* ignore */ }
  }

  /* ===================================================
     7. ADDITIONAL ACCESSIBILITY HELPERS (optional)
     =================================================== */
  // Ensure keyboard focus outlines are visible and sensible.
  (function accessibilityTuning(){
    // Prefer showing focus outlines only when using keyboard navigation.
    let mouseUsed = false;
    window.addEventListener('mousedown', () => { mouseUsed = true; document.body.classList.add('using-mouse'); }, { once: true });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.remove('using-mouse');
      }
    });

    // Add skip-link for keyboard users (if not present)
    if (!document.getElementById('skip-to-content')) {
      const skip = document.createElement('a');
      skip.id = 'skip-to-content';
      skip.href = '#main';
      skip.innerText = 'Skip to content';
      skip.style.position = 'absolute';
      skip.style.left = '-9999px';
      skip.style.top = 'auto';
      skip.style.width = '1px';
      skip.style.height = '1px';
      skip.style.overflow = 'hidden';
      skip.setAttribute('aria-hidden', 'false');
      document.body.insertBefore(skip, document.body.firstChild);
    }
  })();

  /* ===================================================
     8. SAFEGUARD: If any old cursor logic is present
     (e.g., from other scripts), attempt to disable it.
     =================================================== */
  (function disableLegacyCursorScripts(){
    // Remove any custom cursor element if present
    const el = document.getElementById('custom-cursor');
    if (el && el.parentNode) el.parentNode.removeChild(el);

    // Remove event listeners that were used for custom cursor movement by overwriting handlers
    window.onmousemove = null;
    window.onpointermove = null;
    document.onmousemove = null;
    document.onpointermove = null;
  })();

  /* ===================================================
     9. UTILS: Simple debug flag (toggle in dev)
     =================================================== */
  window.__siteDebug = window.__siteDebug || false;
  if (window.__siteDebug) console.log('Site script initialized');

  /* ===================================================
     10. CLEANUP: remove inline 'zoom' CSS if any
     =================================================== */
  (function cleanupStyles() {
    const targets = document.querySelectorAll('.about-bio, .about-section, #about p');
    targets.forEach(t => {
      if (t.style && t.style.transform) t.style.transform = 'none';
      // ensure pointer is default (system)
      t.style.cursor = 'auto';
    });
  })();

  /* ===================================================
     End of DOMContentLoaded logic
     =================================================== */
});
// if (connectBtn) {
//   connectBtn.addEventListener('click', (e) => {
//     const email = connectBtn.getAttribute('data-email') || 'jhonafework@gmail.com';
//     // use mailto to open email client
//     window.location.href = `mailto:${email}`;
//   });
// }
document.addEventListener('DOMContentLoaded', function() {
    const button = document.getElementById('final-connect-btn');
    if (button) {
        button.addEventListener('click', function(event) {
            event.preventDefault();
            const email = this.getAttribute('data-email');
            const url = `https://mail.google.com/mail/u/0/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
            window.open(url, '_blank');
        });
    }
});
