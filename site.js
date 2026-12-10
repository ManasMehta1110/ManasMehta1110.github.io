(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // email links: open the mail app AND copy the address, since many laptops have no mail app set up
  var toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast);
  var tt;
  document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var addr = a.getAttribute('href').slice(7).split('?')[0];
      function say(msg) { toast.innerHTML = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 3200); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(function () { say('<b>✓</b> Copied ' + addr + ', opening your mail app'); }, function () { say('Email: ' + addr); });
      } else say('Email: ' + addr);
    });
  });

  // fade sections in as they scroll into view
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // soft spotlight that follows the mouse on cards
  document.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // count numbers up when they appear: <span data-count="32.0" data-suf="%">
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var pre = el.getAttribute('data-pre') || '', suf = el.getAttribute('data-suf') || '';
    function fmt(v) { var s = v.toFixed(dec); return pre + s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + suf; }
    if (reduce) { el.textContent = fmt(end); return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(end * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var nums = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); io2.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io2.observe(n); });
  }

  // 100-dot grids, one dot per 1% of correct verdicts; data-lit dots turn gold (grounded)
  document.querySelectorAll('.waffle').forEach(function (box) {
    var lit = parseInt(box.getAttribute('data-lit') || '0', 10), html = '';
    for (var i = 0; i < 100; i++) html += '<i></i>';
    box.innerHTML = html;
    function light() {
      var dots = box.children;
      box.classList.add('shown');
      for (var j = 0; j < lit; j++) {
        if (reduce) dots[j].classList.add('on');
        else (function (d, t) { setTimeout(function () { d.classList.add('on'); }, t); })(dots[j], 500 + j * 35);
      }
    }
    if ('IntersectionObserver' in window) {
      var io3 = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { light(); io3.disconnect(); }
      }, { threshold: 0.3 });
      io3.observe(box);
    } else light();
  });
})();
