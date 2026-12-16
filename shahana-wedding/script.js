/* ==========================================================================
   Javad Ali & Shahana — Interactive Wedding Invitation Script
   Pure Vanilla JS (No external frameworks required)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNavigation();
  initScrollReveal();
  initCountdown();
  initVenues();
  initCalendarButtons();
  initGallery();
  initRSVP();
  initAmbientAudio();
});

/* --------------------------------------------------------------------------
   1. Floating Golden Particles (Hero Canvas)
   -------------------------------------------------------------------------- */
function initParticles() {
  const canvas = document.getElementById('goldParticlesCanvas');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationId;

  function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    createParticles();
  }

  function createParticles() {
    const count = Math.min(55, Math.floor((canvas.width * canvas.height) / 22000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 2 + 0.6,
      speedY: -(Math.random() * 0.35 + 0.12),
      speedX: (Math.random() - 0.5) * 0.2,
      alpha: Math.random() * 0.65 + 0.2,
      pulse: Math.random() * Math.PI * 2,
    }));
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of particles) {
      p.y += p.speedY;
      p.x += p.speedX;
      p.pulse += 0.02;

      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;

      const currentAlpha = Math.max(0.1, p.alpha + Math.sin(p.pulse) * 0.18);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232, 206, 130, ${currentAlpha.toFixed(2)})`;
      ctx.fill();
    }

    animationId = requestAnimationFrame(animate);
  }

  resizeCanvas();
  animate();
  window.addEventListener('resize', resizeCanvas);

  // Pause animation when tab is hidden for battery efficiency
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animationId);
    } else {
      animate();
    }
  });
}

/* --------------------------------------------------------------------------
   2. Header Scroll State & Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initNavigation() {
  const header = document.getElementById('siteHeader');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');
  const navLinks = document.querySelectorAll('.nav-link');
  const drawerLinks = document.querySelectorAll('.drawer-link');
  const sections = document.querySelectorAll('main section[id]');

  function handleScroll() {
    if (!header) return;
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Active section indicator
    const scrollPos = window.scrollY + 140;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  function openDrawer() {
    if (!drawer || !mobileBtn) return;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    mobileBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!drawer || !mobileBtn) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    mobileBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (mobileBtn) mobileBtn.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  drawerLinks.forEach((link) => link.addEventListener('click', closeDrawer));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) {
      closeDrawer();
    }
  });
}

/* --------------------------------------------------------------------------
   3. Smooth Scroll Reveal Observer
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   4. Live Countdown Timer (26 December 2026 — 11:00 AM IST)
   -------------------------------------------------------------------------- */
function initCountdown() {
  const daysEl = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minsEl = document.getElementById('cdMinutes');
  const secsEl = document.getElementById('cdSeconds');
  const statusEl = document.getElementById('countdownStatus');

  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  const targetTime = new Date('2026-12-27T11:00:00+05:30').getTime();

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function update() {
    const now = Date.now();
    const diff = targetTime - now;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      if (statusEl) {
        statusEl.textContent = 'Alhamdulillah — The blessed Nikah day has arrived!';
      }
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minsEl.textContent = pad(minutes);
    secsEl.textContent = pad(seconds);
  }

  update();
  setInterval(update, 1000);
}

/* --------------------------------------------------------------------------
   5. Venue Switcher & Google Maps Integration
   -------------------------------------------------------------------------- */
function initVenues() {
  const venues = {
    groom: {
      badge: "Groom's Location · Nikah",
      name: 'Sufaira Manzil',
      subtitle: "Residence of Muhammedali & Rasiya (Groom's Family)",
      addressHtml: 'Sufaira Manzil, Kadangod,<br />Cheruvathur, Kerala, India',
      addressText: 'Sufaira Manzil, Kadangod, Cheruvathur, Kerala',
      timingHtml: '<strong>Nikah Ceremony:</strong> Saturday, 26 December 2026 at 11:00 AM',
      directionsUrl: 'https://maps.app.goo.gl/9WZTAWJ11Ec3DVTt6',
      embedUrl: 'https://maps.google.com/maps?q=Kadangod,+Cheruvathur,+Kerala&t=&z=14&ie=UTF8&iwloc=&output=embed',
      footerLabel: 'Showing: Sufaira Manzil, Kadangod, Cheruvathur',
    },
    bride: {
      badge: "Bride's Location · Reception",
      name: 'Fathima Manzil',
      subtitle: "Residence of Shamudheen & Shahina (Bride's Family)",
      addressHtml: 'Fathima Manzil, Neeliringa,<br />Peringome, Kerala, India',
      addressText: 'Fathima Manzil, Neeliringa, Peringome, Kerala',
      timingHtml: '<strong>Wedding Reception:</strong> Saturday, 26 December 2026 at 4:30 PM Onwards',
      directionsUrl: 'https://maps.app.goo.gl/LdVWZZmxFvXUWFdR7?g_st=ic',
      embedUrl: 'https://maps.google.com/maps?q=Neeliringa,+Peringome,+Kerala&t=&z=14&ie=UTF8&iwloc=&output=embed',
      footerLabel: 'Showing: Fathima Manzil, Neeliringa, Peringome',
    },
  };

  let currentVenueKey = 'groom';

  const tabs = document.querySelectorAll('.venue-tab');
  const badgeEl = document.getElementById('venueBadge');
  const nameEl = document.getElementById('venueName');
  const subtitleEl = document.getElementById('venueSubtitle');
  const addressEl = document.getElementById('venueAddress');
  const timingEl = document.getElementById('venueTimingNote');
  const directionsBtn = document.getElementById('venueDirectionsBtn');
  const copyBtn = document.getElementById('copyAddressBtn');
  const iframeEl = document.getElementById('venueMapIframe');
  const footerLabelEl = document.getElementById('mapFooterLabel');
  const mapExternalLink = document.getElementById('mapExternalLink');

  function selectVenue(key) {
    const data = venues[key];
    if (!data) return;
    currentVenueKey = key;

    tabs.forEach((tab) => {
      const active = tab.dataset.venue === key;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (badgeEl) badgeEl.textContent = data.badge;
    if (nameEl) nameEl.textContent = data.name;
    if (subtitleEl) subtitleEl.textContent = data.subtitle;
    if (addressEl) addressEl.innerHTML = data.addressHtml;
    if (timingEl) timingEl.innerHTML = data.timingHtml;
    if (directionsBtn) directionsBtn.href = data.directionsUrl;
    if (iframeEl) {
      iframeEl.src = data.embedUrl;
      iframeEl.title = `Google Map of ${data.addressText}`;
    }
    if (footerLabelEl) footerLabelEl.textContent = data.footerLabel;
    if (mapExternalLink) mapExternalLink.href = data.directionsUrl;
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => selectVenue(tab.dataset.venue));
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = venues[currentVenueKey].addressText;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied: ${text}`);
      } catch {
        showToast(text);
      }
    });
  }
}

