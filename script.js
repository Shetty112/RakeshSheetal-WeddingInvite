/* ============================================================================
   RAKESH & SHEETAL — MINIMAL FULL-SCREEN EDITORIAL SLIDESHOW
   Standalone Cover Gate · 8-Slide Deck · Cascading Scroll Animations · Silent
   ============================================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initInvitationDeck();
  initCollageLightbox();
  initBlessingsForm();
  init3DTilt();
  initBackgroundMusic();
});

if (document.readyState !== 'loading') {
  initBackgroundMusic();
}

/* 1. Standalone Cover Gate + 8-Slide Invitation Deck */
function initInvitationDeck() {
  const coverGate = document.getElementById('coverGate');
  const deck = document.getElementById('slideshowDeck');
  const microNav = document.getElementById('microNav');
  const enterBtn = document.getElementById('enterSlideshowBtn');
  const slides = Array.from(document.querySelectorAll('#slideshowDeck .slide'));
  const dotsContainer = document.getElementById('slideDots');
  const prevBtn = document.getElementById('prevSlideBtn');
  const nextBtn = document.getElementById('nextSlideBtn');

  if (!slides.length || !deck) return;

  // Slides where the right-edge micro-dots sit over a light ivory/blush surface
  const lightSlideIndices = new Set([0, 4, 6]);
  let isOpened = false;
  let current = 0;
  let isTransitioning = false;
  let wheelBuffer = 0;
  let wheelResetTimer = null;

  // Build minimal dot indicators for the 8 invitation slides (excluding cover)
  const dots = [];
  if (dotsContainer) {
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'micro-dot' + (idx === 0 ? ' is-active' : '');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', String(idx === 0));
      dot.setAttribute('aria-label', `Slide ${idx + 1} of ${slides.length}`);
      dot.addEventListener('click', () => {
        if (isOpened) goToSlide(idx);
      });
      dotsContainer.appendChild(dot);
      dots.push(dot);
    });
  }

  const syncChrome = (idx) => {
    document.body.classList.toggle('on-light-slide', lightSlideIndices.has(idx));

    dots.forEach((dot, i) => {
      const active = i === idx;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });

    if (prevBtn) prevBtn.style.opacity = idx === 0 ? '0.2' : '';
    if (nextBtn) nextBtn.style.opacity = idx === slides.length - 1 ? '0.2' : '';
  };

  const openInvitation = () => {
    if (isOpened) return;
    isOpened = true;

    if (coverGate) coverGate.classList.add('is-opened');
    document.body.classList.remove('cover-locked');

    deck.classList.remove('is-locked');
    deck.setAttribute('aria-hidden', 'false');

    if (microNav) {
      microNav.classList.remove('is-hidden');
      microNav.setAttribute('aria-hidden', 'false');
    }

    document.dispatchEvent(new CustomEvent('invitation:opened'));

    // Activate Slide 1 with cascading entrance animations after slight reveal delay
    setTimeout(() => {
      slides[0].classList.add('is-active');
      syncChrome(0);
    }, 180);
  };

  const goToSlide = (targetIdx) => {
    if (
      !isOpened ||
      isTransitioning ||
      targetIdx < 0 ||
      targetIdx >= slides.length ||
      targetIdx === current
    ) {
      return;
    }

    isTransitioning = true;
    const outgoing = slides[current];
    const incoming = slides[targetIdx];
    const goingForward = targetIdx > current;

    outgoing.classList.remove('is-active');
    outgoing.classList.add(goingForward ? 'is-exiting-up' : 'is-exiting-down');

    incoming.scrollTop = 0;
    incoming.classList.remove('is-exiting-up', 'is-exiting-down');
    incoming.classList.add('is-active');

    current = targetIdx;
    syncChrome(current);

    setTimeout(() => {
      outgoing.classList.remove('is-exiting-up', 'is-exiting-down');
      isTransitioning = false;
    }, 920);
  };

  if (enterBtn) enterBtn.addEventListener('click', openInvitation);
  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(current + 1));

  // Fluid Wheel / Trackpad Gesture Navigation (active only after Open Invitation)
  window.addEventListener(
    'wheel',
    (event) => {
      if (!isOpened) return;

      const lightbox = document.getElementById('collageLightbox');
      if (lightbox && !lightbox.hidden) return;

      const activeSlide = slides[current];
      const hasOverflow = activeSlide.scrollHeight > activeSlide.clientHeight + 6;

      if (hasOverflow) {
        const atTop = activeSlide.scrollTop <= 2;
        const atBottom =
          activeSlide.scrollTop + activeSlide.clientHeight >= activeSlide.scrollHeight - 2;
        if ((event.deltaY > 0 && !atBottom) || (event.deltaY < 0 && !atTop)) {
          return;
        }
      }

      event.preventDefault();
      if (isTransitioning) return;

      wheelBuffer += event.deltaY;
      clearTimeout(wheelResetTimer);
      wheelResetTimer = setTimeout(() => {
        wheelBuffer = 0;
      }, 160);

      if (wheelBuffer > 38) {
        wheelBuffer = 0;
        goToSlide(current + 1);
      } else if (wheelBuffer < -38) {
        wheelBuffer = 0;
        goToSlide(current - 1);
      }
    },
    { passive: false }
  );

  // Touch Swipe Navigation (active only after Open Invitation)
  let touchStartY = 0;
  let touchStartX = 0;

  window.addEventListener(
    'touchstart',
    (event) => {
      touchStartY = event.touches[0].clientY;
      touchStartX = event.touches[0].clientX;
    },
    { passive: true }
  );

  window.addEventListener(
    'touchend',
    (event) => {
      if (!isOpened) return;

      const lightbox = document.getElementById('collageLightbox');
      if (lightbox && !lightbox.hidden) return;

      const deltaY = touchStartY - event.changedTouches[0].clientY;
      const deltaX = touchStartX - event.changedTouches[0].clientX;

      if (Math.abs(deltaY) < 40 || Math.abs(deltaX) > Math.abs(deltaY)) return;

      const activeSlide = slides[current];
      const hasOverflow = activeSlide.scrollHeight > activeSlide.clientHeight + 6;
      if (hasOverflow) {
        const atTop = activeSlide.scrollTop <= 2;
        const atBottom =
          activeSlide.scrollTop + activeSlide.clientHeight >= activeSlide.scrollHeight - 2;
        if ((deltaY > 0 && !atBottom) || (deltaY < 0 && !atTop)) {
          return;
        }
      }

      if (deltaY > 0) goToSlide(current + 1);
      else goToSlide(current - 1);
    },
    { passive: true }
  );

  // Keyboard Navigation (active only after Open Invitation)
  document.addEventListener('keydown', (event) => {
    if (!isOpened) return;

    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const lightbox = document.getElementById('collageLightbox');
    if (lightbox && !lightbox.hidden) return;

    if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
      event.preventDefault();
      goToSlide(current + 1);
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      goToSlide(current - 1);
    }
  });
}

