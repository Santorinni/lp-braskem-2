/* Braskem · Tipos de Flare — interações progressivas.
   O conteúdo e as interações principais (cenários, hotspots, FAQ) funcionam
   sem JavaScript (HTML + CSS :has / <details>). Este arquivo acrescenta:
   data do cabeçalho, menu, busca, progresso de leitura, revelação na rolagem,
   parallax suave, destaque do capítulo ativo e fallback do accordion. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Data no cabeçalho (padrão DGABC: "Segunda-Feira, 30 de Novembro de 2026") ---------- */
  function setToday() {
    var el = doc.querySelector('[data-today]');
    var now = new Date();
    if (el) {
      try {
        var parts = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }).formatToParts(now);
        var get = function (t) { var p = parts.find(function (x) { return x.type === t; }); return p ? p.value : ''; };
        var cap = function (s) { return s.replace(/(^|[\s-])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); }); };
        el.textContent = cap(get('weekday')) + ', ' + get('day') + ' de ' + cap(get('month')) + ' de ' + get('year');
        var iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now);
        el.setAttribute('datetime', iso);
      } catch (e) { /* mantém a data estática */ }
    }
    doc.querySelectorAll('[data-year]').forEach(function (y) { y.textContent = String(now.getFullYear()); });
  }

  /* ---------- Menu (dialog nativo) ---------- */
  function initDrawer() {
    var dlg = doc.getElementById('dg-drawer');
    var openBtn = doc.querySelector('[data-open-drawer]');
    if (!dlg || !openBtn || typeof dlg.showModal !== 'function') {
      if (openBtn) openBtn.addEventListener('click', function () { window.location.href = 'https://www.dgabc.com.br/'; });
      return;
    }
    openBtn.addEventListener('click', function () { dlg.showModal(); openBtn.setAttribute('aria-expanded', 'true'); });
    dlg.addEventListener('close', function () { openBtn.setAttribute('aria-expanded', 'false'); openBtn.focus(); });
    dlg.querySelectorAll('[data-close-drawer]').forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
    dlg.addEventListener('click', function (e) { // clique no backdrop (fora da área do painel)
      if (e.target !== dlg) return;
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });
    openBtn.setAttribute('aria-expanded', 'false');
  }

  /* ---------- Busca (sem JS: o ícone leva à busca do DGABC) ---------- */
  function initSearch() {
    var btn = doc.querySelector('[data-search-toggle]');
    var form = doc.getElementById('dg-search');
    if (!btn || !form) return;
    btn.setAttribute('role', 'button');
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = form.hasAttribute('hidden');
      if (open) { form.removeAttribute('hidden'); form.querySelector('input').focus(); }
      else { form.setAttribute('hidden', ''); }
      btn.setAttribute('aria-expanded', String(open));
    });
    btn.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); btn.click(); } });
    form.addEventListener('keydown', function (e) { if (e.key === 'Escape') { form.setAttribute('hidden', ''); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
  }

  /* ---------- Progresso de leitura + parallax (um único rAF) ---------- */
  function initScrollEffects() {
    var bar = doc.querySelector('.progress');
    var items = Array.prototype.slice.call(doc.querySelectorAll('[data-parallax]'));
    var visible = new Set();
    var ticking = false;

    if ('IntersectionObserver' in window && items.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
      }, { rootMargin: '10% 0px' });
      items.forEach(function (el) { io.observe(el); });
    }

    function update() {
      ticking = false;
      var max = root.scrollHeight - window.innerHeight;
      if (bar) bar.style.setProperty('--p', max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4) : '0');
      if (reduceMotion.matches || window.innerWidth < 720) return;
      var vh = window.innerHeight;
      visible.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var factor = parseFloat(el.getAttribute('data-parallax')) || 0;
        var offset = (r.top + r.height / 2 - vh / 2) * factor;
        el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
      });
    }
    function onScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    reduceMotion.addEventListener && reduceMotion.addEventListener('change', function () { items.forEach(function (el) { el.style.transform = ''; }); onScroll(); });
    update();
  }

  /* ---------- Revelação na rolagem ---------- */
  function initReveal() {
    var els = doc.querySelectorAll('.reveal, .stagger');
    var ground = doc.querySelector('.type--ground');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); if (ground) ground.classList.add('is-lit'); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
    if (ground) {
      var gio = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { ground.classList.add('is-lit'); gio.disconnect(); }
      }, { threshold: 0.25 });
      gio.observe(ground);
    }
    // Garantia: elementos já visíveis no carregamento ou ao imprimir
    window.addEventListener('beforeprint', function () { els.forEach(function (e) { e.classList.add('is-in'); }); });
  }

  /* ---------- Capítulo ativo na navegação ---------- */
  function initChapters() {
    var links = Array.prototype.slice.call(doc.querySelectorAll('[data-chapter]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = new Map();
    links.forEach(function (a) { var s = doc.querySelector(a.getAttribute('href')); if (s) map.set(s, a); });
    var current = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          if (current) { current.classList.remove('is-active'); current.removeAttribute('aria-current'); }
          current = map.get(en.target);
          current.classList.add('is-active');
          current.setAttribute('aria-current', 'true');
          var nav = current.closest('ul');
          if (nav && nav.scrollWidth > nav.clientWidth) {
            nav.scrollTo({ left: current.offsetLeft - 16, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
          }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach(function (_a, s) { io.observe(s); });
  }

  /* ---------- Accordion exclusivo (fallback para navegadores sem <details name>) ---------- */
  function initFaq() {
    var items = Array.prototype.slice.call(doc.querySelectorAll('details.qa'));
    if ('name' in HTMLDetailsElement.prototype) return;
    items.forEach(function (d) {
      d.addEventListener('toggle', function () { if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; }); });
    });
  }

  function init() {
    setToday();
    initDrawer();
    initSearch();
    initReveal();
    initScrollEffects();
    initChapters();
    initFaq();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
