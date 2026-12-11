(() => {
  'use strict';
  const audio = document.getElementById('weddingAudio');
  const travelMap = document.querySelector('.travel-map');
  if (travelMap && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    travelMap.classList.add('is-animated');
    new IntersectionObserver(entries => {
      entries.forEach(entry => travelMap.classList.toggle('is-visible', entry.isIntersecting));
    }, {threshold: 0.15}).observe(travelMap);
  }

  // Enhanced travel memory modal: supports multi-photo carousels and WebM videos.
  const memoryDialog = document.createElement('dialog');
  memoryDialog.className = 'memory-dialog';
  memoryDialog.setAttribute('aria-labelledby', 'memory-title');
  memoryDialog.innerHTML = `
    <button class="memory-close" type="button" aria-label="Đóng kỷ niệm">×</button>
    <div class="memory-stage">
      <div class="memory-media"></div>
      <button class="memory-nav memory-nav--prev" type="button" aria-label="Ảnh trước" hidden>‹</button>
      <button class="memory-nav memory-nav--next" type="button" aria-label="Ảnh tiếp theo" hidden>›</button>
      <span class="memory-counter" hidden></span>
    </div>
    <div class="memory-thumbs" hidden></div>
    <div class="memory-copy">
      <p class="memory-sample" hidden>Ảnh mẫu · Chờ ảnh chuyến đi của chúng mình</p>
      <h2 id="memory-title"></h2>
      <p class="memory-caption" hidden></p>
      <p class="memory-note"></p>
    </div>`;
  document.body.append(memoryDialog);

  const memoryMediaEl = memoryDialog.querySelector('.memory-media');
  const memoryPrevBtn = memoryDialog.querySelector('.memory-nav--prev');
  const memoryNextBtn = memoryDialog.querySelector('.memory-nav--next');
  const memoryCounterEl = memoryDialog.querySelector('.memory-counter');
  const memoryThumbsEl = memoryDialog.querySelector('.memory-thumbs');
  const memoryCaptionEl = memoryDialog.querySelector('.memory-caption');
  let memoryTrigger, activeMemoryItem = null, activeMediaList = [], activeMediaIndex = 0, memoryTouchX = null, pausedBgmForVideo = false;

  function stopMemoryVideo() {
    const vid = memoryMediaEl.querySelector('video');
    if (vid) {
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
    }
  }

  function renderMemorySlide() {
    stopMemoryVideo();
    const entry = activeMediaList[activeMediaIndex];
    if (!entry) return;
    memoryMediaEl.replaceChildren();
    if (entry.type === 'video') {
      const video = document.createElement('video');
      video.className = 'memory-video';
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      if (entry.poster) video.poster = entry.poster;
      const source = document.createElement('source');
      source.src = entry.src;
      source.type = 'video/webm';
      video.append(source);
      video.addEventListener('play', () => {
        if (audio && !audio.paused) {
          audio.pause();
          pausedBgmForVideo = true;
        }
      });
      memoryMediaEl.append(video);
    } else {
      const img = document.createElement('img');
      img.className = 'memory-photo';
      img.src = entry.src;
      img.alt = entry.caption || `Kỷ niệm tại ${activeMemoryItem.name}`;
      img.decoding = 'async';
      memoryMediaEl.append(img);
    }
    const multi = activeMediaList.length > 1;
    memoryPrevBtn.hidden = !multi;
    memoryNextBtn.hidden = !multi;
    memoryCounterEl.hidden = !multi;
    if (multi) {
      memoryCounterEl.textContent = `${activeMediaIndex + 1} / ${activeMediaList.length}`;
    }
    if (entry.caption) {
      memoryCaptionEl.textContent = entry.caption;
      memoryCaptionEl.hidden = false;
    } else {
      memoryCaptionEl.hidden = true;
    }
    [...memoryThumbsEl.children].forEach((btn, i) => {
      btn.setAttribute('aria-current', String(i === activeMediaIndex));
    });
  }

  function stepMemory(dir) {
    if (activeMediaList.length < 2) return;
    activeMediaIndex = (activeMediaIndex + dir + activeMediaList.length) % activeMediaList.length;
    renderMemorySlide();
  }

  function openMemory(trigger) {
    const item = window.travelMemories?.[Number(trigger.dataset.memory)];
    if (!item) return;
    memoryTrigger = trigger;
    activeMemoryItem = item;
    activeMediaList = Array.isArray(item.media) && item.media.length
      ? item.media
      : [{ type: 'image', src: item.image, caption: '' }];
    activeMediaIndex = 0;

    memoryDialog.querySelector('h2').textContent = item.name;
    memoryDialog.querySelector('.memory-note').textContent = item.note;
    memoryDialog.querySelector('.memory-sample').hidden = !item.sample;

    memoryThumbsEl.replaceChildren();
    if (activeMediaList.length > 1) {
      memoryThumbsEl.hidden = false;
      activeMediaList.forEach((m, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'memory-thumb';
        btn.setAttribute('aria-label', `${m.type === 'video' ? 'Video' : 'Ảnh'} ${i + 1}: ${m.caption || item.name}`);
        const thumbImg = document.createElement('img');
        thumbImg.src = m.type === 'video' ? (m.poster || item.image) : m.src;
        thumbImg.alt = '';
        thumbImg.loading = 'lazy';
        btn.append(thumbImg);
        if (m.type === 'video') {
          const badge = document.createElement('span');
          badge.className = 'memory-thumb__play';
          badge.setAttribute('aria-hidden', 'true');
          badge.textContent = '▶';
          btn.append(badge);
        }
        btn.addEventListener('click', () => {
          activeMediaIndex = i;
          renderMemorySlide();
        });
        memoryThumbsEl.append(btn);
      });
    } else {
      memoryThumbsEl.hidden = true;
    }

    renderMemorySlide();
    memoryDialog.showModal();
  }

  document.querySelectorAll('[data-memory]').forEach(trigger => {
    trigger.addEventListener('click', () => openMemory(trigger));
    trigger.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openMemory(trigger); }
    });
  });
  memoryPrevBtn.addEventListener('click', () => stepMemory(-1));
  memoryNextBtn.addEventListener('click', () => stepMemory(1));
  memoryDialog.querySelector('.memory-close').addEventListener('click', () => memoryDialog.close());
  memoryDialog.addEventListener('click', event => {
    if (event.target === memoryDialog) {
      const r = memoryDialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) memoryDialog.close();
    }
  });
  memoryDialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); stepMemory(1); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); stepMemory(-1); }
  });
  memoryDialog.addEventListener('touchstart', event => {
    memoryTouchX = event.touches.length === 1 ? event.touches[0].clientX : null;
  }, {passive: true});
  memoryDialog.addEventListener('touchend', event => {
    if (memoryTouchX !== null && event.changedTouches.length) {
      const dx = event.changedTouches[0].clientX - memoryTouchX;
      if (Math.abs(dx) > 55) stepMemory(dx < 0 ? 1 : -1);
    }
    memoryTouchX = null;
  }, {passive: true});
  memoryDialog.addEventListener('close', () => {
    stopMemoryVideo();
    if (pausedBgmForVideo && audio) {
      pausedBgmForVideo = false;
      audio.play().catch(() => {});
    }
    memoryTrigger?.focus({preventScroll: true});
  });
  ['wheel', 'touchstart', 'touchmove', 'touchend'].forEach(type => memoryDialog.addEventListener(type, event => event.stopPropagation(), {passive: true}));

  const cover = document.querySelector('.curtain');
  cover.querySelectorAll('.curtain__botanical').forEach(flower => {
    const crystals = document.createElement('span');
    crystals.className = 'lotus-crystals';
    crystals.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 9; i++) {
      const crystal = document.createElement('i');
      crystal.style.cssText = `--size:${4+i%3*2}px;--dx:${(i%2?-1:1)*(18+i*6)}px;--dy:${-28-i*8}px;--duration:${3.5+i%4*.6}s;--delay:${-i*.55}s`;
      crystals.append(crystal);
    }
    flower.append(crystals);
  });
  cover.querySelectorAll('.curtain__half').forEach(panel => {
    const glow = document.createElement('span'); glow.className = 'curtain-pattern-glow'; glow.setAttribute('aria-hidden', 'true'); panel.prepend(glow);
    panel.addEventListener('pointermove', event => { const rect = panel.getBoundingClientRect(); panel.style.setProperty('--light-x', `${event.clientX - rect.left}px`); panel.style.setProperty('--light-y', `${event.clientY - rect.top}px`); });
  });

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Reuse the real RSVP form so validation, saved input and submission stay in sync.
  const rsvpForm = document.getElementById('rsvpForm');
  const rsvpContent = rsvpForm.parentElement;
  const rsvpHome = document.createComment('RSVP form home');
  rsvpContent.before(rsvpHome);
  const invitationAlert = document.createElement('dialog');
  invitationAlert.className = 'invitation-alert';
  invitationAlert.tabIndex = -1;
  invitationAlert.setAttribute('aria-labelledby', 'invitation-alert-title');
  invitationAlert.setAttribute('aria-describedby', 'invitation-alert-description');
  invitationAlert.innerHTML = `
    <button class="invitation-alert__close" type="button" aria-label="Đóng lời mời xác nhận">×</button>
    <div class="invitation-alert__scroll">
      <header class="invitation-alert__heading">
        <img class="invitation-alert__logo" src="picture/LOGO.svg" width="68" height="68" alt="">
        <p class="invitation-alert__names">HẢI NAM &amp; PHƯƠNG THÚY</p>
        <p class="invitation-alert__date">20 . 02 . 2027 · HÀ NỘI</p>
        <h2 id="invitation-alert-title">Hẹn bạn ngày chung vui</h2>
        <div class="invitation-alert__rule" aria-hidden="true"><span>♡</span></div>
        <p id="invitation-alert-description">Để lại lời hồi đáp để chúng mình chuẩn bị chỗ ngồi và đón tiếp bạn thật chu đáo nhé.</p>
      </header>
      <div class="rsvp invitation-alert__content"></div>
      <button class="invitation-alert__later" type="button">Để mình xem thiệp trước</button>
    </div>`;
  document.body.append(invitationAlert);
  const closeAlert = () => {
    if (invitationAlert.open) invitationAlert.close();
  };
  let savedScrollY = 0;
  let savedSnapType = '';
  let rsvpInteracted = false;
  rsvpForm.addEventListener('input', () => { rsvpInteracted = true; }, {once: true});
  rsvpForm.addEventListener('focusin', () => {
    if (!invitationAlert.open) rsvpInteracted = true;
  });
  invitationAlert.querySelector('.invitation-alert__close').addEventListener('click', closeAlert);
  invitationAlert.querySelector('.invitation-alert__later').addEventListener('click', closeAlert);
  invitationAlert.addEventListener('click', event => {
    if (event.target === invitationAlert) {
      const r = invitationAlert.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeAlert();
    }
  });
  // Prevent background page scrolling while modal is open WITHOUT toggling body overflow (which resets scrollTop to 0 on iOS Safari / Zalo WebView).
  const blockBgScroll = event => {
    if (!invitationAlert.open) return;
    if (!event.target.closest('.invitation-alert__scroll')) {
      event.preventDefault();
    }
  };
  window.addEventListener('wheel', blockBgScroll, {passive: false, capture: true});
  window.addEventListener('touchmove', blockBgScroll, {passive: false, capture: true});

  function pinBackgroundScroll(targetY) {
    const restore = () => {
      if (Math.abs(window.scrollY - targetY) > 1) {
        window.scrollTo({top: targetY, left: 0, behavior: 'instant'});
      }
    };
    restore();
    requestAnimationFrame(restore);
    setTimeout(restore, 60);
  }

  invitationAlert.addEventListener('close', () => {
    rsvpHome.after(rsvpContent);
    const homeParent = rsvpHome.parentElement;
    if (homeParent) homeParent.style.minHeight = '';
    document.body.classList.remove('rsvp-alert-open');
    pinBackgroundScroll(savedScrollY);
    requestAnimationFrame(() => {
      document.documentElement.style.scrollSnapType = savedSnapType;
    });
  });
  ['wheel', 'touchstart', 'touchmove', 'touchend'].forEach(type => invitationAlert.addEventListener(type, event => event.stopPropagation(), {passive: true}));
  function isRsvpSectionVisible() {
    const sec = document.getElementById('xac-nhan');
    if (!sec) return false;
    const r = sec.getBoundingClientRect();
    return r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.15;
  }
  function showInvitationAlert() {
    if (invitationAlert.open || rsvpInteracted || isRsvpSectionVisible()) return;
    if (!document.getElementById('rsvpDone').hidden || rsvpForm.querySelector('button[type="submit"]').disabled) return;
    const musicPanel = document.getElementById('musicPanel');
    if (musicPanel && !musicPanel.hidden) {
      setTimeout(showInvitationAlert, 6000);
      return;
    }
    const otherDialog = document.querySelector('dialog[open]');
    if (otherDialog) {
      otherDialog.addEventListener('close', showInvitationAlert, {once: true});
      return;
    }
    savedScrollY = window.scrollY;
    savedSnapType = document.documentElement.style.scrollSnapType;
    document.documentElement.style.scrollSnapType = 'none';
    const homeParent = rsvpHome.parentElement;
    if (homeParent) homeParent.style.minHeight = `${homeParent.offsetHeight}px`;
    invitationAlert.querySelector('.invitation-alert__content').append(rsvpContent);
    // Ensure every element inside the moved form is immediately visible (never stuck in scroll-reveal opacity:0).
    rsvpContent.querySelectorAll('.motion-ready').forEach(el => {
      el.classList.remove('motion-ready');
      el.classList.add('motion-visible');
    });
    document.body.classList.add('rsvp-alert-open');
    invitationAlert.showModal();
    const scroller = invitationAlert.querySelector('.invitation-alert__scroll');
    if (scroller) scroller.scrollTop = 0;
    invitationAlert.focus({preventScroll: true});
    pinBackgroundScroll(savedScrollY);
  }
  document.getElementById('openBtn').addEventListener('click', () => {
    setTimeout(showInvitationAlert, 30000);
  }, {once: true});

  // A small, fixed pool of decorative flowers and butterflies follows the viewport.
  document.getElementById('openBtn').addEventListener('click', () => {
    const garden = document.createElement('div');
    garden.className = 'wedding-garden';
    garden.setAttribute('aria-hidden', 'true');
    const flower = '<svg viewBox="0 0 40 40" fill="currentColor"><g opacity=".8"><ellipse cx="20" cy="12" rx="5" ry="9"/><ellipse cx="20" cy="12" rx="5" ry="9" transform="rotate(72 20 20)"/><ellipse cx="20" cy="12" rx="5" ry="9" transform="rotate(144 20 20)"/><ellipse cx="20" cy="12" rx="5" ry="9" transform="rotate(216 20 20)"/><ellipse cx="20" cy="12" rx="5" ry="9" transform="rotate(288 20 20)"/></g><circle cx="20" cy="20" r="3" fill="#c9ac6b"/></svg>';
    const butterfly = '<svg viewBox="0 0 40 40" fill="currentColor"><g class="garden-wings"><path d="M20 20C5-3 0 8 6 20c-9 13 7 20 14 3C27 40 43 33 34 20 40 8 35-3 20 20Z" opacity=".8"/></g><path d="M20 16v12m0-11-4-6m4 6 4-6" fill="none" stroke="#b28b43" stroke-width="1.2" stroke-linecap="round"/></svg>';
    for (let i = 0; i < 16; i++) {
      const particle = document.createElement('i');
      particle.className = i % 3 === 0 ? 'garden-particle garden-particle--butterfly' : 'garden-particle';
      particle.style.cssText = `--x:${5 + (i * 37 % 90)}%;--duration:${20 + (i % 5) * 3}s;--delay:${i * 1.1}s;--drift:${i % 2 ? 45 : -45}px;--size:${18 + (i % 4) * 4}px;--turn:${i % 2 ? 140 : -120}deg;color:${i % 3 ? '#e9c9b3' : '#e5c77e'}`;
      if (i % 3 === 0) particle.style.color = '#f3a6c3';
      particle.innerHTML = i % 3 === 0 ? butterfly : flower;
      garden.append(particle);
    }
    document.body.append(garden);
    const pauseGarden = () => garden.classList.toggle('is-paused', document.hidden);
    document.addEventListener('visibilitychange', pauseGarden);
    pauseGarden();
  }, {once: true});

  const dock = document.querySelector('.wedding-dock');
  const menuToggle = document.getElementById('dockMore');
  const menu = document.getElementById('dockMenu');
  document.getElementById('dockMusicSlot').prepend(document.getElementById('musicWidget'));
  function closeMenu(returnFocus = false) {
    menu.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) menuToggle.focus();
  }
  menuToggle.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open; menuToggle.setAttribute('aria-expanded', String(open));
    document.getElementById('musicPanel').hidden = true;
    document.getElementById('musicSettings').setAttribute('aria-expanded', 'false');
  });
  document.getElementById('musicSettings').addEventListener('click', () => closeMenu());
  dock.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    closeMenu();
    const target = link.hash ? document.querySelector(link.hash) : null;
    if (target) { target.setAttribute('tabindex', '-1'); target.focus({preventScroll: true}); }
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) closeMenu(true);
  });
  document.addEventListener('pointerdown', event => { if (!dock.contains(event.target)) closeMenu(); });
  dock.addEventListener('focusout', event => { if (event.relatedTarget && !dock.contains(event.relatedTarget)) closeMenu(); });
  ['wheel', 'touchstart', 'touchmove', 'touchend'].forEach(type => dock.addEventListener(type, event => event.stopPropagation(), {passive: true}));

  const navLinks = [...dock.querySelectorAll('a')];
  let navFrame = 0;
  function updateNav() {
    const marker = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + innerHeight * .2;
    let currentId = '';
    document.querySelectorAll('#main > [id]').forEach(section => {
      if (section.getBoundingClientRect().top <= marker) currentId = section.id;
    });
    navLinks.forEach(link => {
      if (link.hash === '#' + currentId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    navFrame = 0;
  }
  addEventListener('scroll', () => { if (!navFrame) navFrame = requestAnimationFrame(updateNav); }, {passive: true});
  addEventListener('resize', updateNav); updateNav();

  const footer = document.querySelector('.foot');
  let spotFrame = 0, spotX = 0, spotY = 0;
  footer.addEventListener('pointermove', event => {
    const bounds = footer.getBoundingClientRect();
    spotX = event.clientX - bounds.left; spotY = event.clientY - bounds.top;
    footer.classList.add('is-spotlit');
    if (!spotFrame) spotFrame = requestAnimationFrame(() => {
      footer.style.setProperty('--spot-x', `${spotX}px`);
      footer.style.setProperty('--spot-y', `${spotY}px`);
      spotFrame = 0;
    });
  }, {passive: true});
  ['pointerleave', 'pointercancel'].forEach(type => footer.addEventListener(type, () => footer.classList.remove('is-spotlit')));
  footer.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') footer.classList.remove('is-spotlit'); });

  // Hero couple photograph (Áo dài concept wide portrait)
  const heroTitle = document.querySelector('.hero__title');
  const portraits = document.createElement('div');
  portraits.className = 'hero__portraits hero__portraits--couple';
  const portrait = document.createElement('figure');
  portrait.className = 'hero__portrait hero__portrait--couple';
  portrait.innerHTML = '<button type="button" aria-label="Xem lớn ảnh cưới áo dài Hải Nam và Phương Thúy"><img src="picture/prewedding/aodai-06.webp" alt="Ảnh cưới áo dài sen hồng Hải Nam và Phương Thúy" width="1434" height="954" fetchpriority="high"></button>';
  portraits.append(portrait);
  heroTitle.after(portraits);
  portraits.before(document.querySelector('.hero__logo'));

  const intro = document.querySelector('.intro');
  intro.id = 'loi-moi';
  const cue = document.createElement('a');
  cue.className = 'hero__scroll'; cue.href = '#loi-moi';
  cue.innerHTML = 'CÙNG ĐỌC LỜI MỜI<span aria-hidden="true">↓</span>';
  document.querySelector('.hero .wrap').append(cue);

  document.getElementById('openBtn').addEventListener('click', () => {
    document.body.classList.add('invitation-enter');
    setTimeout(() => document.body.classList.remove('invitation-enter'), 8000);
    if (reduced.matches) return;
    const sparks = document.createElement('div');
    sparks.className = 'opening-sparks'; sparks.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 22; i++) {
      const spark = document.createElement('i');
      spark.style.cssText = `--x:${15 + Math.random() * 70}%;--delay:${Math.random() * .6}s;--drift:${Math.random() * 150 - 75}px`;
      sparks.append(spark);
    }
    document.body.append(sparks); setTimeout(() => sparks.remove(), 3200);
  }, {once: true});

  // Fullscreen photo lightbox supporting dynamic photo sets (featured plates, timeline, Pre-wedding concepts, hero).
  const dialog = document.createElement('dialog');
  dialog.className = 'photo-viewer';
  dialog.setAttribute('aria-label', 'Album ảnh');
  dialog.innerHTML = '<span class="photo-counter"></span><button type="button" class="photo-close" aria-label="Đóng ảnh">×</button><button type="button" class="photo-prev" aria-label="Ảnh trước">‹</button><img alt=""><p></p><button type="button" class="photo-next" aria-label="Ảnh tiếp theo">›</button>';
  document.body.append(dialog);
  let activeViewerList = [], current = 0, origin, startX;

  function renderPhoto() {
    const photo = activeViewerList[current];
    if (!photo) return;
    const img = dialog.querySelector('img');
    img.src = photo.src;
    img.alt = photo.alt || photo.caption || '';
    dialog.querySelector('p').textContent = photo.caption || '';
    const counter = dialog.querySelector('.photo-counter');
    if (activeViewerList.length > 1) {
      counter.textContent = `${current + 1} / ${activeViewerList.length}`;
      counter.hidden = false;
    } else {
      counter.hidden = true;
    }
    dialog.querySelectorAll('.photo-prev,.photo-next').forEach(button => { button.hidden = activeViewerList.length < 2; });
  }

  function showPhotoList(list, index) {
    if (!list || !list.length) return;
    activeViewerList = list;
    current = Math.max(0, Math.min(index, list.length - 1));
    origin = document.activeElement;
    renderPhoto();
    document.body.classList.add('photo-viewing');
    dialog.showModal();
    dialog.querySelector('.photo-close').focus();
  }

  function step(direction) {
    if (activeViewerList.length < 2) return;
    current = (current + direction + activeViewerList.length) % activeViewerList.length;
    renderPhoto();
  }

  dialog.querySelector('.photo-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.photo-prev').addEventListener('click', () => step(-1));
  dialog.querySelector('.photo-next').addEventListener('click', () => step(1));
  dialog.addEventListener('close', () => { document.body.classList.remove('photo-viewing'); if (origin) origin.focus({preventScroll: true}); });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1); } });
  dialog.addEventListener('touchstart', event => { startX = event.touches.length === 1 ? event.touches[0].clientX : null; }, {passive: true});
  dialog.addEventListener('touchend', event => { if (startX !== null && event.changedTouches.length) { const dx = event.changedTouches[0].clientX - startX; if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1); } startX = null; }, {passive: true});
  ['wheel', 'touchstart', 'touchmove', 'touchend'].forEach(type => dialog.addEventListener(type, event => event.stopPropagation(), {passive: true}));

  // Story timeline photos: preserve individual captions & allow clicking to zoom.
  const chapters = [...document.querySelectorAll('.chapter')];
  const timelinePhotos = [];
  chapters.forEach(chapter => {
    const yearLabel = chapter.querySelector('.chapter__year')?.firstChild?.textContent?.trim() || '';
    chapter.querySelectorAll('.chapter__photo').forEach(fig => {
      const photo = fig.querySelector('img');
      if (!photo) return;
      photo.addEventListener('error', () => { photo.hidden = true; });
      photo.addEventListener('load', () => { photo.hidden = false; });
      if (photo.complete && !photo.naturalWidth) photo.hidden = true;
      const figcap = fig.querySelector('figcaption')?.textContent?.trim() || photo.alt || '';
      const idx = timelinePhotos.length;
      timelinePhotos.push({
        src: photo.getAttribute('src'),
        alt: photo.alt || figcap,
        caption: yearLabel && !figcap.includes(yearLabel) ? `${yearLabel} · ${figcap}` : figcap
      });
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chapter__open';
      btn.setAttribute('aria-label', `Xem lớn: ${figcap}`);
      btn.addEventListener('click', () => showPhotoList(timelinePhotos, idx));
      fig.append(btn);
    });
  });

  const qr = document.querySelector('.gift__qr img');
  if (qr) {
    qr.addEventListener('error', () => { qr.hidden = true; });
    if (qr.complete && !qr.naturalWidth) qr.hidden = true;
  }

  const story = document.querySelector('.story__list');
  const connector = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  connector.classList.add('story-connector'); connector.setAttribute('aria-hidden', 'true');
  const route = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  connector.append(route); story.prepend(connector);
  function drawJourney() {
    const bounds = story.getBoundingClientRect();
    connector.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    route.setAttribute('points', chapters.map(chapter => {
      const marker = chapter.querySelector('.chapter__year').getBoundingClientRect();
      return `${marker.left + marker.width / 2 - bounds.left},${marker.top + marker.height / 2 - bounds.top}`;
    }).join(' '));
  }
  new ResizeObserver(drawJourney).observe(story);
  document.fonts.ready.then(drawJourney);
  let scheduled = false;
  function updateStory() {
    const rect = story.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (innerHeight * .65 - rect.top) / rect.height));
    story.style.setProperty('--story-progress', `${progress * 100}%`);
    scheduled = false;
  }
  addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(updateStory); } }, {passive: true});
  addEventListener('resize', updateStory); updateStory();

  // Featured 12-plate editorial grid
  const featuredPhotos = [];
  document.querySelectorAll('.plate').forEach(plate => {
    const img = plate.querySelector('img');
    if (!img) return;
    const capEl = plate.querySelector('figcaption');
    const caption = capEl?.textContent?.trim() || img.alt || 'Kỷ niệm của chúng mình';
    img.alt = img.alt || caption;
    img.loading = 'lazy';
    const position = featuredPhotos.length;
    featuredPhotos.push({ src: img.getAttribute('src'), alt: img.alt, caption });
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'album-open';
    button.setAttribute('aria-label', `Xem lớn: ${caption}`);
    button.innerHTML = '<span aria-hidden="true">↗</span>';
    button.addEventListener('click', () => showPhotoList(featuredPhotos, position));
    plate.append(button);
  });

  portrait.querySelector('button').addEventListener('click', () => {
    const allHero = Array.isArray(window.PREWEDDING_PHOTOS) && window.PREWEDDING_PHOTOS.length
      ? window.PREWEDDING_PHOTOS.map(p => ({ src: p.src, alt: p.caption, caption: `${p.conceptLabel} · ${p.caption}` }))
      : [{ src: 'picture/prewedding/aodai-06.webp', alt: 'Ảnh cưới áo dài Hải Nam & Phương Thúy', caption: 'Hải Nam & Phương Thúy' }];
    const heroIdx = Math.max(0, allHero.findIndex(p => p.src === 'picture/prewedding/aodai-06.webp'));
    showPhotoList(allHero, heroIdx);
  });

  const launch = document.getElementById('musicLaunch');
  function syncRecord() { launch.classList.toggle('is-playing', !audio.paused); }
  audio.addEventListener('play', syncRecord); audio.addEventListener('pause', syncRecord); syncRecord();

  // Interactive February 2027 Wedding Calendar synced with the two ceremony cards.
  const calRoot = document.getElementById('weddingCalendar');
  if (calRoot) {
    const calEvents = {
      '17': {
        tag: 'Gia tiên · Thứ Tư',
        headline: 'Lễ Gia tiên & Ăn hỏi',
        dates: '17/02/2027 · <em>12 tháng Giêng năm Đinh Mùi</em>',
        loc: '07:00 · Nhà gái — Nam Đầm Vạc, Vĩnh Yên, Vĩnh Phúc'
      },
      '20': {
        tag: 'Tiệc nhà hàng · Thứ Bảy',
        headline: 'Lễ Thành hôn & Tiệc nhà hàng',
        dates: '20/02/2027 · <em>15 tháng Giêng năm Đinh Mùi</em>',
        loc: '09:30 · Trống Đồng Palace Linh Đàm, Hà Nội'
      }
    };
    const detailEl = document.getElementById('calDetail');
    const tagEl = document.getElementById('calTag');
    const headEl = document.getElementById('calHeadline');
    const datesEl = document.getElementById('calDates');
    const locEl = document.getElementById('calLoc');
    const calTriggers = [...calRoot.querySelectorAll('[data-cal-day]')];
    const eventCards = [...document.querySelectorAll('.event[data-event-day]')];
    let activeCalDay = '20';

    function selectCalDay(day) {
      const info = calEvents[day];
      if (!info) return;
      const changed = day !== activeCalDay;
      activeCalDay = day;
      calTriggers.forEach(btn => {
        const on = btn.dataset.calDay === day;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', String(on));
      });
      eventCards.forEach(card => {
        card.classList.toggle('is-highlighted', card.dataset.eventDay === day);
      });
      if (detailEl && changed && !reduced.matches) {
        detailEl.classList.remove('is-switching');
        void detailEl.offsetWidth;
        detailEl.classList.add('is-switching');
      }
      if (tagEl) tagEl.textContent = info.tag;
      if (headEl) headEl.textContent = info.headline;
      if (datesEl) datesEl.innerHTML = info.dates;
      if (locEl) locEl.textContent = info.loc;
    }

    calTriggers.forEach(btn => {
      btn.addEventListener('click', () => selectCalDay(btn.dataset.calDay));
    });
    eventCards.forEach(card => {
      card.addEventListener('click', () => selectCalDay(card.dataset.eventDay));
    });
  }

  // Dual-tab Wedding Gift QR switcher (Groom VIB / Bride VPBank) + Fullscreen QR lightbox.
  const giftTabs = [...document.querySelectorAll('[data-gift-tab]')];
  const giftPanels = [...document.querySelectorAll('[data-gift-panel]')];
  if (giftTabs.length && giftPanels.length) {
    function activateGiftTab(key, focusTab = false) {
      giftTabs.forEach(tab => {
        const on = tab.dataset.giftTab === key;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', String(on));
        if (on && focusTab) tab.focus();
      });
      giftPanels.forEach(panel => {
        const on = panel.dataset.giftPanel === key;
        panel.hidden = !on;
        panel.classList.toggle('is-active', on);
      });
    }
    giftTabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateGiftTab(tab.dataset.giftTab));
      tab.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const next = giftTabs[(idx + (event.key === 'ArrowRight' ? 1 : -1) + giftTabs.length) % giftTabs.length];
          activateGiftTab(next.dataset.giftTab, true);
        }
      });
    });

    const qrPhotos = [
      {
        src: 'picture/qr/chu-re-vib.webp',
        alt: 'Mã VietQR VIB chú rể Vũ Hải Nam',
        caption: 'Chú rể Vũ Hải Nam · VIB · 0057 0406 0575 779'
      },
      {
        src: 'picture/qr/co-dau-vpbank.webp',
        alt: 'Mã VietQR VPBank cô dâu Lê Phương Thúy',
        caption: 'Cô dâu Lê Phương Thúy · VPBank · 0396 852 393'
      }
    ];
    document.querySelectorAll('[data-qr-index]').forEach(btn => {
      btn.addEventListener('click', () => {
        showPhotoList(qrPhotos, Number(btn.dataset.qrIndex) || 0);
      });
    });
  }

  // Observe individual blocks so long sections animate throughout their length (exclude #xac-nhan form internals so modal reparenting never hides them).
  const motionTargets = [...document.querySelectorAll('.hero__date-top,.hero__title,.hero__portrait,.hero__grid,.hero__when,.hero__where,.count,.hero__scroll,.intro .rule,.intro p,.intro__quote,.intro__seal,.intro__parents,.intro__journey,.sec-head,.wedding-cal,.chapter,.event,.venue > *,.map,.plate,.album__note,.pw-gallery__head,.notes .note,.foot .wrap--narrow > *')];
  motionTargets.forEach((el, index) => {
    const type = el.matches('.map,.hero__portrait,.plate,.rsvp__box') ? 'zoom'
      : el.matches('.chapter,.event,.note') ? (index % 2 ? 'left' : 'right') : 'rise';
    el.dataset.motion = type;
  });
  // Pause decorative loops whenever their section leaves the viewport.
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('section-active', entry.isIntersecting));
    });
    document.querySelectorAll('#main > header,#main > section,#main > footer').forEach(el => sectionObserver.observe(el));
  }
  let motionObserver;
  function configureMotion() {
    if (motionObserver) motionObserver.disconnect();
    motionTargets.forEach(el => el.classList.remove('motion-ready', 'motion-visible'));
    if (reduced.matches || !('IntersectionObserver' in window)) return;
    motionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('motion-visible');
        else if (entry.boundingClientRect.bottom <= 0 || entry.boundingClientRect.top >= innerHeight) entry.target.classList.remove('motion-visible');
      });
    }, {threshold: 0, rootMargin: '0px 0px -32px 0px'});
    motionTargets.forEach((el, index) => {
      el.classList.remove('fade-ready');
      el.style.setProperty('--motion-delay', `${el.matches('.plate,.event,.note') ? index % 3 * 70 : 0}ms`);
      el.classList.add('motion-ready'); motionObserver.observe(el);
    });
  }
  configureMotion(); reduced.addEventListener('change', configureMotion);
})();
