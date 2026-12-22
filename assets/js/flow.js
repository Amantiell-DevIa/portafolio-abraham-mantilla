/* ==========================================================================
   Capa de movimiento: GSAP + ScrollTrigger + SplitText + Lenis.
   Movimiento sobrio y contenido (sin contadores falsos ni pines agresivos).
   ========================================================================== */
(function () {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('flow')) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  const SplitText = window.SplitText;

  gsap.registerPlugin(ScrollTrigger);
  if (SplitText) gsap.registerPlugin(SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  root.classList.add('flow-on');

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const header = document.querySelector('[data-cabecera]');
  const headerH = () => (header ? header.offsetHeight : 0);

  function initSmoothScroll() {
    if (!finePointer || typeof window.Lenis !== 'function') return;
    const lenis = new window.Lenis({ lerp: 0.1, anchors: { offset: -(headerH() + 12) } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  function initHeadings() {
    if (!SplitText) return;
    gsap.utils.toArray('[data-lineas]').forEach(el => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'linea', autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 104, duration: 0.8, ease: 'power3.out', stagger: 0.07,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true }
          });
        }
      });
    });
  }

  function initReveals() {
    gsap.utils.toArray('[data-revela]').forEach(el => {
      gsap.from(el, { y: 16, opacity: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    gsap.utils.toArray('[data-tarjetas]').forEach(list => {
      gsap.from(list.children, { y: 20, opacity: 0, duration: 0.65, ease: 'power3.out', stagger: 0.05, clearProps: 'transform,opacity', scrollTrigger: { trigger: list, start: 'top 92%', once: true } });
    });
  }

  initSmoothScroll();
  initHeadings();
  initReveals();
  ScrollTrigger.sort();

  if (document.readyState === 'complete') ScrollTrigger.refresh();
  else window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
}());