/* 2. Minimal Collage Lightbox */
function initCollageLightbox() {
  const trigger = document.getElementById('collageTrigger');
  const lightbox = document.getElementById('collageLightbox');
  const backdrop = document.getElementById('lightboxBackdrop');
  const closeBtn = document.getElementById('lightboxCloseBtn');

  if (!trigger || !lightbox || !closeBtn) return;

  const open = () => {
    lightbox.hidden = false;
    closeBtn.focus();
  };

  const close = () => {
    lightbox.hidden = true;
    trigger.focus();
  };

  trigger.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  if (backdrop) backdrop.addEventListener('click', close);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !lightbox.hidden) close();
  });
}

/* 3. Leave Your Blessings (WhatsApp 7406896001 & Email rakeshnagathan7@gmail.com) */
function initBlessingsForm() {
  const nameInput = document.getElementById('wishName');
  const messageInput = document.getElementById('wishMessage');
  const whatsappBtn = document.getElementById('sendWhatsappBtn');
  const emailBtn = document.getElementById('sendEmailBtn');
  const feedbackEl = document.getElementById('blessingsFeedback');

  if (!nameInput || !messageInput || !whatsappBtn || !emailBtn) return;

  const buildMessage = () => {
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || !message) {
      if (feedbackEl) {
        feedbackEl.textContent = 'Please enter your name and blessing message.';
      }
      (!name ? nameInput : messageInput).focus();
      return null;
    }

    const text = `Wedding Blessings for Rakesh & Sheetal\n\n"${message}"\n\nWith love,\n${name}`;
    return { name, text };
  };

  whatsappBtn.addEventListener('click', () => {
    const payload = buildMessage();
    if (!payload) return;
    window.open(
      `https://wa.me/917406896001?text=${encodeURIComponent(payload.text)}`,
      '_blank',
      'noopener,noreferrer'
    );
    if (feedbackEl) {
      feedbackEl.textContent = 'Opening WhatsApp to send your blessing to 7406896001.';
    }
  });

  emailBtn.addEventListener('click', () => {
    const payload = buildMessage();
    if (!payload) return;
    const subject = `Wedding Blessings for Rakesh & Sheetal — from ${payload.name}`;
    window.location.href = `mailto:rakeshnagathan7@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(payload.text)}`;
    if (feedbackEl) {
      feedbackEl.textContent = 'Opening email to send your blessing to rakeshnagathan7@gmail.com.';
    }
  });
}

