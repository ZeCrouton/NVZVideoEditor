// NVZ Video editor — ergonomie commune téléphone et ordinateur.
// Seules l'icône de l'appli, la vibration et l'effacement au clavier restent réservés au tactile/téléphone.
// Il ne contient aucune logique de montage : il ne fait qu'utiliser les boutons
// et les sections existants (repli des volets, « Nouveau montage », plans...).
(() => {
  'use strict';
  const mq = matchMedia('all'); // même interface sur téléphone et ordinateur
  const phone = matchMedia('(max-width: 640px)'); // icône de l'appli
  const touch = matchMedia('(pointer: coarse)');
  const $ = (s, r = document) => r.querySelector(s);
  const svg = (body, sw = 1.9) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const ICONS = {
    files: svg('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
    style: svg('<path d="M11 3l1.9 4.7L17.5 9.5l-4.6 1.8L11 16l-1.9-4.7L4.5 9.5l4.6-1.8z"/><path d="M18.5 14.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>'),
    options: svg('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'),
    edit: svg('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>'),
    prev: svg('<path d="m15 18-6-6 6-6"/>', 2.2),
    next: svg('<path d="m9 18 6-6-6-6"/>', 2.2),
    list: svg('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', 2.2),
    one: svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 15h18"/>'),
    big: svg('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', 2),
    small: svg('<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>', 2),
  };

  const LOOK_KEY = 'nvz-video-editor.mlook';
  const LOOKS = [['affiche', 'Affiche de voyage (par défaut)'], ['embarquement', 'Carte d’embarquement']];
  const LOOK_COLOR = { affiche: '#8ecae6', embarquement: '#f1f2f4' };
  const isLook = (v) => v === 'affiche' || v === 'embarquement';

  let ready = false;
  function init() {
    if (ready || !$('#app')) return;
    ready = true;
    try { setupNav(); } catch (e) { console.warn('[mobile] nav', e); }
    try { setupPlayer(); } catch (e) { console.warn('[mobile] player', e); }
    try { setupPlans(); } catch (e) { console.warn('[mobile] plans', e); }
    setupTaps();
    setupKeyboard();
    setupThemeColor();
    for (const [n, f] of [['icons', setupIcons], ['summaries', setupSummaries], ['render', setupRender], ['arrive', setupArrive], ['haptics', setupHaptics], ['fxpreview', setupFxPreview]]) {
      try { f(); } catch (e) { console.warn('[mobile] ' + n, e); }
    }
  }

  const inResult = () => !$('#view-result').classList.contains('hidden');
  const retouchCard = () => $('#segments')?.closest('.card');
  const hasMontage = () => ($('#segments')?.children.length || 0) > 0 && !!$('#player')?.getAttribute('src');
  const topOffset = () => ($('.topbar')?.offsetHeight || 56) + 10;
  const visible = (el) => !!el && el.offsetParent !== null;

  function unfold(card) {
    if (!card || !card.classList.contains('folded')) return;
    const b = card.querySelector('.nvz-fold');
    if (visible(b)) b.click();
  }
  function scrollToEl(el, toTop) {
    if (!el) return;
    const top = toTop ? 0 : el.getBoundingClientRect().top + scrollY - topOffset();
    scrollTo({ top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /* ---------------- Navigation du bas : Fichiers, Style, Options, Retouches ---------------- */
  function setupNav() {
    const tabs = [
      { k: 'files', label: 'Fichiers', sel: '.t-files' },
      { k: 'style', label: 'Style', sel: '.t-style' },
      { k: 'options', label: 'Options', sel: '.t-options' },
      { k: 'edit', label: 'Retouches' },
    ];
    const nav = document.createElement('nav');
    nav.className = 'm-nav';
    nav.setAttribute('aria-label', 'Étapes du montage');
    const btns = {};
    for (const t of tabs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.k = t.k;
      b.innerHTML = `<span class="m-ico">${ICONS[t.k]}</span><span>${t.label}</span>`;
      b.addEventListener('click', () => go(t));
      btns[t.k] = b;
      nav.append(b);
    }
    document.body.append(nav);

    let lockUntil = 0;
    let picked = 'files';
    const wide = matchMedia('(min-width: 1100px)');
    function setActive(k) {
      for (const [key, b] of Object.entries(btns)) {
        b.classList.toggle('m-on', key === k);
        if (key === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      }
    }
    let styleTouched = false;
    document.addEventListener('click', (e) => { if (e.target.closest?.('.style-card')) { styleTouched = true; queueMicrotask(refresh); } }, true);
    function refresh() {
      const off = !inResult() && !hasMontage();
      btns.edit.setAttribute('aria-disabled', String(off));
      btns.files.classList.toggle('m-done', !!document.querySelector('#view-new .file.on'));
      btns.style.classList.toggle('m-done', styleTouched && !!$('.style-card.selected'));
      if (Date.now() < lockUntil) return;
      if (inResult()) return setActive('edit');
      if (wide.matches) return setActive(picked); // deux colonnes : le défilement ne dit pas où l'on est
      const line = innerHeight * 0.45;
      let k = 'files';
      for (const t of tabs.slice(0, 3)) {
        const el = $(t.sel);
        if (el && el.getBoundingClientRect().top < line) k = t.k;
      }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = 'options';
      setActive(k);
    }
    function go(t) {
      if (t.k === 'edit') {
        if (!inResult()) {
          if (!hasMontage()) {
            btns.edit.animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 260 });
            return;
          }
          // Retour au montage en cours (l'inverse exact de « Nouveau montage »)
          $('#view-new').classList.add('hidden');
          $('#view-result').classList.remove('hidden');
        }
        const card = retouchCard();
        unfold(card);
        scrollToEl(card);
      } else {
        if (inResult()) {
          $('#btn-new').click(); // bouton existant (demande confirmation si retouches non appliquées)
          if (inResult()) return;
        }
        const card = $(t.sel);
        unfold(card);
        scrollToEl(card, t.k === 'files');
      }
      if (t.k !== 'edit') picked = t.k;
      lockUntil = Date.now() + 800;
      setActive(t.k);
      refresh();
    }

    let raf = 0;
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; refresh(); }); }, { passive: true });
    addEventListener('resize', refresh, { passive: true });
    new MutationObserver(refresh).observe($('#view-result'), { attributes: true, attributeFilter: ['class'] });
    const segs = $('#segments');
    if (segs) new MutationObserver(refresh).observe(segs, { childList: true });
    const filesCard = $('.t-files');
    if (filesCard) new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; refresh(); }); })
      .observe(filesCard, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    refresh();
  }

  /* ---------------- Lecteur : aperçu compact, bouton pour l'agrandir ---------------- */
  function setupPlayer() {
    const v = $('#player');
    if (!v || v.parentElement.classList.contains('m-player')) return;
    const wrap = document.createElement('div');
    wrap.className = 'm-player';
    v.before(wrap);
    wrap.append(v);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'm-expand';
    b.innerHTML = `<span class="m-ico-big">${ICONS.big}</span><span class="m-ico-small">${ICONS.small}</span>`;
    // Plein écran en paysage : le rendu final, comme il sera vu.
    // 1) Plein écran du navigateur + rotation en paysage (Android, Chrome).
    // 2) iPhone : plein écran vidéo natif (il suit la rotation du téléphone).
    // 3) Sinon : la vidéo occupe toute la page, tournée en paysage si le téléphone est tenu droit.
    const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
    const isOpen = () => !!fsEl() || wrap.classList.contains('m-full');
    const label = () => {
      const open = isOpen();
      b.setAttribute('aria-label', open ? 'Quitter le plein écran' : 'Voir en plein écran (paysage)');
      b.setAttribute('aria-pressed', String(open));
      b.title = b.getAttribute('aria-label');
      wrap.classList.toggle('m-open', open);
    };
    const wantLandscape = () => !v.videoWidth || v.videoWidth >= v.videoHeight; // film vertical : on reste en portrait
    const lock = () => screen.orientation?.lock?.(wantLandscape() ? 'landscape' : 'portrait').catch(() => {});
    const unlock = () => { try { screen.orientation?.unlock?.(); } catch {} };
    const closeFallback = () => {
      wrap.classList.remove('m-full', 'm-rot');
      wrap.style.removeProperty('--m-w');
      wrap.style.removeProperty('--m-h');
      document.documentElement.classList.remove('m-noscroll');
      label();
    };
    const fit = () => {
      // Téléphone tenu droit et film horizontal : on tourne l'image pour qu'elle remplisse l'écran
      const vv = window.visualViewport;
      const w = Math.round(vv?.width || innerWidth), h = Math.round(vv?.height || innerHeight);
      wrap.style.setProperty('--m-w', w + 'px');
      wrap.style.setProperty('--m-h', h + 'px');
      wrap.classList.toggle('m-rot', wantLandscape() && h > w);
    };
    const openFallback = () => {
      wrap.classList.add('m-full');
      document.documentElement.classList.add('m-noscroll');
      fit();
      label();
    };
    async function open() {
      const req = v.requestFullscreen || v.webkitRequestFullscreen;
      if (req) {
        // Certains navigateurs intégrés laissent la demande sans réponse : on n'attend pas plus d'une seconde.
        const ok = await Promise.race([
          Promise.resolve(req.call(v, { navigationUI: 'hide' })).then(() => true, () => false),
          new Promise((r) => setTimeout(() => r(false), 1000)),
        ]);
        if (ok || fsEl()) { lock(); return; }
      }
      if (v.webkitEnterFullscreen && v.webkitSupportsFullscreen !== false) {
        try { v.webkitEnterFullscreen(); return; } catch {}
      }
      openFallback();
    }
    function close() {
      if (wrap.classList.contains('m-full')) return closeFallback();
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (fsEl() && exit) exit.call(document).catch?.(() => {});
    }
    b.addEventListener('click', () => (isOpen() ? close() : open()));
    const onFs = () => {
      if (fsEl()) { if (wrap.classList.contains('m-full')) closeFallback(); lock(); } // réponse tardive : vrai plein écran
      else unlock();
      label();
    };
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);
    addEventListener('resize', () => { if (wrap.classList.contains('m-full')) fit(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && wrap.classList.contains('m-full')) closeFallback(); });
    v.addEventListener('loadedmetadata', () => { if (wrap.classList.contains('m-full')) fit(); });
    label();
    wrap.append(b);
  }

  /* ---------------- Retouches : pellicule, plan par plan, Précédent / Suivant ---------------- */
  function setupPlans() {
    const segs = $('#segments');
    const card = segs?.closest('.card');
    if (!segs || !card) return;
    const KEY = 'nvz-video-editor.mobile-plans';
    let mode = 'plan';
    try { mode = localStorage.getItem(KEY) === 'list' ? 'list' : 'plan'; } catch {}
    let cur = 0;
    let pending = null;
    let pendingTimer = 0;
    let wantFx = false;

    const bar = document.createElement('div');
    bar.className = 'm-plan-bar';
    const strip = document.createElement('div');
    strip.className = 'm-strip';
    strip.setAttribute('role', 'listbox');
    strip.setAttribute('aria-label', 'Plans du montage');
    const steps = document.createElement('div');
    steps.className = 'm-steps';
    const mk = (cls, html, aria) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ' + cls;
      b.innerHTML = html;
      if (aria) b.setAttribute('aria-label', aria);
      return b;
    };
    const prev = mk('m-prev', ICONS.prev, 'Plan précédent');
    const next = mk('m-next', ICONS.next, 'Plan suivant');
    const count = document.createElement('div');
    count.className = 'm-count';
    count.setAttribute('aria-live', 'polite');
    const modeBtn = mk('small m-mode', '', '');
    steps.append(prev, count, next, modeBtn);
    bar.append(strip, steps);
    segs.before(bar);

    const items = () => [...segs.children];
    const nameOf = (li) => {
      if (li.querySelector('.thumb.title')) {
        const t = li.querySelector('textarea')?.value.trim().split('\n')[0];
        return 'Titre' + (t ? ' · ' + t : '');
      }
      return li.querySelector('.name')?.textContent.trim() || '';
    };

    function buildStrip(list) {
      const chips = list.map((li, i) => {
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'm-chip';
        c.setAttribute('role', 'option');
        c.setAttribute('aria-label', `Plan ${i + 1} : ${nameOf(li)}`);
        c.setAttribute('aria-selected', String(i === cur));
        const img = li.querySelector('img.thumb');
        if (img && img.getAttribute('src')) {
          const im = document.createElement('img');
          im.src = img.src;
          im.alt = '';
          im.loading = 'lazy';
          c.append(im);
        } else {
          c.classList.add('m-title');
          c.append('Titre');
        }
        const n = document.createElement('span');
        n.className = 'm-n';
        n.textContent = String(i + 1);
        c.append(n);
        if (i === cur) c.classList.add('m-on');
        if (li.classList.contains('fx-open')) c.classList.add('m-fx');
        c.addEventListener('click', () => select(i));
        return c;
      });
      const left = strip.scrollLeft;
      strip.replaceChildren(...chips);
      strip.scrollLeft = left;
    }
    function centerChip(smooth) {
      const c = strip.children[cur];
      if (!c) return;
      const left = c.offsetLeft - (strip.clientWidth - c.offsetWidth) / 2;
      strip.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
    }

    let lastCur = -1;
    function apply() {
      const list = items();
      const n = list.length;
      if (wantFx) {
        const i = list.findIndex((li) => li.classList.contains('fx-open'));
        if (i >= 0) cur = i;
        wantFx = false;
      } else if (pending !== null) {
        cur = pending;
        pending = null;
      }
      cur = Math.max(0, Math.min(cur, n - 1));
      list.forEach((li, i) => li.classList.toggle('m-cur', i === cur));
      card.classList.toggle('m-planmode', mode === 'plan' && n > 0);
      bar.classList.toggle('m-list', mode !== 'plan');
      bar.hidden = n === 0;
      buildStrip(list);
      prev.disabled = cur <= 0;
      next.disabled = cur >= n - 1;
      count.innerHTML = '';
      const strong = document.createElement('span');
      strong.textContent = n ? `Plan ${cur + 1} / ${n}` : '';
      const small = document.createElement('small');
      small.textContent = n ? nameOf(list[cur]) : '';
      count.append(strong, small);
      modeBtn.innerHTML = mode === 'plan' ? `${ICONS.list}<span>Liste</span>` : `${ICONS.one}<span>Un par un</span>`;
      modeBtn.setAttribute('aria-label', mode === 'plan' ? 'Afficher tous les plans en liste' : 'Afficher un plan à la fois');
      if (cur !== lastCur) requestAnimationFrame(() => centerChip(lastCur >= 0));
      lastCur = cur;
    }

    let dirTimer = 0;
    function select(i) {
      if (mode === 'plan' && i !== cur && i >= 0 && i < items().length) {
        card.dataset.mdir = i > cur ? 'next' : 'prev';
        clearTimeout(dirTimer);
        dirTimer = setTimeout(() => { delete card.dataset.mdir; }, 320);
      }
      cur = i;
      apply();
      const li = items()[cur];
      if (mode === 'list') {
        li?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } else if (bar.getBoundingClientRect().top < topOffset() - 4) {
        scrollToEl(bar);
      }
    }
    prev.addEventListener('click', () => select(cur - 1));
    next.addEventListener('click', () => select(cur + 1));
    modeBtn.addEventListener('click', () => {
      mode = mode === 'plan' ? 'list' : 'plan';
      try { localStorage.setItem(KEY, mode); } catch {}
      apply();
      if (mode === 'list') items()[cur]?.scrollIntoView({ block: 'center' });
    });

    // Suivre le plan choisi quand l'appli redessine la liste (déplacer, supprimer, ajouter un titre...).
    // Écoute en phase de capture : passe avant le bouton, sans rien empêcher.
    segs.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      const li = e.target.closest('#segments > li');
      if (!li) return;
      const i = items().indexOf(li);
      if (!b) { if (mode === 'list') { cur = i; apply(); } return; }
      let p = i;
      if (b.title === 'Monter') p = i - 1;
      else if (b.title === 'Descendre') p = i + 1;
      else if (b.title === 'Supprimer') p = i < cur ? cur - 1 : i === cur ? i : cur;
      else if (b.classList.contains('nvz-add')) p = /après/i.test(b.textContent) ? i + 1 : i;
      pending = p;
      clearTimeout(pendingTimer);
      pendingTimer = setTimeout(() => { pending = null; }, 1500);
    }, true);
    document.addEventListener('click', (e) => { if (e.target.closest?.('#fx-banner-go')) wantFx = true; }, true);

    // Glisser l'image du plan vers la gauche / la droite : plan suivant / précédent
    let sx = 0, sy = 0, st = 0, swiped = 0;
    segs.addEventListener('touchstart', (e) => {
      if (mode !== 'plan' || !e.target.closest('.seg.m-cur > .thumb')) { st = 0; return; }
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
    }, { passive: true });
    segs.addEventListener('touchend', (e) => {
      if (!st) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      st = 0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        swiped = Date.now();
        select(cur + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
    segs.addEventListener('click', (e) => {
      if (Date.now() - swiped < 450 && e.target.closest('.thumb')) { e.stopPropagation(); e.preventDefault(); }
    }, true);

    // Nouveau film (création, changement de style) : on repart du premier plan
    const player = $('#player');
    // (après « Appliquer les retouches », même nombre de plans : on reste sur le plan en cours)
    let lastCount = segs.children.length;
    if (player) new MutationObserver(() => {
      if (segs.children.length !== lastCount) { cur = 0; lastCur = -1; }
      lastCount = segs.children.length;
      apply();
    }).observe(player, { attributes: true, attributeFilter: ['src'] });

    let queued = false;
    const schedule = () => { if (!queued) { queued = true; queueMicrotask(() => { queued = false; apply(); }); } };
    new MutationObserver(schedule).observe(segs, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    apply();
  }

  /* ---------------- Touchers : en-têtes repliables, texte d'aide des retouches ---------------- */
  function setupTaps() {
    document.addEventListener('click', (e) => {
      if (!mq.matches) return;
      const t = e.target;
      const head = t.closest?.('.fold-head');
      if (head && !t.closest('button, a, input, select, textarea, label, summary')) {
        const b = head.querySelector('.nvz-fold');
        if (visible(b)) b.click();
        return;
      }
      const hint = t.closest?.('#view-result > .card > p.hint');
      if (hint && hint.parentElement.querySelector('#segments')) hint.classList.toggle('m-open');
      const fHint = t.closest?.('.t-files > p.hint');
      if (fHint && !t.closest('a, button')) fHint.classList.toggle('m-open');
    });
  }

  /* ---------------- Clavier virtuel : la barre du bas s'efface ---------------- */
  function setupKeyboard() {
    const typing = (el) => el?.matches?.('textarea, input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=button]):not([type=submit]):not([type=file])');
    document.addEventListener('focusin', (e) => { if (touch.matches && typing(e.target)) document.body.classList.add('m-kb'); });
    document.addEventListener('focusout', () => {
      setTimeout(() => { if (!typing(document.activeElement)) document.body.classList.remove('m-kb'); }, 60);
    });
  }

  /* ---------------- Couleur de la barre système (thème Bento) ---------------- */
  function setupThemeColor() {
    const meta = $('meta[name="theme-color"]');
    if (!meta) return;
    const set = () => {
      if (document.body.dataset.theme === 'clap') return;
      meta.setAttribute('content', mq.matches ? (LOOK_COLOR[document.body.dataset.mlook] || '#121216') : '#0a0a0a');
    };
    new MutationObserver(set).observe(document.body, { attributes: true, attributeFilter: ['data-theme', 'data-mlook'] });
    mq.addEventListener('change', set);
    set();
  }

  /* ---------------- Icônes au trait à la place des émojis ----------------
     L'émoji reste dans la page (même texte pour l'appli), il est juste dessiné autrement. */
  const EMO = { '✨': 'sparkle', '🎨': 'palette', '➕': 'plus', '📁': 'folder', '▶': 'play', '■': 'stop', '🎲': 'dice', '✏': 'pencil',
    '🏷': 'tag', '🔍': 'search', '▲': 'chevup', '▼': 'chevdown', '↺': 'reset', '🔊': 'vol', '🔇': 'volx' };
  const EMO_RE = /(✨|🎨|➕|📁|▶|■|🎲|✏|🏷|🔍|▲|▼|↺|🔊|🔇)\uFE0F?/u;
  const SKIP = 'script, style, textarea, select, option, svg, canvas, .m-emo, .m-nav, .m-plan-bar, input, video';
  function setupIcons() {
    const wrapText = (t) => {
      const txt = t.nodeValue;
      if (!txt || !EMO_RE.test(txt)) return;
      const p = t.parentElement;
      if (!p || p.closest(SKIP)) return;
      if (txt.trim().replace(EMO_RE, '').trim() === '' && p.childNodes.length === 1) return; // bouton fait d'un seul émoji : géré en CSS
      const frag = document.createDocumentFragment();
      let rest = txt, m;
      while ((m = EMO_RE.exec(rest))) {
        if (m.index) frag.append(rest.slice(0, m.index));
        const sp = document.createElement('span');
        sp.className = 'm-emo';
        sp.dataset.i = EMO[m[1]];
        sp.setAttribute('aria-hidden', 'true');
        sp.textContent = m[0];
        frag.append(sp);
        rest = rest.slice(m.index + m[0].length);
      }
      if (rest) frag.append(rest);
      t.replaceWith(frag);
    };
    const walk = (root) => {
      if (root.nodeType === 3) return wrapText(root);
      if (root.nodeType !== 1 || root.closest?.(SKIP)) return;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const list = [];
      while (w.nextNode()) list.push(w.currentNode);
      list.forEach(wrapText);
    };
    walk(document.body);
    new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'characterData') wrapText(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ---------------- Volets repliés : leur contenu en une ligne ---------------- */
  function setupSummaries() {
    const val = (sel) => $(sel)?.textContent.trim() || '';
    const parts = {
      '.t-files': () => {
        const all = document.querySelectorAll('#view-new .file').length;
        const on = document.querySelectorAll('#view-new .file.on').length;
        return all ? `${on} fichier${on > 1 ? 's' : ''} sur ${all}` : '';
      },
      '.t-style': () => val('.style-card.selected .nm'),
      '.t-options': () => {
        const m = val('#music-label');
        const d = $('#duration');
        return [/^aucune/i.test(m) ? 'Son des vidéos' : m.replace(/\.(mp3|m4a|wav|ogg|aac|flac)$/i, ''), d ? d.options[d.selectedIndex]?.text.replace(/\s*\(.*\)$/, '') : '']
          .filter(Boolean).join(' · ');
      },
    };
    const spans = {};
    const update = () => {
      for (const [sel, f] of Object.entries(parts)) {
        const head = $(sel + ' .fold-head') || $(sel + ' > h2');
        if (!head) continue;
        let sp = spans[sel];
        if (!sp || !sp.isConnected) {
          sp = spans[sel] = document.createElement('span');
          sp.className = 'm-sum';
          const fold = head.querySelector('.nvz-fold');
          fold ? fold.before(sp) : head.append(sp);
        }
        const t = f();
        if (sp.textContent !== t) sp.textContent = t;
      }
    };
    let q = 0;
    const later = () => { if (!q) q = requestAnimationFrame(() => { q = 0; update(); }); };
    const view = $('#view-new');
    if (view) new MutationObserver((muts) => { if (muts.some((m) => !m.target.closest?.('.m-sum'))) later(); })
      .observe(view, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('change', later);
    update();
  }

  /* ---------------- Rendu : la pellicule du film se remplit ---------------- */
  function setupRender() {
    const ov = $('#progress');
    const card = ov?.querySelector('.progress-card');
    const pct = $('#progress-pct');
    if (!ov || !card || !pct) return;
    const reel = document.createElement('div');
    reel.className = 'm-reel';
    reel.setAttribute('aria-hidden', 'true');
    card.prepend(reel);
    const fill = () => {
      const files = [...document.querySelectorAll('#view-new .file.on')];
      // En retouches, la liste des fichiers est cachée et ses vignettes pas forcément chargées : on prend celles des plans.
      const res = $('#view-result');
      const from = res && !res.classList.contains('hidden') ? '#segments img.thumb' : '#view-new .file.on .pic img';
      const srcs = [...document.querySelectorAll(from)].map((i) => i.getAttribute('src')).filter(Boolean);
      const total = srcs.length || files.length;
      const n = Math.min(10, total || 8);
      const step = total / n;
      const frames = [];
      for (let i = 0; i < n; i++) {
        const k = Math.floor(i * step);
        const d = document.createElement('div');
        d.className = 'm-frame';
        if (srcs.length) {
          const im = document.createElement('img');
          im.src = srcs[k];
          im.alt = '';
          d.append(im);
        } else d.classList.add(files[k]?.querySelector('.snd') ? 'm-vid' : 'm-ph');
        frames.push(d);
      }
      reel.replaceChildren(...frames);
    };
    const show = () => {
      const p = parseInt(pct.textContent, 10) || 0;
      const frames = reel.children;
      const k = Math.round((p / 100) * frames.length);
      [...frames].forEach((f, i) => f.classList.toggle('m-shown', i < k));
    };
    let wasOpen = false;
    new MutationObserver(() => {
      const open = !ov.classList.contains('hidden');
      if (open && !wasOpen) { fill(); show(); }
      wasOpen = open;
    }).observe(ov, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(show).observe(pct, { childList: true, characterData: true, subtree: true });
  }

  /* ---------------- Arrivée du film : fondu, puis « C'est dans la boîte » ---------------- */
  function setupArrive() {
    const v = $('#player');
    const wrap = v?.closest('.m-player');
    if (!v || !wrap) return;
    const badge = document.createElement('div');
    badge.className = 'm-badge';
    badge.setAttribute('role', 'status');
    badge.textContent = 'Coupez ! C’est dans la boîte.';
    wrap.append(badge);
    let timer = 0, last = v.getAttribute('src') || '';
    new MutationObserver(() => {
      const src = v.getAttribute('src') || '';
      if (!src || src === last) return;
      last = src;
      wrap.classList.remove('m-arrive');
      void wrap.offsetWidth;
      wrap.classList.add('m-arrive');
      badge.classList.add('m-show');
      clearTimeout(timer);
      timer = setTimeout(() => { badge.classList.remove('m-show'); wrap.classList.remove('m-arrive'); }, 2600);
    }).observe(v, { attributes: true, attributeFilter: ['src'] });
  }

  /* ---------------- Toucher : petite vibration quand on choisit (Android) ---------------- */
  function setupHaptics() {
    if (!navigator.vibrate || !touch.matches) return;
    document.addEventListener('click', (e) => {
      if (!mq.matches) return;
      if (e.target.closest?.('.style-card, #view-new .file, .m-chip, .m-nav button')) { try { navigator.vibrate(8); } catch {} }
    }, true);
  }

  /* ---------------- Looks du téléphone : Affiche de voyage (par défaut) et Carte d'embarquement ----------------
     Ce sont des habillages posés sur la mise en page Bento (attribut data-mlook, lu par mobile.css).
     Le réglage de l'appli reste « bento » ou « clap » comme avant : le look choisi est gardé à part,
     sur cet appareil. Sur PC et tablette, rien ne change (options retirées, attribut enlevé). */
  function setupLook() {
    const body = document.body, sel = $('#set-theme'), box = $('#settings');
    if (!sel || !box) return;
    const bentoOpt = sel.querySelector('option[value="bento"]');
    const bentoTxt = bentoOpt ? bentoOpt.textContent : '';
    const stored = () => {
      let v = null;
      try { v = localStorage.getItem(LOOK_KEY); } catch {}
      return isLook(v) || v === 'bento' ? v : 'affiche';
    };
    const isOpen = () => !box.classList.contains('hidden');
    let preview = null; // look essayé pendant que les réglages sont ouverts
    let pending = null; // look à garder si l'enregistrement réussit

    const apply = () => {
      const want = mq.matches && body.dataset.theme === 'bento' ? (preview || stored()) : null;
      const next = isLook(want) ? want : null;
      if ((body.dataset.mlook || null) === next) return;
      if (next) body.dataset.mlook = next; else delete body.dataset.mlook;
    };
    const syncOptions = () => {
      const on = mq.matches;
      for (const [v, t] of LOOKS) {
        let o = sel.querySelector(`option[value="${v}"]`);
        if (on && !o) sel.insertBefore(new Option(t, v), bentoOpt || null);
        if (!on && o) { if (sel.value === v) sel.value = 'bento'; o.remove(); }
      }
      if (bentoOpt) bentoOpt.textContent = on ? 'Bento' : bentoTxt;
    };

    // Réglages ouverts : montrer le look de ce téléphone. Fermés : garder ou annuler l'essai.
    new MutationObserver(() => {
      if (isOpen()) {
        pending = null; preview = null;
        if (mq.matches && sel.value === 'bento') sel.value = stored();
      } else {
        if (pending && pending !== 'clap') { try { localStorage.setItem(LOOK_KEY, pending); } catch {} }
        pending = null; preview = null;
        apply();
      }
    }).observe(box, { attributes: true, attributeFilter: ['class'] });

    // Essai en direct quand on change d'apparence (l'appli, elle, passe en « bento » ou « clap »)
    sel.addEventListener('change', () => {
      if (!mq.matches) return;
      preview = sel.value === 'clap' ? null : sel.value;
      apply();
      setTimeout(apply, 0); // après le changement de thème fait par l'appli
    });

    // Enregistrer : l'appli lit « bento » pour les deux looks, le look part dans sa propre clé
    document.addEventListener('click', (e) => {
      if (!mq.matches || !e.target.closest) return;
      if (e.target.closest('#btn-settings-save')) {
        const v = sel.value;
        pending = v;
        if (isLook(v)) {
          sel.value = 'bento';
          setTimeout(() => { if (isOpen() && sel.value === 'bento') sel.value = v; }, 0);
        }
      } else if (e.target.closest('#btn-settings-cancel')) pending = null;
    }, true);

    new MutationObserver(apply).observe(body, { attributes: true, attributeFilter: ['data-theme'] });
    mq.addEventListener('change', () => { syncOptions(); apply(); });
    syncOptions();
    apply();
  }

  /* ---------------- Retouches : aperçu en direct d'un plan modifié ----------------
     Dès qu'un plan est changé (effet, filigrane, lumière, entrée, transition…), l'appli rend
     ce plan seul, en petit et sans son, avec son propre moteur (window.nvz.rerender) dans un
     fichier à part : le film n'est pas touché tant qu'on n'appuie pas sur « Appliquer ».
     Même chose pour l'habillage (filtre, signature, générique) : aperçu de la fin du film. */
  function setupFxPreview() {
    const api = window.nvz, eng = window.nvzEngine;
    const view = $('#view-result'), list = $('#segments');
    if (!api || typeof api.rerender !== 'function' || !eng || !view || !list) return;
    const OUT = { seg: 'nvz-out:/nvz-apercu-plan.mp4', hab: 'nvz-out:/nvz-apercu-fin.mp4' };
    const keyOf = (o) => { try { return JSON.stringify(o, (k, v) => (k === 'thumbnail' ? undefined : v)); } catch { return ''; } };
    const plan = () => eng.plan;
    const HAB = (p) => keyOf([p.fx, p.look, p.effects, p.signature, p.segments.filter((x) => x.kind === 'title').slice(-1)]);

    // État de référence : le film tel qu'il a été rendu la dernière fois
    let base = new WeakMap(), baseHab = '';
    const snapshot = () => {
      const p = plan(); base = new WeakMap(); baseHab = '';
      if (!p) return;
      for (const s of p.segments) base.set(s, keyOf(s));
      baseHab = HAB(p);
    };

    // Lecteur d'aperçu (un seul, déplacé là où il faut)
    const mk = (cls) => {
      const box = document.createElement('div');
      box.className = 'm-fxpv ' + cls;
      box.innerHTML = '<video muted loop playsinline autoplay></video><span class="m-fxpv-tag">Aperçu</span>';
      const v = box.querySelector('video');
      v.muted = true;
      return box;
    };
    const segBox = mk('m-fxpv-seg'), habBox = mk('m-fxpv-hab');
    const show = (box, host, before) => {
      if (box.parentNode !== host || (before && box.nextSibling !== before)) host.insertBefore(box, before || null);
      const v = box.querySelector('video');
      if (v.getAttribute('src') && v.paused) v.play().catch(() => {});
    };
    const hide = (box) => { box.parentNode?.classList?.remove('m-has-pv'); box.remove(); };

    // File d'attente : un rendu à la fois, le dernier demandé gagne
    let busy = false, want = null, held = [];
    const shown = { seg: '', hab: '' };
    const release = () => { const h = held; held = []; for (const f of h) f(); };
    async function run() {
      if (busy || !want) return;
      const job = want; want = null; busy = true;
      job.box.classList.add('m-busy'); job.box.querySelector('.m-fxpv-tag').textContent = 'Calcul de l’aperçu…';
      try {
        await api.rerender(job.plan, OUT[job.kind]);
        const v = job.box.querySelector('video');
        v.src = api.mediaUrl(OUT[job.kind]);
        v.play().catch(() => {});
        shown[job.kind] = job.key;
      } catch (e) {
        shown[job.kind] = job.key; // pas de nouvel essai en boucle : le prochain changement relancera
        if (!/déjà en cours/.test(String(e?.message || e))) console.warn('[mobile] aperçu', e);
      } finally {
        job.box.classList.remove('m-busy'); job.box.querySelector('.m-fxpv-tag').textContent = job.kind === 'hab' ? 'Aperçu de la fin' : 'Aperçu';
        busy = false;
        if (held.length) { want = null; release(); } else if (want) run(); else schedule();
      }
    }

    const outSize = (o) => {
      const w = o?.width || 1920, h = o?.height || 1080, k = 360 / Math.min(w, h);
      return { ...o, width: Math.round((w * k) / 2) * 2, height: Math.round((h * k) / 2) * 2 };
    };
    const clone = (x) => { const c = JSON.parse(JSON.stringify(x, (k, v) => (k === 'thumbnail' ? undefined : v))); return c; };
    const segPlan = (p, i) => {
      const s = clone(p.segments[i]), nx = p.segments[i + 1];
      const segs = [s];
      if (s.next && s.next.type && s.next.type !== 'cut' && nx) { // montrer aussi la transition
        const n = clone(nx); n.duration = Math.min(n.duration, 1.2); n.out = (n.in ?? 0) + n.duration; delete n.next; segs.push(n);
      } else delete s.next;
      return { ...clone({ ...p, segments: [] }), segments: segs, output: outSize(p.output), music: undefined, signature: undefined, totalDuration: segs.reduce((a, x) => a + x.duration, 0) };
    };
    const endPlan = (p) => {
      const all = p.segments, segs = [];
      let k = all.length - 1;
      while (k >= 0 && all[k].kind === 'title') k--;
      if (k >= 0) { const c = clone(all[k]); c.duration = Math.min(c.duration, 2); c.out = (c.in ?? 0) + c.duration; segs.push(c); }
      for (let j = k + 1; j < all.length; j++) segs.push(clone(all[j]));
      if (!segs.length) return null;
      return { ...clone({ ...p, segments: [] }), segments: segs, output: outSize(p.output), music: undefined, totalDuration: segs.reduce((a, x) => a + x.duration, 0) };
    };

    // Le plan en cours : celui affiché en « plan par plan », sinon celui dont les effets sont ouverts
    const current = () => {
      const lis = [...list.children];
      let li = lis.find((x) => x.classList.contains('m-cur') && list.closest('.m-planmode'));
      if (!li) li = lis.find((x) => x.classList.contains('fx-open'));
      return li ? { li, i: lis.indexOf(li) } : null;
    };

    function check() {
      const p = plan();
      if (held.length || !$('#progress')?.classList.contains('hidden')) return; // le film va être (ou est) rendu : on attend
      if (!mq.matches || view.classList.contains('hidden') || !p || list.closest('.card')?.classList.contains('folded')) { hide(segBox); hide(habBox); return; }
      // Plan
      const cur = current(), s = cur && p.segments[cur.i];
      if (s && s.kind !== 'title' && base.has(s) && base.get(s) !== keyOf(s)) {
        const key = keyOf([s, s.next && p.segments[cur.i + 1], p.fx, p.look, p.effects]);
        const th = cur.li.querySelector(':scope > .thumb');
        cur.li.classList.add('m-has-pv');
        show(segBox, cur.li, th || cur.li.firstChild);
        if (shown.seg !== key && !(want && want.key === key)) { want = { kind: 'seg', key, box: segBox, plan: segPlan(p, cur.i) }; run(); }
      } else hide(segBox);
      // Habillage
      const hab = $('#nvz-habillage');
      if (hab && hab.open && baseHab && HAB(p) !== baseHab) {
        const key = 'hab' + HAB(p), sum = hab.querySelector(':scope > summary');
        show(habBox, hab, sum ? sum.nextSibling : hab.firstChild);
        const ep = shown.hab !== key && !(want && want.key === key) && endPlan(p);
        if (ep) { want = want && want.kind === 'seg' ? want : { kind: 'hab', key, box: habBox, plan: ep }; run(); }
      } else hide(habBox);
    }
    let t = 0;
    const schedule = () => { clearTimeout(t); t = setTimeout(check, 650); };

    // Ce qui peut changer un plan ou l'habillage
    view.addEventListener('input', schedule, true);
    view.addEventListener('change', schedule, true);
    view.addEventListener('click', schedule, true);
    new MutationObserver((ms) => {
      if (ms.every((m) => [...m.addedNodes, ...m.removedNodes].every((n) => n === segBox || n === habBox) && m.type === 'childList')) return;
      schedule();
    }).observe(view, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open'] });

    // Nouveau film rendu (création ou « Appliquer ») : nouvelle référence, aperçus effacés
    const player = $('#player');
    const reset = () => { snapshot(); shown.seg = shown.hab = ''; hide(segBox); hide(habBox); };
    if (player) new MutationObserver(reset).observe(player, { attributes: true, attributeFilter: ['src'] });
    const apply = $('#btn-apply');
    if (apply) new MutationObserver(() => { if (apply.disabled) reset(); }).observe(apply, { attributes: true, attributeFilter: ['disabled'] });
    snapshot();

    // Pendant un aperçu, « Appliquer » et « Créer » attendent la fin (sinon l'appli refuserait)
    document.addEventListener('click', (e) => {
      if (!busy) return;
      const b = e.target.closest?.('#btn-apply, #btn-create');
      if (!b) return;
      e.preventDefault(); e.stopImmediatePropagation();
      want = null;
      held.push(() => b.click());
    }, true);
  }

  /* ---------------- Icône de l'appli : la nouvelle, sur téléphone seulement ----------------
     Sur PC, les liens d'origine (icône verte, manifeste d'origine) sont remis tels quels. */
  function setupAppIcon() {
    const links = [
      ['link[rel="manifest"]', 'manifest-mobile.webmanifest'],
      ['link[rel="apple-touch-icon"]', 'icons/m-apple-touch-icon.png'],
      ['link[rel="icon"]', 'icons/m-icon-192.png'],
    ].map(([sel, mob]) => { const el = $(sel); return el && [el, el.getAttribute('href'), mob]; }).filter(Boolean);
    const set = () => { for (const [el, pc, mob] of links) { const want = phone.matches ? mob : pc; if (el.getAttribute('href') !== want) el.setAttribute('href', want); } };
    phone.addEventListener('change', set);
    set();
  }

  // Démarrage (en dernier : toutes les fonctions ci-dessus sont prêtes)
  try { setupAppIcon(); } catch (e) { console.warn('[mobile] icône', e); }
  try { setupLook(); } catch (e) { console.warn('[mobile] look', e); }
  if (mq.matches) init();
  mq.addEventListener('change', (e) => { if (e.matches) init(); });
})();
