/* ==========================================================================
   Comportamiento base (sin dependencias obligatorias):
   - Tema oscuro (#08090c) / claro papel (#f8f7f5) 100 % nativos en cabecera
   - Barra de progreso de lectura (1.5 px)
   - Escaparate interactivo de 3 proyectos en el héroe
   - Filtros rápidos de casos + switch de foco en tarifas (Marketing vs Empresas)
   - Acordeón FAQ (1 pregunta abierta a la vez)
   - Modal <dialog> nativo con cotizador progresivo de 4 pasos + preselección
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;

  function initTheme() {
    const btn = document.querySelector('[data-tema]');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (!btn) return;

    function apply(isLight, save) {
      if (isLight) root.setAttribute('data-theme', 'light');
      else root.removeAttribute('data-theme');
      btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      if (metaTheme) metaTheme.setAttribute('content', isLight ? '#f8f7f5' : '#08090c');
      if (save) {
        try { window.localStorage.setItem('am_theme', isLight ? 'light' : 'dark'); } catch (e) {}
      }
    }

    apply(root.getAttribute('data-theme') === 'light', false);
    btn.addEventListener('click', () => apply(root.getAttribute('data-theme') !== 'light', true));
  }

  function initHeader() {
    const bar = document.querySelector('[data-progreso]');
    if (!bar) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.style.setProperty('--lectura', Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4));
    };
    update();
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  }

  function initPauses() {
    const zones = [...document.querySelectorAll('[data-vida]')];
    if (!zones.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      e.target.classList.toggle('is-paused', !e.isIntersecting);
    }), { rootMargin: '12% 0px' });
    zones.forEach(z => io.observe(z));
  }

  function initHeroMechanism() {
    const box = document.querySelector('[data-mech]');
    if (!box) return;
    const tabs = [...box.querySelectorAll('[data-mech-tab]')];
    const panels = [...box.querySelectorAll('[data-mech-panel]')];

    function select(key) {
      tabs.forEach(t => {
        const on = t.dataset.mechTab === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(p => {
        const on = p.dataset.mechPanel === key;
        p.hidden = !on;
        p.classList.toggle('is-active', on);
      });
    }

    tabs.forEach(tab => tab.addEventListener('click', () => select(tab.dataset.mechTab)));
  }

  function initCases() {
    const grid = document.querySelector('[data-casos]');
    if (!grid) return;
    const cards = [...grid.querySelectorAll('.case')];
    const buttons = [...document.querySelectorAll('[data-filtro]')];
    const dotsWrap = document.querySelector('[data-casos-puntos]');
    let dotsIO = null;

    function rebuildDots() {
      if (!dotsWrap) return;
      if (dotsIO) { dotsIO.disconnect(); dotsIO = null; }
      const vis = cards.filter(c => !c.classList.contains('is-hidden'));
      dotsWrap.innerHTML = vis.map((_, i) => `<i${i === 0 ? ' class="is-on"' : ''}></i>`).join('');
      const dots = [...dotsWrap.querySelectorAll('i')];
      if (!('IntersectionObserver' in window) || !dots.length) return;
      dotsIO = new IntersectionObserver(entries => entries.forEach(e => {
        if (!e.isIntersecting) return;
        const idx = vis.indexOf(e.target);
        if (idx >= 0) dots.forEach((d, j) => d.classList.toggle('is-on', j === idx));
      }), { root: grid, threshold: .55 });
      vis.forEach(c => dotsIO.observe(c));
    }

    function applyFilter(cat) {
      buttons.forEach(b => {
        const on = b.dataset.filtro === cat;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      let visible = 0;
      cards.forEach(c => {
        const show = cat === 'todos' || c.dataset.cat === cat;
        c.classList.toggle('is-hidden', !show);
        if (show) visible++;
      });
      grid.dataset.count = String(visible);
      grid.scrollLeft = 0;
      rebuildDots();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }

    buttons.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filtro || 'todos')));
    rebuildDots();
  }

  function initProfileSwitch() {
    const wrap = document.querySelector('[data-perfil-switch]');
    const grid = document.querySelector('[data-plans]');
    if (!wrap || !grid) return;
    const buttons = [...wrap.querySelectorAll('[data-focus]')];
    const plans = [...grid.querySelectorAll('[data-plan]')];

    function setFocus(mode) {
      buttons.forEach(b => {
        const on = b.dataset.focus === mode;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      plans.forEach(p => {
        const match = p.dataset.plan === mode;
        p.classList.toggle('is-hl', match && (mode === 'empresa' || p.classList.contains('plan--featured')));
        p.classList.toggle('is-dim', !match);
        const btn = p.querySelector('[data-abrir-cotizar]');
        if (btn) {
          const primary = (mode === 'marketing' && p.classList.contains('plan--featured')) || (mode === 'empresa' && match);
          btn.classList.toggle('btn--primary', primary);
          btn.classList.toggle('btn--secondary', !primary);
        }
      });
    }

    buttons.forEach(b => b.addEventListener('click', () => setFocus(b.dataset.focus || 'marketing')));
    setFocus('marketing');
  }

  function initFaq() {
    const box = document.querySelector('[data-faq]');
    if (!box) return;
    const items = [...box.querySelectorAll('details')];
    items.forEach(det => {
      det.addEventListener('toggle', () => {
        if (!det.open) return;
        items.forEach(other => { if (other !== det && other.open) other.open = false; });
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      });
    });
  }

  function initQuoteModal() {
    const dialog = document.querySelector('[data-modal]');
    const form = document.querySelector('[data-wiz]');
    if (!dialog || !form) return;

    const closeBtn = dialog.querySelector('[data-cerrar-modal]');
    const panes = [...form.querySelectorAll('[data-paso]')];
    const backBtn = form.querySelector('[data-wiz-back]');
    const fill = form.querySelector('[data-wiz-fill]');
    const label = form.querySelector('[data-wiz-label]');
    const nameInput = form.querySelector('#wiz-nombre');
    const errEl = form.querySelector('[data-wiz-err]');
    const total = panes.length;
    let step = 1;
    let advanceTimer = 0;

    function show(n) {
      step = Math.min(total, Math.max(1, n));
      panes.forEach((p, idx) => {
        const on = idx + 1 === step;
        p.hidden = !on;
        p.classList.toggle('is-paso', on);
      });
      if (backBtn) backBtn.hidden = step === 1;
      if (fill) fill.style.transform = `scaleX(${(step / total).toFixed(4)})`;
      if (label) label.textContent = `Paso ${step} de ${total}`;
      if (step === total && nameInput) setTimeout(() => nameInput.focus({ preventScroll: true }), 60);
    }

    function openModal(preset) {
      clearTimeout(advanceTimer);
      if (errEl) errEl.hidden = true;
      if (preset) {
        const match = [...form.querySelectorAll('input[name="servicio"]')].find(r => r.value === preset);
        if (match) {
          match.checked = true;
          const pane = match.closest('[data-paso]');
          pane.querySelectorAll('.wiz__opt').forEach(opt => opt.classList.toggle('is-checked', opt.contains(match)));
          show(2);
        } else {
          show(1);
        }
      } else {
        show(1);
      }
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }

    function closeModal() {
      clearTimeout(advanceTimer);
      if (dialog.open) dialog.close();
    }

    document.querySelectorAll('[data-abrir-cotizar]').forEach(trigger => {
      trigger.addEventListener('click', () => openModal(trigger.getAttribute('data-abrir-cotizar') || ''));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    dialog.addEventListener('click', e => { if (e.target === dialog) closeModal(); });

    form.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.addEventListener('change', () => {
        const pane = radio.closest('[data-paso]');
        pane.querySelectorAll('.wiz__opt').forEach(opt => opt.classList.toggle('is-checked', opt.contains(radio)));
        clearTimeout(advanceTimer);
        advanceTimer = setTimeout(() => { if (step < total) show(step + 1); }, 150);
      });
    });

    if (backBtn) backBtn.addEventListener('click', () => { clearTimeout(advanceTimer); show(step - 1); });
    if (nameInput) nameInput.addEventListener('input', () => { if (errEl) errEl.hidden = true; });

    form.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      if (step < total) {
        const curPane = panes[step - 1];
        if (curPane && curPane.querySelector('input[type="radio"]:checked')) {
          e.preventDefault();
          show(step + 1);
        }
      }
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const hp = form.querySelector('input[name="website"]');
      if (hp && hp.value.trim()) return;
      const nombre = (nameInput ? nameInput.value : '').trim();
      if (!nombre) {
        if (errEl) errEl.hidden = false;
        if (nameInput) nameInput.focus();
        return;
      }
      const servicio = (form.querySelector('input[name="servicio"]:checked') || {}).value || 'Proyecto web / embudo';
      const plazo = (form.querySelector('input[name="plazo"]:checked') || {}).value || 'Por definir';
      const mercado = (form.querySelector('input[name="mercado"]:checked') || {}).value || 'España / LATAM';
      const msg = `Hola Abraham, soy ${nombre}. Vengo de tu portafolio.\n• Necesito: ${servicio}\n• Plazo: ${plazo}\n• Mercado: ${mercado}`;
      const waUrl = `https://wa.me/34643389239?text=${encodeURIComponent(msg)}`;
      form.dataset.lastWaUrl = waUrl;
      window.open(waUrl, '_blank', 'noopener');
    });

    show(1);
  }

  function initYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll('[data-anio]').forEach(el => { el.textContent = year; });
  }

  function init() {
    initTheme();
    initHeader();
    initPauses();
    initHeroMechanism();
    initCases();
    initProfileSwitch();
    initFaq();
    initQuoteModal();
    initYear();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
}());
