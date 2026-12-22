/* ==========================================================================
   Portafolio de Abraham Mantilla · comportamiento, sin librerías
   1. Tema, avance de lectura y botón de la cabecera
   2. Perfil (lanzamiento / empresa): una sola decisión para toda la página
   3. El hero: el punto de «leads.» recorre el funnel y acaba en «ventas.»; la visita puede ser el lead
   4. Casos: cada web se recorre a sí misma al hacer scroll
   5. Hoja de precio, dudas y cotizador por WhatsApp
   Sin JS, con movimiento reducido o con ahorro de datos la página se ve completa.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const fx = root.classList.contains('fx') && 'IntersectionObserver' in window && 'animate' in Element.prototype;
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const acotar = (v, a, b) => Math.min(b, Math.max(a, v));

  let nombre = '';               // lo que escribe la visita en la ruta; solo vive en esta página
  let perfil = 'lanzamiento';
  const alCambiarPerfil = [];

  /* ---------- 1 · Tema y cabecera ---------- */
  function initTema() {
    const btn = $('[data-tema]'), meta = $('meta[name="theme-color"]');
    if (!btn) return;
    const aplicar = (claro, guardar) => {
      if (claro) root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
      btn.setAttribute('aria-pressed', String(claro));
      if (meta) meta.setAttribute('content', claro ? '#f8f7f5' : '#08070a');
      if (guardar) { try { localStorage.setItem('am_theme', claro ? 'light' : 'dark'); } catch (e) {} }
    };
    aplicar(root.getAttribute('data-theme') === 'light', false);
    btn.addEventListener('click', () => aplicar(root.getAttribute('data-theme') !== 'light', true));
  }

  function initCabecera() {
    const linea = $('[data-avance]');
    if (linea) {
      let raf = 0;
      const pintar = () => {
        raf = 0;
        const max = Math.max(1, root.scrollHeight - innerHeight);
        linea.style.setProperty('--p', acotar(scrollY / max, 0, 1).toFixed(4));
      };
      const pedir = () => { if (!raf) raf = requestAnimationFrame(pintar); };
      pintar();
      addEventListener('scroll', pedir, { passive: true });
      addEventListener('resize', pedir, { passive: true });
    }
    if (!('IntersectionObserver' in window)) { root.classList.add('cta-out'); return; }
    const cta = $('[data-cta-heroe]');
    if (cta) new IntersectionObserver(([e]) => root.classList.toggle('cta-out', !e.isIntersecting && e.boundingClientRect.top < innerHeight / 2), { rootMargin: '-60px 0px 0px' }).observe(cta);
    else root.classList.add('cta-out');
    const enlaces = $$('.nav a[href^="#"]');
    const io = new IntersectionObserver(es => es.forEach(e => {
      const a = enlaces.find(x => x.hash === '#' + e.target.id);
      if (!a) return;
      if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }), { rootMargin: '-45% 0px -50%' });
    enlaces.forEach(a => { const s = $(a.hash); if (s) io.observe(s); });
  }

  /* ---------- 2 · Perfil compartido ---------- */
  function ponerPerfil(p, origen) {
    perfil = p;
    $$('[data-perfil]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.perfil === p)));
    $$('[data-hoja]').forEach(h => { h.hidden = h.dataset.hoja !== p; });
    alCambiarPerfil.forEach(f => f(p, origen));
  }
  function initPerfil() {
    $$('[data-perfil]').forEach(b => b.addEventListener('click', () => ponerPerfil(b.dataset.perfil, b.closest('[data-ruta]') ? 'ruta' : 'tarifas')));
  }

  /* ---------- 3 · El hero: el titular es el funnel ---------- */
  function initRuta() {
    const heroe = $('[data-heroe]'), ruta = $('[data-ruta]');
    if (!heroe || !ruta) return;
    const mapa = $('[data-mapa]', ruta), pista = $('[data-pista]', ruta), svg = $('[data-linea]', ruta), luz = $('[data-luz]', ruta);
    const estado = $('[data-ruta-estado]', ruta), boton = $('[data-ruta-boton]', ruta);
    const lead = $('[data-lead-ruta]', ruta), vuelo = $('[data-lead-vuelo]', heroe), estela = $('[data-estela] path', heroe);
    const titular = $('[data-titular]', heroe), entra = $('[data-frase-entra]', titular), sale = $('[data-frase-sale]', titular), venden = $('[data-venden]', titular), meta = $('[data-meta]', titular);
    const trazoVentas = $('[data-trazo="ventas"]', titular), trazoClientes = $('[data-trazo="clientes"]', titular);
    const puntoEntra = $('[data-punto-entra]', titular), puntoSale = $('[data-punto-sale]', titular), cta = $('[data-cta-heroe]', heroe), ctaTexto = $('[data-cta-texto]', heroe);
    const IO_EASE = 'cubic-bezier(.6, 0, .2, 1)';
    const buscaba = v => `Buscaba ${v}. Ya es tu cliente.`;
    const MODO = {
      lanzamiento: {
        titular: ['Entran leads', 'Salen', 'ventas'], propio: v => [`Entra ${v}`, 'Sale una', 'venta'], defecto: 'Laura',
        cta: 'Cotizar mi funnel', servicio: 'Ecosistema de lanzamiento (Opt-in / VSL + Thank you page + GHL)',
        prueba: 'Este opt-in funciona de verdad.', escribe: 'Escribe tu nombre y entra al funnel.', dentro: v => `${v} está dentro del funnel.`, fin: v => `${v} entró como lead y salió como venta.`, finPropio: v => `${v}, entraste como lead y saliste como venta.`,
        pausas: [0, 660, 760, 520]
      },
      empresa: {
        titular: ['Entran visitas', 'Salen', 'clientes'], propio: v => [`Buscan ${v}`, 'Salen', 'clientes'], defecto: 'reformas',
        cta: 'Cotizar mi web', servicio: 'Web empresarial en código puro',
        prueba: 'Este buscador funciona de verdad.', escribe: 'Escribe qué vendes y dale a buscar.', dentro: v => `Alguien busca ${v}.`, fin: buscaba, finPropio: buscaba,
        pausas: [0, 660, 560, 860]
      }
    };
    const CARGA = [.16, .38, .6, .8];      // cuánto se llena la palabra de salida en cada parada; la venta la completa
    const propios = {};                    // lo que ha escrito la visita, por perfil
    let turno = 0, tocado = false, arrancada = false, enCurso = '', esPropio = false, ancho = 0, escrito = titular.textContent;

    const modo = () => MODO[heroe.dataset.modo];
    const lista = () => $(`[data-recorrido="${heroe.dataset.modo}"]`, ruta);
    const paradas = () => $$('[data-parada]', lista());
    const campoDe = () => $('[data-ruta-campo]', lista());
    const ancla = p => $('[data-ancla]', p);
    const desliza = () => mapa.scrollWidth > mapa.clientWidth + 4;
    const contar = s => { estado.textContent = s; };
    const posar = d => { heroe.dataset.lead = d; };
    const llenar = (f, ms = 700) => { venden.style.setProperty('--t', ms + 'ms'); venden.style.setProperty('--f', f); };
    const rotular = () => { const e = ruta.dataset.estado; boton.textContent = e === 'espera' ? (arrancada ? 'Ver demo' : 'Pruébalo') : e === 'andando' ? (esPropio ? 'Saltar' : 'Pruébalo') : esPropio && fx ? 'Repetir' : 'Ahora tú'; boton.classList.toggle('is-llave', e === 'hecha' && !esPropio); };

    /* --- El titular --- */
    // El tamaño sale del ancho real de las dos frases, medido en em: un nombre largo lo encoge, nunca lo desborda
    function ajustar() {
      const em = parseFloat(getComputedStyle(titular).fontSize), [a, b] = $$('.hero__line', titular).map(l => l.getBoundingClientRect().width / em);
      titular.style.setProperty('--una', Math.max(11.72, a + b + .26).toFixed(3));
      titular.style.setProperty('--dos', Math.max(5.88, a + .03, b + .03).toFixed(3));
    }
    function ponerTitular([a, b, c]) {
      if (a + b + c === escrito) return;
      escrito = a + b + c;
      entra.textContent = a; sale.textContent = b; meta.textContent = c;
      const uno = c === 'venta';
      trazoVentas.toggleAttribute('hidden', c === 'clientes'); trazoClientes.toggleAttribute('hidden', c !== 'clientes');
      trazoVentas.setAttribute('viewBox', `0 0 ${uno ? 2491 : 2993} 1000`);
      $('[data-s]', trazoVentas).style.display = uno ? 'none' : '';
      ajustar();
    }

    /* --- Geometría --- */
    // Centro de un elemento en coordenadas de la pista, sin contar transformaciones en marcha
    function centro(el) {
      let x = el.offsetWidth / 2, y = el.offsetHeight / 2;
      for (let n = el; n && n !== pista; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
      return { x, y };
    }
    const izquierda = p => centro(p).x - p.offsetWidth / 2;
    // Lo mismo en coordenadas del héroe, para los vuelos entre el titular y las pantallas
    const caja = el => { const h = heroe.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height }; };
    const medio = el => { const r = caja(el); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; };
    const delPunto = el => { const r = caja(el), em = parseFloat(getComputedStyle(el).fontSize); return { x: r.x + em * .135, y: r.y + em * .765 }; };
    const dos = n => n.toFixed(1);
    const curva = (a, c, d, b) => `M${dos(a.x)} ${dos(a.y)} C${dos(c.x)} ${dos(c.y)} ${dos(d.x)} ${dos(d.y)} ${dos(b.x)} ${dos(b.y)}`;

    function trazar() {
      const ps = paradas();
      if (!ps.length || !ps[0].offsetWidth) return;
      ancho = pista.offsetWidth;
      const fin = ps[ps.length - 1], pts = ps.map(p => centro(ancla(p)));
      const caminos = pts.slice(1).map((b, i) => { const a = pts[i], k = (b.x - a.x) * .5; return curva(a, { x: a.x + k, y: a.y }, { x: b.x - k, y: b.y }, b); });
      // Último tramo: sube por la bandeja hasta el correo que vende y sale por fuera hasta la notificación
      const u = pts[pts.length - 1], d = centro($('[data-despega]', fin) || ancla(fin)), v = centro($('[data-push]', fin));
      caminos.push(`M${dos(u.x)} ${dos(u.y)} L${dos(d.x)} ${dos(d.y)} C${dos(d.x - 74)} ${dos(d.y)} ${dos(v.x - 96)} ${dos(v.y)} ${dos(v.x)} ${dos(v.y)}`);
      const W = pista.scrollWidth, H = pista.offsetHeight;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
      svg.innerHTML = caminos.map((t, i) => `<g data-tramo="${i}"><path class="line-todo" d="${t}"/><path class="line-halo" pathLength="1" d="${t}"/><path class="line-done" pathLength="1" d="${t}"/></g>`).join('');
      if (ruta.dataset.estado === 'hecha') encenderLinea();
    }
    const encenderLinea = () => $$('.line-halo, .line-done', svg).forEach(p => p.classList.add('is-on'));

    /* --- Movimiento --- */
    // En móvil la pista se desliza sola para tener la parada al centro, salvo que la visita la mueva
    const hasta = p => desliza() ? acotar(izquierda(p) + pista.offsetLeft - (mapa.clientWidth - p.offsetWidth) / 2, 0, mapa.scrollWidth - mapa.clientWidth) : 0;
    const centrar = p => { if (!tocado && desliza()) mapa.scrollTo({ left: hasta(p), behavior: 'smooth' }); };
    const alumbrar = p => luz.style.setProperty('--lx', centro(p).x + pista.offsetLeft - hasta(p) + 'px');

    function animarPor(el, camino, ms, easing) {
      const L = camino.getTotalLength(), N = 40, cuadros = [];
      for (let i = 0; i <= N; i++) { const q = camino.getPointAtLength(L * i / N); cuadros.push({ transform: `translate(${dos(q.x)}px, ${dos(q.y)}px)` }); }
      el.style.opacity = '1';
      return el.animate(cuadros, { duration: ms, easing, fill: 'both' }).finished.catch(() => {});
    }
    async function viajar(i, ms) {
      const g = $(`[data-tramo="${i}"]`, svg);
      if (!g) return;
      $$('.line-halo, .line-done', g).forEach(p => { p.style.setProperty('--t', ms + 'ms'); p.classList.add('is-on'); });
      await animarPor(lead, $('.line-todo', g), ms, IO_EASE);
      lead.style.opacity = '0';
    }
    // Vuelo con estela, por encima de todo: del titular a las pantallas y vuelta
    function volar(d, ms, easing) {
      estela.setAttribute('d', d);
      estela.animate([{ opacity: 1, strokeDashoffset: .2 }, { opacity: 1, strokeDashoffset: -.8 }], { duration: ms, easing });
      return animarPor(vuelo, estela, ms, easing);
    }

    const lienzo = document.createElement('canvas').getContext('2d');
    // El lead hace de cursor: escribe el nombre letra a letra
    async function teclear(campo, v, vivo) {
      const c = getComputedStyle(campo), r = caja(campo), paso = acotar(430 / Math.max(1, v.length), 42, 86);
      lienzo.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
      vuelo.getAnimations().forEach(a => a.cancel());
      vuelo.classList.add('is-cursor');
      for (let i = 0; i <= v.length; i++) {
        campo.value = v.slice(0, i);
        vuelo.style.transform = `translate(${dos(r.x + 7 + lienzo.measureText(campo.value).width)}px, ${dos(r.y + r.h / 2)}px)`;
        await espera(paso); if (!vivo()) return;
      }
      vuelo.classList.remove('is-cursor');
    }
    function toque(p) {
      const a = ancla(p);
      if (!a.matches('.ui__btn, .srch__go')) return;
      a.classList.remove('is-hit'); void a.offsetWidth; a.classList.add('is-hit');
      setTimeout(() => a.classList.remove('is-hit'), 750);
    }

    /* --- Estados --- */
    function escribirValor(v) {
      $$('[data-valor]', lista()).forEach(e => { e.textContent = v; });
      $$('[data-inicial]', lista()).forEach(e => { e.textContent = v.charAt(0).toUpperCase(); });
    }
    function quietos() {
      [lead, vuelo, estela].forEach(e => e.getAnimations().forEach(a => a.cancel()));
      [lead, vuelo].forEach(e => { e.style.opacity = '0'; });
      vuelo.classList.remove('is-cursor');
    }
    // Todo apagado menos la entrada; el lead espera en «leads.»
    function preparar() {
      quietos();
      cta.classList.remove('is-llama');
      delete ruta.dataset.venta;
      paradas().forEach((p, i) => { p.classList.remove('is-done'); p.classList.toggle('is-on', i === 0); });
      llenar(0, 260); posar('entra'); trazar(); alumbrar(paradas()[0]);
    }
    function asentar(v, propio, alLlegar) {
      quietos();
      enCurso = ''; esPropio = propio;
      escribirValor(v);
      ponerTitular(propio ? modo().propio(v) : modo().titular);
      if (!propio) campoDe().value = '';
      paradas().forEach(p => { p.classList.remove('is-on'); p.classList.add('is-done'); });
      ruta.dataset.estado = 'hecha'; ruta.dataset.venta = '';
      trazar(); llenar(1, 320); posar('sale'); alumbrar(paradas()[paradas().length - 1]);
      contar(propio ? modo().finPropio(v) : modo().fin(v));
      rotular();
      if (alLlegar) cta.classList.add('is-llama');
    }

    async function andar(v, propio) {
      const id = ++turno, vivo = () => id === turno, m = modo();
      arrancada = true; tocado = false;
      if (!fx) { asentar(v, propio); return; }
      const ps = paradas(), campo = campoDe(), fin = ps[ps.length - 1];
      enCurso = v; esPropio = propio;
      ruta.dataset.estado = 'andando';
      escribirValor(v); preparar(); rotular(); contar(propio ? m.dentro(v) : m.prueba);
      ponerTitular(propio ? m.propio(v) : m.titular);
      if (!propio) campo.value = '';
      centrar(ps[0]);
      await espera(propio ? 420 : 340); if (!vivo()) return;

      // 1 · El punto de «leads.» cae al opt-in
      const r = caja(campo), a = delPunto(puntoEntra), b = propio ? medio(ancla(ps[0])) : { x: r.x + 7, y: r.y + r.h / 2 };
      posar('');
      await volar(curva(a, { x: a.x + (b.x - a.x) * .06, y: a.y + (b.y - a.y) * .62 }, { x: b.x + (a.x - b.x) * .42, y: b.y + 6 }, b), 640, 'cubic-bezier(.45, 0, .55, .9)'); if (!vivo()) return;

      // 2 · Escribe el nombre y envía
      if (!propio) {
        await teclear(campo, v, vivo); if (!vivo()) return;
        const c = medio(campo), d = medio(ancla(ps[0])), x = r.x + 7 + lienzo.measureText(v).width;
        await volar(curva({ x, y: c.y }, { x: x + 26, y: c.y }, { x: d.x + 30, y: d.y - 24 }, d), 230, 'ease-in-out'); if (!vivo()) return;
      }
      vuelo.style.opacity = '0';
      toque(ps[0]); llenar(CARGA[0]);
      await espera(180); if (!vivo()) return;

      // 3 · Recorre el sistema
      for (let i = 1; i < ps.length; i++) {
        ps[i - 1].classList.replace('is-on', 'is-done');
        centrar(ps[i]); alumbrar(ps[i]);
        await viajar(i - 1, 540); if (!vivo()) return;
        ps[i].classList.add('is-on'); llenar(CARGA[i]);
        await espera(m.pausas[i] * (propio ? 1.25 : 1)); if (!vivo()) return;
        if (ps[i] !== fin) { toque(ps[i]); await espera(150); if (!vivo()) return; }
      }

      // 4 · Venta: el lead se abre en notificación
      await viajar(ps.length - 1, 700); if (!vivo()) return;
      ruta.dataset.venta = '';
      await espera(560); if (!vivo()) return;

      // 5 · Y vuelve al titular, ya como venta
      const p = medio($('[data-push]', fin)), q = delPunto(puntoSale);
      llenar(1, 620);
      await volar(curva(p, { x: p.x - 10, y: p.y - (p.y - q.y) * .7 }, { x: q.x + 26, y: q.y + (p.y - q.y) * .55 }, q), 660, 'cubic-bezier(.5, 0, .4, 1)'); if (!vivo()) return;
      asentar(v, propio, true);
    }

    /* --- La visita --- */
    const limpio = s => s.replace(/[<>{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
    const vestir = v => (heroe.dataset.modo === 'lanzamiento' ? v.charAt(0).toUpperCase() : v.charAt(0).toLowerCase()) + v.slice(1);
    // Toca el campo: la demo se aparta y espera su nombre
    function tuTurno() {
      if (arrancada && ruta.dataset.estado === 'espera') return;
      arrancada = true; turno++;
      ruta.dataset.estado = 'espera'; esPropio = false;
      preparar(); contar(modo().escribe); rotular();
      if (!propios[heroe.dataset.modo]) campoDe().value = '';
    }
    // En el móvil, al escribir se recogen el texto y los botones: el nombre crece en el titular justo encima del teclado
    const tactil = matchMedia('(pointer: coarse) and (max-width: 699px)');
    let soltar = 0;
    function recoger(si) {
      clearTimeout(soltar);
      if (root.classList.contains('escribe') === si || (si && !tactil.matches)) return;
      const partes = [titular, ruta], antes = partes.map(e => e.getBoundingClientRect().top);
      root.classList.toggle('escribe', si);
      scrollTo({ top: Math.max(0, titular.getBoundingClientRect().top + scrollY - (si ? 12 : $('.header').offsetHeight + 10)), behavior: 'instant' });
      if (fx) partes.forEach((e, i) => e.animate([{ transform: `translateY(${dos(antes[i] - e.getBoundingClientRect().top)}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2, .75, .2, 1)' }));
    }
    function invitar() {
      if (fx) tuTurno();
      if (desliza()) mapa.scrollTo({ left: 0, behavior: 'auto' });
      campoDe().focus(); campoDe().select();
    }

    // El recorrido con lo que ha escrito la visita
    function entrar() {
      const campo = campoDe(), v = limpio(campo.value) && vestir(limpio(campo.value));
      if (!v) { invitar(); return; }
      propios[heroe.dataset.modo] = campo.value = v;
      if (heroe.dataset.modo === 'lanzamiento') ponerNombre(v);
      estado.setAttribute('aria-live', 'polite');   // el arranque automático no interrumpe al lector de pantalla
      if (tactil.matches) { campo.blur(); recoger(false); }   // cierra el teclado y vuelve todo a su sitio
      andar(v, true);
    }

    $$('[data-ruta-form]', ruta).forEach(form => {
      const campo = $('[data-ruta-campo]', form);
      $$(':disabled', form).forEach(e => { e.disabled = false; });
      campo.addEventListener('pointerdown', () => { if (fx) tuTurno(); });
      campo.addEventListener('focus', () => { if (ruta.dataset.estado !== 'hecha' && !esPropio) tuTurno(); recoger(true); });
      campo.addEventListener('blur', () => { soltar = setTimeout(recoger, 220, false); });   // con margen: el toque en «Quiero entrar» llega antes
      // El titular repite lo que escribe la visita, letra a letra
      campo.addEventListener('input', () => {
        if (fx && ruta.dataset.estado !== 'espera') { const v = campo.value; tuTurno(); campo.value = v; }
        const v = limpio(campo.value) && vestir(limpio(campo.value));
        ponerTitular(v ? modo().propio(v) : modo().titular);
        escribirValor(v || modo().defecto);
      });
      form.addEventListener('submit', e => { e.preventDefault(); entrar(); });
    });
    estado.setAttribute('aria-live', 'off');
    boton.addEventListener('click', () => {
      const e = ruta.dataset.estado;
      if (e === 'andando' && esPropio) { turno++; asentar(enCurso, true); }
      else if (e === 'espera' ? !arrancada : !(esPropio && fx)) invitar();
      else if (limpio(campoDe().value)) entrar();   // «Repetir», o «Ver demo» con un nombre ya escrito
      else andar(modo().defecto, false);
    });

    // La visita toma el mando solo si mueve la ruta en horizontal; bajar la página con el dedo encima no cuenta
    let toqueX = 0, toqueY = 0;
    mapa.addEventListener('touchstart', e => { toqueX = e.touches[0].clientX; toqueY = e.touches[0].clientY; }, { passive: true });
    mapa.addEventListener('touchmove', e => {
      const dx = Math.abs(e.touches[0].clientX - toqueX), dy = Math.abs(e.touches[0].clientY - toqueY);
      if (dx > 10 && dx > dy) tocado = true;
    }, { passive: true });
    mapa.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) tocado = true; }, { passive: true });

    alCambiarPerfil.push((p, origen) => {
      if (heroe.dataset.modo === p) return;
      turno++; quietos();
      heroe.dataset.modo = p;
      $$('[data-recorrido]', ruta).forEach(l => { l.hidden = l.dataset.recorrido !== p; });
      ctaTexto.textContent = modo().cta; cta.setAttribute('data-abrir-cotizar', modo().servicio);
      mapa.scrollTo({ left: 0, behavior: 'auto' });
      const v = propios[p];
      if (fx) titular.animate([{ opacity: 0, transform: 'translateY(.1em)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2, .75, .2, 1)' });
      if (origen === 'ruta' && fx) andar(v || modo().defecto, !!v);
      else asentar(v || modo().defecto, !!v);
    });

    // Al cambiar el ancho se vuelve a trazar; si iba en marcha, se da por recorrida
    if ('ResizeObserver' in window) new ResizeObserver(() => {
      if (Math.abs(pista.offsetWidth - ancho) < 2) return;
      if (ruta.dataset.estado === 'andando') { turno++; asentar(enCurso || modo().defecto, esPropio); }
      trazar(); alumbrar(paradas()[ruta.dataset.estado === 'hecha' ? paradas().length - 1 : 0]);
    }).observe(pista);

    if (!fx) { asentar(modo().defecto, false); contar(modo().prueba); return; }
    preparar(); rotular();
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || arrancada) return;
      io.disconnect();
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => espera(260)).then(() => { if (!arrancada) andar(modo().defecto, false); });
    }, { threshold: .3 });
    io.observe(ruta);
  }

  // El nombre escrito en la ruta vuelve en el cierre y en el cotizador
  function ponerNombre(v) {
    nombre = v;
    const s = $('[data-saludo]'), w = $('#wiz-nombre');
    if (s) s.textContent = v ? `${v}, ¿lanzamos` : '¿Lanzamos';
    if (w && !w.dataset.tocado) w.value = v;
  }

  /* ---------- 4 · Casos ---------- */
  function initCasos() {
    const grid = $('[data-casos]');
    if (!grid) return;
    const todos = $$('.case', grid), botones = $$('[data-filtro]'), puntos = $('[data-casos-puntos]');
    const REPARTO = { 5: [7, 5, 4, 4, 4], 3: [7, 5, 7], 2: [7, 5] };
    const visibles = () => $$('.case', grid).filter(c => !c.classList.contains('is-off'));

    function repartir() {
      const v = visibles(), r = REPARTO[v.length] || [];
      v.forEach((c, i) => {
        const n = r[i] || 4;
        c.style.setProperty('--c', n);
        // La tarjeta mide 84vw; con 74vw los móviles 3× eligen la de 960 px, que ya se ve nítida
        $$('img', c).forEach(img => { img.sizes = `(min-width: 900px) ${Math.round(n / 12 * 94)}vw, 74vw`; });
      });
      if (!puntos) return;
      puntos.innerHTML = v.map(() => '<i></i>').join('');
      marcar();
    }

    // El punto encendido es la tarjeta más cercana al margen; al llegar al final, la última
    function marcar() {
      const v = visibles(), x = grid.scrollLeft, fin = x > 8 && x >= grid.scrollWidth - grid.clientWidth - 8;
      const d = v.map(c => Math.abs(c.offsetLeft - v[0].offsetLeft - x)), i = fin ? v.length - 1 : d.indexOf(Math.min(...d));
      $$('i', puntos).forEach((p, j) => p.classList.toggle('is-on', j === i));
    }
    let raf = 0;
    if (puntos) grid.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; marcar(); }); }, { passive: true });

    botones.forEach(b => b.addEventListener('click', () => {
      botones.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      todos.forEach(c => c.classList.toggle('is-off', b.dataset.filtro !== 'todos' && c.dataset.cat !== b.dataset.filtro));
      grid.scrollLeft = 0;
      repartir();
    }));

    repartir();
  }

  // Cada web se recorre a sí misma: una pantalla más por cada tramo de scroll, o al pasar el ratón
  function initVisores() {
    if (!fx || (navigator.connection && navigator.connection.saveData)) return;
    const visores = $$('[data-visor]').map(el => ({ el, rail: $('.case__rail', el), n: Number(el.dataset.pantallas), k: 0, lista: false, cerca: false, reloj: 0 }));
    const poner = (v, k) => { if (k !== v.k) { v.k = k; v.rail.style.setProperty('--k', k); } };
    let raf = 0;
    const segunScroll = () => {
      raf = 0;
      visores.forEach(v => {
        if (!v.cerca || !v.lista || v.reloj) return;
        const H = innerHeight, t = v.el.getBoundingClientRect().top;
        poner(v, Math.round(acotar((H * .3 - t) / (H * .4), 0, 1) * (v.n - 1)));
      });
    };
    const pedir = () => { if (!raf) raf = requestAnimationFrame(segunScroll); };

    function cargar(v) {
      if (v.pedida) return;
      v.pedida = true;
      const base = $('img', v.rail), img = new Image(), ruta = `assets/img/webs/${v.el.dataset.visor}-resto-`;
      img.alt = ''; img.width = 1280; img.height = 800 * (v.n - 1); img.decoding = 'async';
      img.sizes = base.sizes;
      img.srcset = `${ruta}720.webp 720w, ${ruta}960.webp 960w, ${ruta}1280.webp 1280w`;
      img.src = `${ruta}1280.webp`;
      img.onload = () => { v.rail.append(img); v.rail.style.setProperty('--n', v.n); v.lista = true; pedir(); };
    }

    // Alto en múltiplos de 4 px: con decimales, al redondear asomaba una línea de la pantalla siguiente.
    // Va aquí y no con container-type en el CSS: en Safari, eso abría el carrusel por cualquier tarjeta
    const medir = new ResizeObserver(es => es.forEach(({ target: el, contentRect: c }) => {
      if (c.width) el.style.setProperty('--alto', Math.round(c.width * .625 / 4) * 4 + 'px');
    }));
    visores.forEach(v => medir.observe(v.el));

    const io = new IntersectionObserver(es => es.forEach(e => {
      const v = visores.find(x => x.el === e.target);
      v.cerca = e.isIntersecting;
      if (v.cerca) { cargar(v); pedir(); }
    }), { rootMargin: '5% 0px' });
    visores.forEach(v => {
      io.observe(v.el);
      const tarjeta = v.el.closest('.case__link');
      tarjeta.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse' || !v.lista) return;
        const paso = () => { poner(v, (v.k + 1) % v.n); v.reloj = setTimeout(paso, 1700); };
        v.reloj = setTimeout(paso, 260);
      });
      tarjeta.addEventListener('pointerleave', () => { clearTimeout(v.reloj); v.reloj = 0; pedir(); });
    });
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir, { passive: true });
  }

  /* ---------- 5 · Hoja de precio, dudas y cotizador ---------- */
  const extrasDe = hoja => (hoja ? $$('.add input:checked', hoja).map(i => i.value) : []);

  function initHoja() {
    const hoja = $('[data-hoja="lanzamiento"]');
    if (!hoja) return;
    const precio = $('[data-precio]', hoja), nota = $('[data-precio-nota]', hoja);
    hoja.addEventListener('change', () => {
      const mas = extrasDe(hoja).length > 0;
      precio.textContent = mas ? '190–400\u00a0€' : '190\u00a0€';
      nota.textContent = mas ? 'cerrado en 24\u00a0h' : 'precio base';
    });
  }

  function initDudas() {
    const items = $$('[data-faq] details');
    items.forEach(d => d.addEventListener('toggle', () => { if (d.open) items.forEach(o => { if (o !== d) o.open = false; }); }));
  }

  function initCotizador() {
    const dialogo = $('[data-modal]'), form = $('[data-wiz]');
    if (!dialogo || !form || typeof dialogo.showModal !== 'function') return;   // sin <dialog>, los botones abren WhatsApp
    const pasos = $$('[data-paso]', form), total = pasos.length;
    const atras = $('[data-wiz-back]', form), sigue = $('[data-wiz-next]', form), enviar = $('[data-wiz-send]', form), relleno = $('[data-wiz-fill]', form);
    const campo = $('#wiz-nombre'), error = $('[data-wiz-err]', form), resumen = $('[data-wiz-resumen]', form), previa = $('[data-wiz-prev]', form);
    let paso = 1, reloj = 0, extras = [];
    const elegido = n => ($(`input[name="${n}"]:checked`, form) || {}).value;
    const via = e => (e.detail > 0 ? 'puntero' : 'teclado');

    function mensaje() {
      const n = campo.value.trim(), l = [`Hola Abraham, soy ${n ? n + '.' : '…'} Vengo de tu portafolio.`, `• Necesito: ${elegido('servicio') || 'Proyecto web / embudo'}`];
      if (extras.length) l.push(`• Con: ${extras.join(', ')}`);
      l.push(`• Plazo: ${elegido('plazo') || 'Por definir'}`, `• Mercado: ${elegido('mercado') || 'España / LATAM'}`);
      return l.join('\n');
    }

    function botones() {
      atras.hidden = paso === 1;
      sigue.hidden = paso === total || !$('input:checked', pasos[paso - 1]);
      enviar.hidden = paso !== total;
    }

    // Con teclado, el foco va a la primera opción. Con dedo o ratón, a la pregunta: así ninguna opción sale recuadrada sin haberla elegido
    function mostrar(n, foco) {
      clearTimeout(reloj);
      paso = acotar(n, 1, total);
      pasos.forEach((p, i) => { p.hidden = i + 1 !== paso; });
      relleno.style.transform = `scaleX(${paso / total})`;
      botones();
      previa.hidden = paso !== total;
      if (paso === total) resumen.textContent = mensaje();
      if (!foco) return;
      const p = pasos[paso - 1];
      let destino = paso === total ? campo : ($('input:checked', p) || $('input', p));
      if (foco === 'puntero' && (paso < total || campo.value)) { destino = $('legend, .wiz__q', p); destino.tabIndex = -1; }
      destino.focus({ preventScroll: true });
    }

    function abrir(gatillo, e) {
      const pre = gatillo.getAttribute('data-abrir-cotizar');
      extras = extrasDe(gatillo.closest('[data-hoja]'));
      error.hidden = true;
      if (!dialogo.open) dialogo.showModal();
      const radio = pre && $$('input[name="servicio"]', form).find(r => r.value === pre);
      if (radio) radio.checked = true;
      mostrar(radio ? 2 : 1, via(e));
    }

    $$('[data-abrir-cotizar]').forEach(a => {
      a.setAttribute('role', 'button');
      a.setAttribute('aria-haspopup', 'dialog');
      a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); abrir(a, e); });
      a.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); abrir(a, e); } });
    });
    $('[data-cerrar-modal]', dialogo).addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });

    // Con ratón o dedo, elegir avanza; con teclado se recorre la lista y avanza Intro o «Siguiente»
    form.addEventListener('click', e => {
      if (!e.target.matches('input[type="radio"]')) return;
      botones();
      if (e.detail > 0) { clearTimeout(reloj); reloj = setTimeout(() => mostrar(paso + 1, 'puntero'), 190); }
    });
    form.addEventListener('change', botones);
    form.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !e.target.matches('input[type="radio"]')) return;
      e.preventDefault();
      if (elegido(e.target.name)) mostrar(paso + 1, 'teclado');
    });
    atras.addEventListener('click', e => mostrar(paso - 1, via(e)));
    sigue.addEventListener('click', e => mostrar(paso + 1, via(e)));
    campo.addEventListener('input', () => { campo.dataset.tocado = '1'; error.hidden = true; campo.removeAttribute('aria-invalid'); resumen.textContent = mensaje(); });

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (paso < total) return;
      if ($('input[name="website"]', form).value.trim()) return;      // trampa para robots
      if (!campo.value.trim()) { error.hidden = false; campo.setAttribute('aria-invalid', 'true'); campo.focus(); return; }
      const url = `https://wa.me/34643389239?text=${encodeURIComponent(mensaje())}`;
      form.dataset.lastWaUrl = url;
      window.open(url, '_blank', 'noopener');
      dialogo.close();
    });
    mostrar(1);
  }

  /* ---------- Entradas al hacer scroll: solo lo que aún no se ha visto ---------- */
  function initEntradas() {
    if (!fx) return;
    const ancho = innerWidth >= 900;
    const piezas = $$('.head, .price__side > *, .price__more > *, .sheet, .speed__chart > .h2, .speed__sub, .author, .doubts > *, .closing__title, .closing__actions').concat($$(ancho ? '.case' : '.cases'));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px', threshold: .06 });
    piezas.forEach(p => {
      if (p.getBoundingClientRect().top < innerHeight) return;
      p.setAttribute('data-entra', '');
      if (p.matches('.case')) p.style.setProperty('--d', `${(p.offsetLeft / Math.max(1, p.parentElement.offsetWidth) * .22).toFixed(2)}s`);
      io.observe(p);
    });
    const barras = $('[data-barras]');
    if (barras) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { barras.classList.add('is-in'); o.disconnect(); } }, { threshold: .35 }).observe(barras);
  }

  function init() {
    initTema(); initCabecera(); initPerfil(); initRuta(); initCasos(); initVisores(); initHoja(); initDudas(); initCotizador(); initEntradas();
    $$('[data-anio]').forEach(e => { e.textContent = String(new Date().getFullYear()); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
}());