/* --------------------------------------------------------------------------
   6. Calendar (.ics) Generator
   -------------------------------------------------------------------------- */
function initCalendarButtons() {
  const buttons = document.querySelectorAll('.add-calendar-btn');

  const events = {
    nikah: {
      title: 'Nikah Ceremony — Javad Ali & Shahana',
      start: '20261226T053000Z', // 11:00 AM IST in UTC
      end: '20261226T083000Z',
      location: 'Sufaira Manzil, Kadangod, Cheruvathur, Kerala',
      description: 'Nikah Ceremony of Javad Ali and Shahana. Directions: https://maps.app.goo.gl/9WZTAWJ11Ec3DVTt6',
      filename: 'nikah-javad-ali-shahana.ics',
    },
    reception: {
      title: 'Wedding Reception — Javad Ali & Shahana',
      start: '20261226T110000Z', // 4:30 PM IST in UTC
      end: '20261226T153000Z',
      location: 'Fathima Manzil, Neeliringa, Peringome, Kerala',
      description: 'Wedding Reception of Javad Ali and Shahana. Directions: https://maps.app.goo.gl/LdVWZZmxFvXUWFdR7?g_st=ic',
      filename: 'reception-javad-ali-shahana.ics',
    },
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const ev = events[btn.dataset.event];
      if (!ev) return;

      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Javad Ali & Shahana Wedding//EN',
        'BEGIN:VEVENT',
        `DTSTART:${ev.start}`,
        `DTEND:${ev.end}`,
        `SUMMARY:${ev.title}`,
        `LOCATION:${ev.location}`,
        `DESCRIPTION:${ev.description}`,
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = ev.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast('Calendar reminder downloaded!');
    });
  });
}

/* --------------------------------------------------------------------------
   7. Gallery Filter & Lightbox Modal
   -------------------------------------------------------------------------- */
