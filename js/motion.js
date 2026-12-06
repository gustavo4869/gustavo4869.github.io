(function () {
  'use strict';
  var raiz = document.documentElement;
  raiz.classList.add('js');
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  // Progresso de leitura e barra de navegação que encolhe.
  var prog = document.createElement('div');
  prog.className = 'progresso';
  prog.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(prog, document.body.firstChild);
  var nav = document.querySelector('.nav');
  var tl = document.querySelector('.timeline');
  var agendado = false;
  function aoRolar() {
    agendado = false;
    var y = window.scrollY, max = raiz.scrollHeight - window.innerHeight;
    prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    if (nav) nav.classList.toggle('rolou', y > 8);
    if (tl) {
      var r = tl.getBoundingClientRect();
      var f = (window.innerHeight * 0.6 - r.top) / r.height;
      tl.style.setProperty('--tp', Math.max(0, Math.min(1, f)).toFixed(3));
    }
  }
  window.addEventListener('scroll', function () { if (!agendado) { agendado = true; window.requestAnimationFrame(aoRolar); } }, { passive: true });
  window.addEventListener('resize', aoRolar);
  aoRolar();

  // Luz do topo (duas manchas que se movem).
  var hero = document.querySelector('.hero');
  if (hero) {
    var luz = document.createElement('div');
    luz.className = 'hero__luz';
    luz.setAttribute('aria-hidden', 'true');
    luz.appendChild(document.createElement('i'));
    luz.appendChild(document.createElement('i'));
    hero.insertBefore(luz, hero.firstChild);
  }

  // Cartões: brilho que segue o ponteiro.
  if (!reduz && window.matchMedia('(pointer: fine)').matches) {
    $$('.card, .service, .stats li').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  // Atraso em sequência dentro de cada grupo (usa o .reveal que o main.js já aplica).
  function escalonar() {
    var contagem = new Map();
    $$('.reveal').forEach(function (el) {
      var pai = el.parentElement, n = contagem.get(pai) || 0;
      contagem.set(pai, n + 1);
      el.style.setProperty('--i', String(Math.min(n, 6)));
    });
  }
  escalonar();

  // Filtros do portfólio (JetSolutions): os cartões entram de novo ao filtrar.
  var grade = document.getElementById('grid');
  $$('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      if (!grade) return;
      grade.classList.remove('refiltrado');
      void grade.offsetWidth;
      grade.classList.add('refiltrado');
    });
  });

  // Troca de idioma (Portfólio): o conteúdo reaparece suave.
  var lang = document.getElementById('langBtn');
  var principal = document.querySelector('main');
  if (lang && principal) {
    lang.addEventListener('click', function () {
      principal.classList.remove('troca');
      void principal.offsetWidth;
      principal.classList.add('troca');
    });
  }

  if (!('IntersectionObserver' in window)) { $$('.sec').forEach(function (s) { s.classList.add('vis'); }); return; }

  // Seção visível (sublinhado do título) e link do menu da seção atual.
  var vis = new IntersectionObserver(function (es, ob) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); ob.unobserve(e.target); } });
  }, { threshold: 0.15 });
  $$('.sec').forEach(function (s) { vis.observe(s); });

  var links = $$('.nav__links a[href^="#"]').filter(function (a) { return !a.classList.contains('nav__cta'); });
  var secoes = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  var espiao = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      var alvo = links.filter(function (l) { return l.getAttribute('href') === '#' + e.target.id; })[0];
      if (alvo) alvo.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach(function (s) { espiao.observe(s); });

  // Números que contam até o valor quando aparecem (ex.: 10+, ~80).
  if (!reduz) {
    var nums = $$('.stats b, .hero__proof b').filter(function (b) { return !b.id && /^[~+]?\d+\+?$/.test(b.textContent.trim()); });
    var contar = new IntersectionObserver(function (es, ob) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        ob.unobserve(e.target);
        var txt = e.target.textContent.trim();
        var m = txt.match(/^([~+]?)(\d+)(\+?)$/);
        var alvo = parseInt(m[2], 10), ini = null;
        function quadro(t) {
          if (ini === null) ini = t;
          var p = Math.min(1, (t - ini) / 1200);
          e.target.textContent = m[1] + Math.round(alvo * (1 - Math.pow(1 - p, 3))) + m[3];
          if (p < 1) window.requestAnimationFrame(quadro);
        }
        window.requestAnimationFrame(quadro);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { contar.observe(n); });
  }
})();
