// December holiday decorations. Auto-enabled only in December.
// Preview any time with ?holiday=1 on the URL; force off with ?holiday=0.
(function () {
  var params = new URLSearchParams(window.location.search);
  var force = params.get('holiday');
  var isDecember = new Date().getMonth() === 11;
  if (force === '0' || (force !== '1' && !isDecember)) return;

  var SVG = {
    snowman:
      '<svg viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="50" cy="112" r="34" fill="#fff" stroke="#bcd6e6" stroke-width="3"/>' +
      '<circle cx="50" cy="66" r="25" fill="#fff" stroke="#bcd6e6" stroke-width="3"/>' +
      '<circle cx="50" cy="30" r="19" fill="#fff" stroke="#bcd6e6" stroke-width="3"/>' +
      '<path d="M26 70 L4 52 M24 66 L8 66 M74 70 L96 50 M76 66 L92 68" stroke="#6b4423" stroke-width="3.5" stroke-linecap="round"/>' +
      '<rect x="31" y="9" width="38" height="6" rx="2" fill="#222"/>' +
      '<rect x="37" y="-6" width="26" height="18" rx="3" fill="#222"/>' +
      '<rect x="37" y="4" width="26" height="4" fill="#d71920"/>' +
      '<circle cx="43" cy="27" r="2.4" fill="#222"/><circle cx="57" cy="27" r="2.4" fill="#222"/>' +
      '<path d="M50 32 L68 36 L50 39 Z" fill="#f08a1c"/>' +
      '<path d="M43 38 Q50 44 57 38" stroke="#222" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M31 47 Q50 58 69 47 L69 55 Q50 66 31 55 Z" fill="#d71920"/>' +
      '<path d="M60 56 L66 76 L74 74 L68 54 Z" fill="#b01218"/>' +
      '<circle cx="50" cy="84" r="3" fill="#222"/><circle cx="50" cy="100" r="3" fill="#222"/><circle cx="50" cy="116" r="3" fill="#222"/>' +
      '</svg>',
    reindeer:
      '<svg viewBox="0 0 140 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<g stroke="#5a3a1c" stroke-width="7" stroke-linecap="round">' +
      '<path d="M40 82 L38 112"/><path d="M56 84 L56 112"/><path d="M92 84 L92 112"/><path d="M106 82 L108 112"/></g>' +
      '<ellipse cx="74" cy="72" rx="42" ry="22" fill="#8b5a2b"/>' +
      '<ellipse cx="74" cy="80" rx="30" ry="10" fill="#c99a62"/>' +
      '<path d="M112 66 Q124 60 122 52" stroke="#8b5a2b" stroke-width="8" stroke-linecap="round" fill="none"/>' +
      '<path d="M34 62 Q26 40 38 30" stroke="#8b5a2b" stroke-width="14" stroke-linecap="round" fill="none"/>' +
      '<circle cx="34" cy="30" r="16" fill="#8b5a2b"/>' +
      '<ellipse cx="22" cy="36" rx="9" ry="7" fill="#c99a62"/>' +
      '<circle cx="14" cy="34" r="6" fill="#d71920"/>' +
      '<circle cx="12.5" cy="32" r="1.8" fill="#fff" opacity=".7"/>' +
      '<circle cx="34" cy="25" r="2.6" fill="#222"/>' +
      '<path d="M40 16 Q38 4 46 2 M44 10 Q52 8 54 14 M46 2 Q44 -4 40 -6" stroke="#5a3a1c" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M44 18 L52 10 L50 22 Z" fill="#8b5a2b"/>' +
      '<circle cx="62" cy="48" r="2" fill="none"/>' +
      '<path d="M46 50 Q60 60 78 52" stroke="#1b8a3c" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="54" cy="57" r="3.2" fill="#f2c230"/>' +
      '</svg>',
    gingerbread:
      '<svg viewBox="0 0 70 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M35 6 C24 6 20 14 22 22 C23 27 27 30 27 30 C20 29 10 26 6 32 C2 38 8 44 16 44 L28 42 C26 52 22 62 16 72 C12 80 22 84 28 78 L35 66 L42 78 C48 84 58 80 54 72 C48 62 44 52 42 42 L54 44 C62 44 68 38 64 32 C60 26 50 29 43 30 C43 30 47 27 48 22 C50 14 46 6 35 6 Z" fill="#c07a3a" stroke="#8a5224" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<circle cx="30" cy="17" r="2.2" fill="#fff"/><circle cx="40" cy="17" r="2.2" fill="#fff"/>' +
      '<path d="M29 23 Q35 28 41 23" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="35" cy="40" r="3" fill="#d71920"/><circle cx="35" cy="52" r="3" fill="#1b8a3c"/><circle cx="35" cy="63" r="3" fill="#d71920"/>' +
      '<path d="M10 38 L18 38 M52 38 L60 38 M22 76 L28 76 M42 76 L48 76" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>',
    penguin:
      '<svg viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="40" cy="62" rx="26" ry="32" fill="#1e2a33"/>' +
      '<ellipse cx="40" cy="68" rx="17" ry="24" fill="#fff"/>' +
      '<path d="M16 56 Q4 70 12 80 Q18 72 20 62 Z" fill="#1e2a33"/><path d="M64 56 Q76 70 68 80 Q62 72 60 62 Z" fill="#1e2a33"/>' +
      '<circle cx="32" cy="42" r="3" fill="#fff"/><circle cx="48" cy="42" r="3" fill="#fff"/>' +
      '<circle cx="32.5" cy="42.5" r="1.5" fill="#111"/><circle cx="47.5" cy="42.5" r="1.5" fill="#111"/>' +
      '<path d="M35 49 L45 49 L40 56 Z" fill="#f08a1c"/>' +
      '<path d="M26 38 Q40 -2 56 28 L58 34 Q40 26 26 38 Z" fill="#d71920"/>' +
      '<rect x="24" y="31" width="36" height="8" rx="4" fill="#fff"/>' +
      '<circle cx="58" cy="26" r="5" fill="#fff"/>' +
      '<path d="M28 92 L22 98 L36 98 Z M52 92 L58 98 L44 98 Z" fill="#f08a1c"/>' +
      '</svg>',
    tree:
      '<svg viewBox="0 0 80 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect x="34" y="88" width="12" height="18" rx="2" fill="#6b4423"/>' +
      '<path d="M40 22 L14 58 L26 58 L8 84 L72 84 L54 58 L66 58 Z" fill="#1b8a3c" stroke="#0f5c26" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M40 2 L44 13 L56 13 L46 20 L50 31 L40 24 L30 31 L34 20 L24 13 L36 13 Z" fill="#f2c230" stroke="#c99a10" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<circle cx="34" cy="50" r="3.5" fill="#d71920"/><circle cx="48" cy="44" r="3.5" fill="#fff"/>' +
      '<circle cx="24" cy="74" r="3.5" fill="#fff"/><circle cx="42" cy="70" r="3.5" fill="#d71920"/><circle cx="58" cy="76" r="3.5" fill="#f2c230"/>' +
      '</svg>'
  };

  function addChar(parent, kind, cls) {
    if (!parent) return;
    var el = document.createElement('div');
    el.className = 'xmas-char xmas-' + kind + ' ' + (cls || '');
    el.innerHTML = SVG[kind];
    parent.appendChild(el);
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.body.classList.add('xmas');

    // Top hero (home or inner page): snowman on the right, tree on the left
    var hero = document.querySelector('.hero, .page-hero');
    if (hero) {
      hero.classList.add('xmas-host');
      addChar(hero, 'snowman', 'xmas-bob');
      addChar(hero, 'tree', 'xmas-left');
    }

    // Call-to-action band: gingerbread man
    var cta = document.querySelector('.cta');
    if (cta) {
      cta.classList.add('xmas-host');
      addChar(cta, 'gingerbread', 'xmas-wiggle');
    }

    // Footer: reindeer trotting along the top edge, penguin at the far end
    var footer = document.querySelector('.site-footer');
    if (footer) {
      footer.classList.add('xmas-host');
      addChar(footer, 'reindeer', 'xmas-trot');
      addChar(footer, 'penguin', 'xmas-bob xmas-footer-penguin');
    }

    // Snowfall
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var layer = document.createElement('div');
    layer.className = 'xmas-snow';
    layer.setAttribute('aria-hidden', 'true');
    var count = reduce ? 0 : (window.innerWidth < 640 ? 18 : 38);
    for (var i = 0; i < count; i++) {
      var f = document.createElement('span');
      var size = 4 + Math.random() * 7;
      f.style.left = (Math.random() * 100) + '%';
      f.style.width = f.style.height = size + 'px';
      f.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);
      f.style.animationDuration = (9 + Math.random() * 12).toFixed(1) + 's';
      f.style.animationDelay = (-Math.random() * 20).toFixed(1) + 's';
      f.style.setProperty('--drift', (Math.random() * 80 - 40).toFixed(0) + 'px');
      layer.appendChild(f);
    }
    document.body.appendChild(layer);
  });
})();