function initGallery() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const items = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lbMedia = document.getElementById('lightboxMedia');
  const lbTitle = document.getElementById('lightboxTitle');
  const lbDesc = document.getElementById('lightboxDesc');
  const lbCounter = document.getElementById('lightboxCounter');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');

  let visibleItems = [...items];
  let currentIndex = 0;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));

      items.forEach((item) => {
        const matches = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('hidden-item', !matches);
      });

      visibleItems = items.filter((item) => !item.classList.contains('hidden-item'));
    });
  });

  function renderLightbox(index) {
    if (!visibleItems.length || !lbMedia) return;
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentIndex];
    const svgClone = item.querySelector('svg').cloneNode(true);

    lbMedia.innerHTML = '';
    lbMedia.appendChild(svgClone);
    lbTitle.textContent = item.dataset.title || '';
    lbDesc.textContent = item.dataset.caption || '';
    lbCounter.textContent = `${currentIndex + 1} / ${visibleItems.length}`;
  }

  function openLightbox(item) {
    if (!lightbox) return;
    const index = visibleItems.indexOf(item);
    renderLightbox(index >= 0 ? index : 0);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  items.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => renderLightbox(currentIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => renderLightbox(currentIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
    if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1);
  });
}

/* --------------------------------------------------------------------------
   8. RSVP Form Validation & Wishes Wall
   -------------------------------------------------------------------------- */
function initRSVP() {
  const form = document.getElementById('rsvpForm');
  const confirmation = document.getElementById('rsvpConfirmation');
  const confSummary = document.getElementById('confSummary');
  const submitAnotherBtn = document.getElementById('submitAnotherBtn');
  const wishesList = document.getElementById('wishesList');
  const guestNameInput = document.getElementById('guestName');
  const guestCountInput = document.getElementById('guestCount');
  const messageInput = document.getElementById('guestMessage');
  const eventSelect = document.getElementById('attendingEvent');
  const eventSelectGroup = document.getElementById('eventSelectGroup');
  const attendanceRadios = document.querySelectorAll('input[name="attendance"]');

  if (!form) return;

  const STORAGE_KEY = 'javad_shahana_rsvp_wishes_v1';

  const defaultWishes = [
    {
      name: 'Muhammedali & Rasiya',
      status: 'Accept',
      message: 'May Allah bless Javad Ali and Shahana with lifelong barakah, mercy, and joy.',
    },
    {
      name: 'Shamudheen & Shahina',
      status: 'Accept',
      message: 'Welcoming everyone with warm hearts to join us in prayers on this sacred Nikah day.',
    },
  ];

  function loadWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {
      // Ignore storage parsing errors
    }
    return defaultWishes;
  }

  function renderWishes() {
    if (!wishesList) return;
    const wishes = loadWishes();
    wishesList.innerHTML = wishes
      .slice(0, 6)
      .map(
        (w) => `
      <article class="wish-card">
        <div class="wish-header">
          <h4 class="wish-author">${escapeHtml(w.name)}</h4>
          <span class="wish-badge">${w.status === 'accept' || w.status === 'Accept' ? 'Attending' : 'With Duas'}</span>
        </div>
        <p class="wish-text">“${escapeHtml(w.message)}”</p>
      </article>
    `
      )
      .join('');
  }

  function setError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    const group = input ? input.closest('.form-group') : null;
    if (errorEl) errorEl.textContent = message;
    if (group) group.classList.toggle('invalid', Boolean(message));
  }

  attendanceRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      const isDecline = radio.value === 'decline' && radio.checked;
      if (eventSelectGroup) {
        eventSelectGroup.style.display = isDecline ? 'none' : 'flex';
      }
      if (guestCountInput && isDecline) {
        guestCountInput.value = '1';
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    const nameVal = guestNameInput.value.trim();
    const countVal = Number(guestCountInput.value);
    const attendance = form.querySelector('input[name="attendance"]:checked')?.value || 'accept';
    const messageVal = messageInput.value.trim();

    if (nameVal.length < 2) {
      setError(guestNameInput, 'guestNameError', 'Please enter your full name (at least 2 characters).');
      isValid = false;
    } else {
      setError(guestNameInput, 'guestNameError', '');
    }

    if (!Number.isInteger(countVal) || countVal < 1 || countVal > 15) {
      setError(guestCountInput, 'guestCountError', 'Please enter between 1 and 15 guests.');
      isValid = false;
    } else {
      setError(guestCountInput, 'guestCountError', '');
    }

    if (messageVal.length > 400) {
      setError(messageInput, 'guestMessageError', 'Please keep your message under 400 characters.');
      isValid = false;
    } else {
      setError(messageInput, 'guestMessageError', '');
    }

    if (!isValid) return;

    // Persist wish locally so guests immediately see their blessing reflected
    const wishes = loadWishes();
    wishes.unshift({
      name: nameVal,
      status: attendance,
      message: messageVal || 'Barakallahu lakuma wa baraka alaikuma!',
    });

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes.slice(0, 12)));
    } catch {
      // Ignore storage quota errors
    }

    renderWishes();

    const eventLabel = eventSelect ? eventSelect.value : '';
    if (confSummary) {
      confSummary.textContent =
        attendance === 'accept'
          ? `Thank you, ${nameVal}. We are delighted to reserve seats for ${countVal} guest${countVal > 1 ? 's' : ''} (${eventLabel}). May Allah reward you for your prayers.`
          : `Thank you, ${nameVal}, for letting us know. We deeply appreciate your warm duas and blessings for Javad Ali & Shahana.`;
    }

    form.classList.add('hidden');
    confirmation.classList.remove('hidden');
    showToast('Your RSVP & Dua have been recorded!');
  });

  if (submitAnotherBtn) {
    submitAnotherBtn.addEventListener('click', () => {
      form.reset();
      if (eventSelectGroup) eventSelectGroup.style.display = 'flex';
      confirmation.classList.add('hidden');
      form.classList.remove('hidden');
    });
  }

  renderWishes();
}