/* 4. Interactive Subtle 3D Cursor Tilt on 3D PNG Stages */
function init3DTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.js-tilt-3d').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 10}deg) translateZ(14px) scale(1.025)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

let musicInitialized = false;

/* 5. Background Wedding Music Controller */
function initBackgroundMusic() {
  if (musicInitialized) return;
  const audio = document.getElementById('bgMusic');
  const toggleBtn = document.getElementById('musicToggleBtn');
  if (!audio) return;
  musicInitialized = true;

  audio.volume = 0.78;
  let userPaused = false;
  let hasStarted = false;

  const syncUI = (playing) => {
    if (!toggleBtn) return;
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.setAttribute('aria-label', playing ? 'Pause wedding music' : 'Play wedding music');
  };

  const tryPlay = () => {
    if (userPaused) return;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          hasStarted = true;
          syncUI(true);
          cleanupUnlockListeners();
        })
        .catch(() => {
          syncUI(false);
        });
    }
  };

  const onFirstInteraction = (event) => {
    if (userPaused || (toggleBtn && toggleBtn.contains(event.target))) return;
    if (!hasStarted || audio.paused) {
      tryPlay();
    }
  };

  function cleanupUnlockListeners() {
    window.removeEventListener('pointerdown', onFirstInteraction, true);
    window.removeEventListener('pointerup', onFirstInteraction, true);
    window.removeEventListener('touchstart', onFirstInteraction, true);
    window.removeEventListener('touchend', onFirstInteraction, true);
    window.removeEventListener('click', onFirstInteraction, true);
    document.removeEventListener('keydown', onFirstInteraction, true);
  }

  window.addEventListener('pointerdown', onFirstInteraction, true);
  window.addEventListener('pointerup', onFirstInteraction, true);
  window.addEventListener('touchstart', onFirstInteraction, { capture: true, passive: true });
  window.addEventListener('touchend', onFirstInteraction, { capture: true, passive: true });
  window.addEventListener('click', onFirstInteraction, true);
  document.addEventListener('keydown', onFirstInteraction, true);

  audio.addEventListener('canplay', () => {
    if (!hasStarted && !userPaused) tryPlay();
  });

  window.addEventListener('pageshow', () => {
    if (!hasStarted && !userPaused) tryPlay();
  });

  document.addEventListener('invitation:opened', () => {
    if (!userPaused) tryPlay();
  });

  audio.addEventListener('play', () => syncUI(true));
  audio.addEventListener('pause', () => syncUI(false));

  if (toggleBtn) {
    toggleBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      if (audio.paused) {
        userPaused = false;
        tryPlay();
      } else {
        userPaused = true;
        audio.pause();
        syncUI(false);
      }
    });
  }

  // Attempt immediate background playback as soon as the cover screen enters
  tryPlay();
}