/* --------------------------------------------------------------------------
   9. Wedding Nasheeda Player (YouTube IFrame API for pBa-9GJ-IXg + Synth Fallback)
   -------------------------------------------------------------------------- */
function initAmbientAudio() {
  const toggleBtn = document.getElementById('musicToggle');
  if (!toggleBtn) return;

  const youtubeId = toggleBtn.dataset.youtubeId || 'pBa-9GJ-IXg';
  const customSrc = toggleBtn.dataset.src;

  let customAudio = null;
  let ytPlayer = null;
  let ytReady = false;
  let ytFailed = false;
  let pendingPlay = false;

  let audioCtx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let schedulerTimer = null;
  let stepIndex = 0;
  let isPlaying = false;

  // Classic Wedding Nasheeda melody fallback (D Hijaz/Bayati) if YouTube embed is offline or blocked
  const BPM = 104;
  const BEAT_MS = (60 / BPM / 2) * 1000;
  const melodyPattern = [
    { f: 293.66, d: 2, harmony: 220.0 },
    null,
    { f: 349.23, d: 1.5, harmony: 261.63 },
    { f: 392.00, d: 1.5, harmony: 293.66 },
    { f: 440.00, d: 2, harmony: 329.63 },
    null,
    { f: 466.16, d: 1.5, harmony: 349.23 },
    { f: 440.00, d: 1.5, harmony: 329.63 },
    { f: 392.00, d: 2, harmony: 293.66 },
    { f: 349.23, d: 2, harmony: 261.63 },
    { f: 329.63, d: 1.5, harmony: 246.94 },
    { f: 293.66, d: 3, harmony: 220.0 },
    null,
    null,
    { f: 440.00, d: 2, harmony: 329.63 },
    null,
    { f: 466.16, d: 1.5, harmony: 349.23 },
    { f: 523.25, d: 1.5, harmony: 392.00 },
    { f: 466.16, d: 2, harmony: 349.23 },
    { f: 440.00, d: 2, harmony: 329.63 },
    { f: 392.00, d: 1.5, harmony: 293.66 },
    { f: 349.23, d: 1.5, harmony: 261.63 },
    { f: 392.00, d: 2, harmony: 293.66 },
    { f: 349.23, d: 1.5, harmony: 261.63 },
    { f: 329.63, d: 1.5, harmony: 246.94 },
    { f: 293.66, d: 3.5, harmony: 220.0 },
    null,
    null,
  ];

  // Load YouTube IFrame API if an ID is configured
  if (youtubeId && document.getElementById('ytNasheedPlayer')) {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();

      const playerVars = {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        playlist: youtubeId,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
      };
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        playerVars.origin = window.location.origin;
      }

      ytPlayer = new window.YT.Player('ytNasheedPlayer', {
        height: '2',
        width: '2',
        videoId: youtubeId,
        playerVars,
        events: {
          onReady: () => {
            ytReady = true;
            if (pendingPlay && isPlaying) {
              ytPlayer.unMute();
              ytPlayer.setVolume(80);
              ytPlayer.playVideo();
            }
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.ENDED && isPlaying) {
              ytPlayer.playVideo();
            }
          },
          onError: () => {
            ytFailed = true;
            if (isPlaying) {
              startSynthNasheeda();
            }
          },
        },
      });
    };

    const ytScript = document.createElement('script');
    ytScript.src = 'https://www.youtube.com/iframe_api';
    ytScript.async = true;
    ytScript.onerror = () => {
      ytFailed = true;
      if (isPlaying) startSynthNasheeda();
    };
    document.head.appendChild(ytScript);
  }

  function createNoiseBuffer(ctx) {
    const length = ctx.sampleRate * 0.2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function playDuffDumm(time) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(142, time);
    osc.frequency.exponentialRampToValueAtTime(56, time + 0.14);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.18, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  function playDuffTakk(time, accent = 0.055) {
    if (!noiseBuffer) return;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1750;
    filter.Q.value = 2.4;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(accent, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.075);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start(time);
    src.stop(time + 0.09);
  }

  function playNasheedVoice(freq, harmonyFreq, durationSec, time) {
    const voices = [
      { f: freq, level: 0.085, type: 'triangle' },
      { f: freq * 1.003, level: 0.045, type: 'sine' },
      { f: harmonyFreq, level: 0.04, type: 'sine' },
    ];

    const formant = audioCtx.createBiquadFilter();
    formant.type = 'lowpass';
    formant.frequency.setValueAtTime(1150, time);
    formant.Q.value = 1.6;
    formant.connect(masterGain);

    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.value = 4.8;
    lfoGain.gain.value = 2.4;
    lfo.connect(lfoGain);
    lfo.start(time);
    lfo.stop(time + durationSec + 0.1);

    voices.forEach((v) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.f, time);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(v.level, time + 0.09);
      gain.gain.setValueAtTime(v.level * 0.88, time + Math.max(0.1, durationSec - 0.15));
      gain.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

      osc.connect(gain);
      gain.connect(formant);
      osc.start(time);
      osc.stop(time + durationSec + 0.05);
    });
  }

  function tickNasheeda() {
    if (!audioCtx || !masterGain || !isPlaying) return;
    const now = audioCtx.currentTime;
    const beatInBar = stepIndex % 8;

    if (beatInBar === 0 || beatInBar === 3) {
      playDuffDumm(now);
    } else if (beatInBar === 2 || beatInBar === 4 || beatInBar === 6) {
      playDuffTakk(now, beatInBar === 4 ? 0.07 : 0.045);
    }

    const note = melodyPattern[stepIndex % melodyPattern.length];
    if (note) {
      const durSec = (note.d * BEAT_MS) / 1000;
      playNasheedVoice(note.f, note.harmony, durSec, now);
    }

    stepIndex += 1;
  }

  function startAudio() {
    isPlaying = true;
    toggleBtn.classList.add('playing');
    toggleBtn.setAttribute('aria-pressed', 'true');

    if (customSrc) {
      if (!customAudio) {
        customAudio = new Audio(customSrc);
        customAudio.loop = true;
      }
      customAudio.play().then(() => {
        showToast('♪ Playing Wedding Nasheeda');
      }).catch(() => {
        startSynthNasheeda();
      });
      return;
    }

    if (youtubeId && !ytFailed) {
      if (ytReady && ytPlayer && typeof ytPlayer.playVideo === 'function') {
        ytPlayer.unMute();
        ytPlayer.setVolume(80);
        ytPlayer.playVideo();
        showToast('♪ Playing Wedding Nasheeda');
      } else {
        pendingPlay = true;
        showToast('♪ Loading Wedding Nasheeda...');
        // Fallback if YouTube API fails to load within 4 seconds
        setTimeout(() => {
          if (isPlaying && pendingPlay && !ytReady) {
            ytFailed = true;
            startSynthNasheeda();
          }
        }, 4000);
      }
      return;
    }

    startSynthNasheeda();
  }

  function startSynthNasheeda() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      showToast('Audio playback is not supported in this browser.');
      return;
    }

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.8;
      masterGain.connect(audioCtx.destination);
      noiseBuffer = createNoiseBuffer(audioCtx);
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    clearInterval(schedulerTimer);
    tickNasheeda();
    schedulerTimer = setInterval(tickNasheeda, BEAT_MS);
    showToast('♪ Playing Wedding Nasheeda');
  }

  function stopAudio() {
    isPlaying = false;
    pendingPlay = false;
    toggleBtn.classList.remove('playing');
    toggleBtn.setAttribute('aria-pressed', 'false');
    clearInterval(schedulerTimer);

    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
      ytPlayer.pauseVideo();
    }
    if (customAudio && !customAudio.paused) {
      customAudio.pause();
    }
    if (audioCtx && audioCtx.state === 'running') {
      audioCtx.suspend();
    }
  }

  toggleBtn.addEventListener('click', () => {
    if (isPlaying) {
      stopAudio();
    } else {
      startAudio();
    }
  });
}

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
let toastTimeout;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
