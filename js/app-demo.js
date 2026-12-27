/* "See your app": pick a business type, type a name, and use the app inside the phone.
   Text comes from app-demo.<lang>.js. No dependencies, no network: everything runs in the page.
   Without this script the section stays a plain list of business types. */
(function () {
  var X = window.APP_TEXT, box = document.querySelector('[data-demo]');
  if (!X || !box) return;

  var U = X.ui, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || box).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || box).querySelectorAll(s)); };
  var el = function (html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

  var kinds = $$('.types li').map(function (li) { return li.dataset.type; });
  var known = function (k) { return kinds.indexOf(k) > -1; };

  /* ---------- drawings ---------- */
  var line = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var ICON = {
    cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    bell: '<path d="M18 8.500a6 6 0 0 0-12 0c0 6.500-2.500 8.500-2.500 8.500h17S18 15 18 8.500"/><path d="M13.700 20.500a2 2 0 0 1-3.400 0"/>',
    bag: '<path d="M6 8h12l1 12.500H5z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',
    card: '<rect x="2.500" y="5" width="19" height="14" rx="2.500"/><path d="M2.500 10h19M6.500 15h4"/>',
    truck: '<path d="M2 6h12v10H2zM14 9.500h4l4 3.500v3h-8z"/><circle cx="6.500" cy="17.500" r="2"/><circle cx="17.500" cy="17.500" r="2"/>',
    box: '<path d="M12 3l8.500 4.500v9L12 21l-8.500-4.500v-9z"/><path d="M3.500 7.500L12 12l8.500-4.500M12 12v9"/>',
    chat: '<path d="M4 5h16v11.500H10L5.500 20v-3.500H4z"/>',
    doc: '<path d="M6 3h8.500L19 7.500V21H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    route: '<circle cx="6" cy="18.500" r="2.300"/><circle cx="18" cy="5.500" r="2.300"/><path d="M8.300 18.500H15a3.250 3.250 0 0 0 0-6.500H9a3.250 3.250 0 0 1 0-6.500h6.700"/>',
    grid: '<rect x="3" y="4" width="18" height="16" rx="2.500"/><path d="M3 9.500h18M3 14.800h18M10 9.500V20"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8.500 16v-4M13 16V8M17.500 16v-6"/>',
    spark: '<path d="M12 3.500l1.900 5.100 5.100 1.900-5.100 1.900L12 17.500l-1.900-5.100L5 10.500l5.100-1.900z"/><path d="M19 16.500v4M17 18.500h4"/>',
    wifi: '<path d="M3 9.500a13.500 13.500 0 0 1 18 0M6.200 13a8.800 8.800 0 0 1 11.600 0M9.400 16.400a4.200 4.200 0 0 1 5.200 0"/><path d="M12 19.700v.1"/>',
    cam: '<path d="M4 8h3.500l1.700-2.500h5.600L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.300"/>',
    again: '<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400"/><path d="M19.800 3.800v4.200h-4.200"/>',
    plus: '<path d="M12 6v12M6 12h12"/>', minus: '<path d="M6 12h12"/>'
  };
  var icon = function (k) { return line(ICON[k] || ICON.check); };
  var ART = {
    burger: '<path d="M8 22C8 14 15 9 24 9s16 5 16 13z" fill="#DE9B45"/><path d="M6.500 26.500c3 2.500 5-1.500 8.500 0s5.500 1.500 9 0 6-1.500 9 0 5.500 1.500 8.500 0" stroke="#5F9440" stroke-width="3.500" fill="none" stroke-linecap="round"/><rect x="7.500" y="30" width="33" height="5" rx="2.500" fill="#6B3A1E"/><path d="M8 36.500h32c0 3-2.200 5-5 5H13c-2.800 0-5-2-5-5z" fill="#DE9B45"/><g fill="#F7E6C4"><ellipse cx="18" cy="15" rx="1.600" ry="1"/><ellipse cx="25" cy="13" rx="1.600" ry="1"/><ellipse cx="31" cy="16.500" rx="1.600" ry="1"/></g>',
    salad: '<circle cx="17" cy="19" r="7" fill="#7FB04F"/><circle cx="29" cy="18" r="8" fill="#5F9440"/><circle cx="23" cy="16" r="5" fill="#9CC56B"/><circle cx="33" cy="22" r="4" fill="#D94F3D"/><circle cx="15" cy="23" r="3.500" fill="#D94F3D"/><path d="M6 24h36c0 10-7.500 17-18 17S6 34 6 24z" fill="#F2EBDD"/><path d="M6 24h36c0 2-.300 3.800-.900 5.500H6.900C6.300 27.800 6 26 6 24z" fill="#E3D8C3"/>',
    fries: '<g fill="#F0BE4B"><rect x="13" y="10" width="4.500" height="22" rx="1.200" transform="rotate(-7 15 21)"/><rect x="19" y="7" width="4.500" height="24" rx="1.200"/><rect x="25" y="8" width="4.500" height="24" rx="1.200" transform="rotate(4 27 20)"/><rect x="31" y="11" width="4.500" height="22" rx="1.200" transform="rotate(9 33 22)"/></g><path d="M10 22c4 4 24 4 28 0l-3 19H13z" fill="#C8412B"/><path d="M10 22c4 4 24 4 28 0l-.800 5c-5 3.500-21.400 3.500-26.400 0z" fill="#A83321"/>',
    drink: '<path d="M28 4l-4 9" stroke="#8A8172" stroke-width="2.500" stroke-linecap="round"/><path d="M12 13h24l-3 28.500H15z" fill="#F8EFD0"/><path d="M13 21h22l-2.200 20.500H15.200z" fill="#F0CF5E"/><circle cx="34" cy="13.500" r="6.500" fill="#F6DD7C"/><circle cx="34" cy="13.500" r="4.300" fill="#F0CF5E"/><path d="M34 9.500v8M30 13.500h8" stroke="#F8EFD0" stroke-width="1.300"/>',
    ice: '<path d="M12 12c4 3 20 3 24 0l3 25c0 3-2 5-5 5H14c-3 0-5-2-5-5z" fill="#CFE6F5"/><path d="M15 6h18l3 6c-4 3-20 3-24 0z" fill="#9CC9E6"/><g fill="#fff" stroke="#9CC9E6" stroke-width="1.300"><rect x="14" y="26" width="9" height="9" rx="2" transform="rotate(-8 18 30)"/><rect x="25" y="25" width="9" height="9" rx="2" transform="rotate(10 29 29)"/><rect x="19.500" y="17" width="8" height="8" rx="2" transform="rotate(4 23 21)"/></g>',
    bottle: '<g><rect x="9" y="17" width="9" height="24" rx="3" fill="#A9D3EE"/><rect x="19.500" y="17" width="9" height="24" rx="3" fill="#8CC2E5"/><rect x="30" y="17" width="9" height="24" rx="3" fill="#A9D3EE"/><path d="M11.500 17v-5h4v5zM22 17v-5h4v5zM32.500 17v-5h4v5z" fill="#CFE6F5"/><path d="M11 8.500h5V12h-5zM21.500 8.500h5V12h-5zM32 8.500h5V12h-5z" fill="#2F6FA8"/><rect x="7.500" y="24" width="33" height="8" rx="1.500" fill="#fff" opacity=".85"/></g>',
    crate: '<path d="M8 20l16-8 16 8v16l-16 8-16-8z" fill="#C99A62"/><path d="M8 20l16 8 16-8-16-8z" fill="#E0B982"/><path d="M24 28v16l16-8V20z" fill="#B3834B"/><g fill="#D94F3D"><ellipse cx="18" cy="19" rx="4" ry="2"/><ellipse cx="24" cy="16" rx="4" ry="2"/><ellipse cx="24" cy="22" rx="4" ry="2"/><ellipse cx="30" cy="19" rx="4" ry="2"/></g>',
    mug: '<path d="M33 18h3.500a6 6 0 0 1 0 12.500H33" fill="none" stroke="#C6B8A0" stroke-width="3.500"/><path d="M10 13h24v22a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="#EDE3D0"/><path d="M10 21h24v7H10z" fill="#B9793F"/><ellipse cx="22" cy="13" rx="12" ry="3" fill="#D8CAB0"/>',
    lamp: '<path d="M16 7h16l6 17H10z" fill="#F0C35A"/><path d="M16 7h16l1.500 4.300h-19z" fill="#DDA93B"/><path d="M24 24v14" stroke="#4A4238" stroke-width="3"/><path d="M15 41c0-2.500 4-3.500 9-3.500s9 1 9 3.500z" fill="#4A4238"/>',
    tote: '<path d="M17 18v-4a7 7 0 0 1 14 0v4" fill="none" stroke="#8A7F6B" stroke-width="2.800"/><path d="M9 17h30l2 25H7z" fill="#E6DAC2"/><circle cx="24" cy="29" r="5.500" fill="#B9793F"/>',
    plant: '<path d="M24 29C14 27 10 19 11 10c8 1 13 8 13 19z" fill="#5F9440"/><path d="M24 29c0-10 5-17 13-18 1 9-3 16-13 18z" fill="#7FB04F"/><path d="M24 29V20" stroke="#3F6B2B" stroke-width="2"/><path d="M14 28h20l-2.500 14h-15z" fill="#C2703D"/><path d="M13 27h22v4H13z" fill="#A95C2E"/>'
  };
  var art = function (k) { return '<svg class="m-art" viewBox="0 0 48 48" aria-hidden="true">' + ART[k] + '</svg>'; };

  /* ---------- state ---------- */
  var S = { type: box.dataset.demo || 'salon', name: '', color: '', feats: [], done: false, app: {} };

  /* a name that was cut in the middle of an emoji can't be put in a link */
  function whole(s) { return s.replace(/[\uD800-\uDFFF]/gu, ''); }

  /* a visitor can send what they built: ?app=salon&n=...&c=1&f=wa,pay reopens it */
  var q = new URLSearchParams(location.search);
  if (known(q.get('app'))) {
    S.type = q.get('app');
    S.name = whole((q.get('n') || '').slice(0, 40));
    var qc = X.colors[+q.get('c') - 1]; if (q.get('c') && qc) S.color = qc.v;
    S.feats = (q.get('f') || '').split(',').filter(function (id) { return X.features.some(function (f) { return f.id === id; }); });
  }

  var days = (function () {
    var out = [], d = new Date(), long = new Intl.DateTimeFormat(X.locale, { weekday: 'long' }), short = new Intl.DateTimeFormat(X.locale, { weekday: 'short' });
    while (out.length < 5) { d.setDate(d.getDate() + 1); if (d.getDay() !== 6) out.push({ n: d.getDate(), s: short.format(d).replace('יום ', ''), l: long.format(d) }); }
    return out;
  })();
  var SLOTS = ['09:00', '09:40', '10:30', '11:15', '12:00', '13:20', '15:00', '16:10', '17:30'], TAKEN = [1, 4, 7];

  function fresh(k) {
    var t = X.types[k];
    return {
      pill: 0, who: 0, day: 1, slot: 2, sorted: false, ans: t.right != null ? t.right : null,
      qty: (t.items || t.tiles || []).map(function (i) { return i[3]; }),
      off: (t.off || []).slice()
    };
  }
  function app() { return S.app[S.type] || (S.app[S.type] = fresh(S.type)); }
  /* what the text functions get */
  function view() {
    var t = X.types[S.type], a = app(), list = t.items || t.tiles || [];
    return {
      pill: t.pills && t.pills[a.pill], who: t.who && t.who[a.who][1], day: days[a.day].l, slot: SLOTS[a.slot],
      count: a.qty.reduce(function (n, x) { return n + x; }, 0),
      total: list.reduce(function (n, x, i) { return n + (x[1] || 0) * a.qty[i]; }, 0),
      offCount: a.off.length, ok: t.right === undefined || a.ans === t.right /* only the course asks a question */
    };
  }

  /* ---------- screens: one function per business type ---------- */
  var sec = function (t) { return '<div class="m-sec">' + t + '</div>'; };
  var pick = function (k, v, on, html, cls, extra) { return '<button type="button" class="' + cls + (on ? ' on' : '') + '" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + !!on + '"' + (extra || '') + '>' + html + '</button>'; };
  var group = function (cls, name) { return '<div class="' + cls + '" role="group" aria-label="' + name + '">'; };
  var pills = function (t, a) { return sec(t.pillsT) + group('m-pills', t.pillsT) + t.pills.map(function (p, i) { return pick('pill', i, i === a.pill, p, 'm-pill'); }).join('') + '</div>'; };
  var stepper = function (i, n, name) {
    var b = ['<button type="button" data-k="inc" data-v="' + i + '" aria-label="' + U.plus + ', ' + name + ', ' + n + '">' + icon('plus') + '</button>', '<b>' + n + '</b>',
      '<button type="button" data-k="dec" data-v="' + i + '" aria-label="' + U.less + ', ' + name + ', ' + n + '"' + (n ? '' : ' disabled') + '>' + icon('minus') + '</button>'];
    if (document.documentElement.dir === 'ltr') b.reverse(); /* English apps put the minus first */
    return '<div class="m-step">' + b.join('') + '</div>';
  };
  var SCREEN = {
    salon: function (t, a) {
      return '<div class="m-days">' + days.map(function (d, i) { return pick('day', i, i === a.day, '<small aria-hidden="true">' + d.s + '</small><span class="sr">' + d.l + ' </span><b>' + d.n + '</b>', 'm-day'); }).join('') + '</div>' +
        pills(t, a) + sec(t.whoT) + group('m-pills', t.whoT) + t.who.map(function (w, i) { return pick('who', i, i === a.who, w[0], 'm-pill'); }).join('') + '</div>' + sec(t.slotsT) + group('m-slots', t.slotsT) + SLOTS.map(function (s, i) {
          return TAKEN.indexOf(i) > -1 ? '<span class="m-slot no"><s>' + s + '</s><i class="sr">' + U.taken + '</i></span>' : pick('slot', i, i === a.slot, s, 'm-slot');
        }).join('') + '</div>';
    },
    food: function (t, a) {
      return '<div class="m-list">' + t.items.map(function (it, i) {
        return '<div class="m-item"><span class="m-pic">' + art(it[2]) + '</span><div><b>' + it[0] + '</b><small>' + X.money(it[1]) + '</small></div>' + stepper(i, a.qty[i], it[0]) + '</div>';
      }).join('') + '</div>';
    },
    dist: function (t, a) {
      return '<div class="m-note"><span>' + icon('check') + '</span><div><b>' + t.note[0] + '</b><small>' + t.note[1] + '</small></div></div><div class="m-list">' + t.items.map(function (it, i) {
        return '<div class="m-item"><span class="m-pic">' + art(it[2]) + '</span><div><b>' + it[0] + '</b><small class="m-ok">' + t.stock + '</small></div>' + stepper(i, a.qty[i], it[0]) + '</div>';
      }).join('') + '</div>';
    },
    shop: function (t, a) {
      return '<div class="m-tiles">' + t.tiles.map(function (it, i) {
        var n = a.qty[i];
        return '<div class="m-tile' + (n ? ' has' : '') + '">' + art(it[2]) + '<b>' + it[0] + '</b><small>' + X.money(it[1]) + '</small>' +
          '<button type="button" class="m-add" data-k="cart" data-v="' + i + '" aria-pressed="' + !!n + '" aria-label="' + it[0] + '">' + icon(n ? 'check' : 'plus') + '</button></div>';
      }).join('') + '</div>';
    },
    service: function (t, a) {
      return pills(t, a) + sec(t.field[0]) + '<div class="m-field tall">' + t.field[1] + '</div><div class="m-photo"><svg viewBox="0 0 120 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="64" fill="#DCE3E6"/><path d="M0 46h120v18H0z" fill="#B9C4C9"/><path d="M46 46V30a14 14 0 0 1 28 0v3" fill="none" stroke="#7E8C93" stroke-width="7" stroke-linecap="round"/><rect x="40" y="43" width="14" height="6" rx="2" fill="#6A777D"/><path d="M74 39c2.500 3.500 3.500 5.200 3.500 6.800a3.500 3.500 0 0 1-7 0c0-1.600 1-3.300 3.500-6.800z" fill="#3B8FC4"/></svg><span>' + icon('cam') + t.photo + '</span></div>' + sec(t.field2[0]) + '<div class="m-field">' + t.field2[1] + '</div>';
    },
    move: function (t, a) {
      var order = a.sorted ? t.order : t.stops.map(function (_, i) { return i; });
      var P = [[250, 40], [150, 70], [226, 118], [318, 72], [112, 122]], at = [58, 150];
      var pts = order.map(function (i) { return P[i]; });
      return '<div class="m-map"><svg viewBox="0 0 390 176" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="390" height="176" fill="#EEF1F0"/><path d="M0 0h52L36 90 0 176z" fill="#D3E4F2"/><g fill="none" stroke="#fff" stroke-width="7"><path d="M70 0 54 176M0 96l390-40M130 0l40 176M300 0l-44 176M40 150l350-10M200 0l190 110"/></g>' +
        '<path class="m-path" d="M' + [at].concat(pts).map(function (p) { return p.join(' '); }).join('L') + '"/><circle cx="' + at[0] + '" cy="' + at[1] + '" r="8" fill="#1C1915" stroke="#fff" stroke-width="2.500"/>' +
        pts.map(function (p, n) { return '<g class="m-pin"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="13"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '">' + (n + 1) + '</text></g>'; }).join('') + '</svg></div>' +
        '<ol class="m-stops">' + order.map(function (i, n) { return '<li' + (a.sorted && t.order[n] !== n ? ' class="mv"' : '') + '><b>' + (n + 1) + '</b>' + t.stops[i] + '</li>'; }).join('') + '</ol>';
    },
    shift: function (t, a) {
      return '<div class="m-grid"><span></span>' + t.shifts.map(function (s) { return '<small>' + s + '</small>'; }).join('') + t.days.map(function (d, r) {
        return '<b>' + d + '</b>' + t.shifts.map(function (s, c) {
          var id = r + '-' + c, off = a.off.indexOf(id) > -1;
          return '<button type="button" class="m-cell' + (off ? ' off' : '') + '" data-k="cell" data-v="' + id + '" aria-pressed="' + off + '" aria-label="' + d + ' ' + s + ': ' + t.legend[off ? 1 : 0] + '">' + (off ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>' : icon('check')) + '</button>';
        }).join('');
      }).join('') + '</div><div class="m-legend"><span><i></i>' + t.legend[0] + '</span><span><i class="off"></i>' + t.legend[1] + '</span></div>';
    },
    course: function (t, a) {
      return '<div class="m-prog"><i style="width:35%"></i></div>' + sec(t.quizT) + '<div class="m-quiz">' + t.quiz + '</div><div class="m-answers">' + t.answers.map(function (x, i) {
        var cls = 'm-answer' + (S.done && i === t.right ? ' right' : S.done && i === a.ans ? ' wrong' : '');
        return pick('ans', i, i === a.ans, '<i></i>' + x, cls);
      }).join('') + '</div>';
    },
    idea: function (t) {
      return '<div class="m-idea"><svg viewBox="0 0 200 150" aria-hidden="true"><g fill="none" stroke="var(--a)" stroke-width="2" stroke-dasharray="5 6" opacity=".45"><rect x="14" y="16" width="78" height="54" rx="12"/><rect x="14" y="82" width="78" height="54" rx="12"/><rect x="108" y="16" width="78" height="120" rx="12"/></g><path d="M147 52l7.500 18.500L173 78l-18.500 7.500L147 104l-7.500-18.500L121 78l18.500-7.500z" fill="var(--a)"/><rect x="28" y="36" width="50" height="6" rx="3" fill="var(--a)" opacity=".5"/><rect x="42" y="48" width="36" height="6" rx="3" fill="var(--a)" opacity=".25"/><circle cx="53" cy="109" r="13" fill="var(--a)" opacity=".2"/></svg><b>' + t.hero[0] + '</b><p>' + t.hero[1] + '</p></div>' + sec(t.field[0]) + '<div class="m-field">' + t.field[1] + '</div>';
    }
  };

  /* ---------- build the interface around the static list ---------- */
  var list = $('.types'), grid = $('.try-grid'), lock = box.hasAttribute('data-lock');
  box.classList.add('on');
  var labels = {};
  $$('li', list).forEach(function (li) {
    var k = li.dataset.type, h = $('h3', li), p = $('p', li);
    labels[k] = { n: h.textContent.trim(), d: p.textContent.trim() };
    h.hidden = p.hidden = true; /* stays in the page for search engines */
    li.setAttribute('role', 'presentation'); /* the list becomes a radio group */
    li.appendChild(el('<label><input type="radio" name="d-type" value="' + k + '" id="d-type-' + k + '"><span></span></label>'));
    $('label span', li).textContent = labels[k].n;
  });
  list.setAttribute('role', 'radiogroup');
  list.setAttribute('aria-label', U.pick);
  if (lock) list.hidden = true;

  $('.try-pick').appendChild(el('<p class="try-desc"></p>'));
  $('.try-pick').appendChild(el('<label class="try-name"><span>' + U.name + '</span><input id="d-name" type="text" maxlength="40" autocomplete="organization" enterkeyhint="done" ></label>'));
  grid.appendChild(el('<div class="try-stage"><div class="iphone" role="group" aria-label="' + U.phone + '" data-nosnippet><div class="ip-screen"><div class="ip-in"><div class="m"><div class="m-top"><div class="m-status" aria-hidden="true"><span>9:41</span><i class="a-batt"></i></div><div class="m-brand"><span class="m-icon" aria-hidden="true"></span><div><b class="m-name"></b><small class="m-sub"></small></div></div></div><div class="m-body"></div><div class="m-foot"><button type="button" class="m-go" data-k="go"></button></div><div class="m-done"></div></div></div><span class="ip-island"></span><span class="ip-home"></span></div></div><div class="wire" aria-hidden="true"><i></i></div></div>'));
  grid.appendChild(el('<div class="board" role="group" aria-label="' + U.board + '" data-nosnippet><div class="board-bar"><span class="board-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="board-t"><b class="m-name"></b><span>' + U.board + '</span></span></div><dl class="kpis"></dl><div class="board-in"><ol class="feed-room" aria-hidden="true"></ol><ol class="feed"></ol><p class="board-hint">' + U.hint + '</p></div></div>'));
  grid.appendChild(el('<div class="try-more"><fieldset class="try-colors"><legend>' + U.color + '</legend>' + X.colors.map(function (c, i) { return '<label style="--c:' + c.v + '"><input type="radio" name="d-color" value="' + c.v + '" id="d-color-' + i + '"><span class="sr">' + c.n + '</span></label>'; }).join('') + '</fieldset>' +
    '<fieldset class="try-feats"><legend>' + U.more + '</legend>' + X.features.map(function (f) { return '<label><input type="checkbox" value="' + f.id + '" id="d-feat-' + f.id + '"><span>' + f.n + '</span></label>'; }).join('') + '</fieldset></div>'));
  grid.appendChild(el('<div class="wa" data-nosnippet><p class="wa-t">' + U.msg + '</p><p class="wa-b"></p><div class="wa-acts"><a class="btn btn-ink wa-go" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>' + U.send + '<span class="sr"> ' + U.newTab + '</span></a><button type="button" class="btn btn-line wa-share">' + U.share + '</button></div><p class="wa-n">' + U.after + '</p></div>'));

  /* on a phone the colors stand above the name, so the app they paint is in view */
  var small = matchMedia('(max-width: 58.75em)'), stacked = matchMedia('(max-width: 73.75em)'); /* in em, like the stylesheet. stacked: the board stands below the phone */
  function place() { var c = $('.try-colors'); if (small.matches) $('.try-pick').insertBefore(c, $('.try-name')); else $('.try-more').insertBefore(c, $('.try-feats')); }
  place(); if (small.addEventListener) small.addEventListener('change', place);

  var m = $('.m'), body = $('.m-body'), foot = $('.m-foot'), go = $('.m-go'), done = $('.m-done'), feed = $('.feed'), kpis = $('.kpis'), hint = $('.board-hint'), nameIn = $('#d-name'), share = $('.wa-share');
  var say = grid.appendChild(el('<p class="sr" role="status"></p>')); /* the only place that is read aloud by itself: one short message for each action */

  /* ---------- drawing ---------- */
  function names() {
    var n = S.name.trim() || X.types[S.type].name;
    $$('.m-name').forEach(function (e) { e.textContent = n; e.classList.toggle('long', n.length > 17); });
    nameIn.classList.toggle('long', nameIn.value.length > 17);
    $('.m-icon').textContent = Array.from(n.replace(/^["'״׳]+/, ''))[0] || '';
  }
  function paint() {
    var t = X.types[S.type], v = view();
    m.classList.remove('swap'); /* the entrance belongs to a new type of business only. Left on, it would play again at every tap */
    body.innerHTML = SCREEN[S.type](t, app());
    go.textContent = t.go(v, X.money);
    go.disabled = (t.items || t.tiles) ? !v.count : false;
    hint.textContent = U.hint.split('{b}').join(go.textContent.split(' · ')[0]);
  }
  function accent() {
    var c = S.color || X.types[S.type].color;
    box.style.setProperty('--a', c);
    $$('[name=d-color]').forEach(function (i) { i.checked = i.value === c; });
  }
  function kpi(after, wait) {
    var t = X.types[S.type], v = view();
    kpis.innerHTML = t.kpi.map(function (k) { return '<div><dt>' + k[0] + '</dt><dd></dd></div>'; }).join('');
    $$('dd', kpis).forEach(function (dd, i) {
      var k = t.kpi[i], add = k[2] === 'total' ? v.total : k[2] === '-count' ? -v.count : k[2], to = after ? k[1] + add : k[1];
      var show = function (n) { dd.textContent = k[3] === 'money' ? X.money(n) : n.toLocaleString(X.locale); };
      if (!after || !add || reduce) { show(to); if (after && add) dd.className = 'up'; return; }
      show(k[1]);
      setTimeout(function () {
        if (!dd.isConnected) return;
        dd.className = 'up';
        var t0 = performance.now();
        (function step(now) {
          var p = Math.min(1, (now - t0) / 600); p = 1 - Math.pow(1 - p, 3);
          show(Math.round(k[1] + add * p));
          if (p < 1 && dd.isConnected) requestAnimationFrame(step);
        })(t0);
      }, 500 + (wait || 0) + i * 180);
    });
  }
  function message() {
    var text = X.message({ name: S.name.trim(), type: labels[S.type].n, features: X.features.filter(function (f) { return S.feats.indexOf(f.id) > -1; }).map(function (f) { return f.n; }) });
    var c = document.querySelector('link[rel=canonical]'), u = new URL(c ? c.href : location.href.split(/[?#]/)[0]);
    u.searchParams.set('app', S.type);
    if (S.name.trim()) u.searchParams.set('n', S.name.trim());
    if (S.color) u.searchParams.set('c', X.colors.map(function (x) { return x.v; }).indexOf(S.color) + 1);
    if (S.feats.length) u.searchParams.set('f', S.feats.join(','));
    u.hash = 'try';
    link = u.href.replace(/%2C/g, ',');
    $('.wa-b').textContent = text;
    $('.wa-go').href = 'https://wa.me/' + X.phone + '?text=' + encodeURIComponent(text + '\n' + link);
    carry();
  }
  /* what was built here follows the visitor down the page: the last headline and its button use the same name and message */
  var link = '', last = document.querySelector('[data-biz]'), lastHtml = last && (last.plain || last.innerHTML), lastGo = document.querySelector('[data-biz-go]'), lastHref = lastGo && lastGo.href;
  var navs = $$('.nav-cta, .menu-foot .btn-gold', document).map(function (a) { return { a: a, href: a.href }; }); /* and so do the menu's buttons */
  function carry() {
    var n = S.name.trim();
    if (last) {
      if (n) { last.textContent = last.dataset.biz.split('%s').join(n); last.appendChild(el('<i class="dot">.</i>')); last.classList.remove('wait'); }
      else last.innerHTML = lastHtml;
    }
    var mine = n || S.feats.length ? $('.wa-go').href : '';
    if (lastGo) lastGo.href = mine || lastHref;
    navs.forEach(function (x) { x.a.href = mine || x.href; });
  }

  /* ---------- the action: the customer taps, the owner's board fills up ---------- */
  var timers = [];
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function rest() {
    clear(); S.done = false; box.classList.remove('sent'); go.classList.remove('tap');
    done.innerHTML = ''; feed.innerHTML = ''; feed.removeAttribute('tabindex'); feed.removeAttribute('aria-label'); hint.hidden = false; say.textContent = '';
    body.inert = foot.inert = false; room();
  }
  /* an unseen copy of the rows that will come holds their place in the board, so nothing under it moves while they arrive */
  function room() { var o = $('.feed-room'); o.innerHTML = ''; events().forEach(function (e) { o.appendChild(row(e)); }); }
  function send(wait) {
    if (S.done) return;
    var t = X.types[S.type], v = view(), d = t.done(v, X.money);
    S.done = true; app().sorted = true; paint();
    done.innerHTML = '<span class="m-check' + (v.ok ? '' : ' no') + '">' + icon(v.ok ? 'check' : 'again') + '</span><b></b><p></p>' + (t.track ? '<ol class="m-track">' + t.track.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' : '') + '<button type="button" class="m-back" data-k="back">' + U.back + '</button>';
    $('b', done).textContent = d[0]; $('p', done).textContent = d[1];
    box.classList.add('sent'); hint.hidden = true; kpi(true, wait);
    body.inert = !!$('button', body); foot.inert = true; /* the sheet covers them. A list with no buttons can still be read */
    if (touched) say.textContent = d[0] + (/[.!?]$/.test(d[0]) ? ' ' : '. ') + d[1] + ' ' + U.board + ': ' + events().map(function (e) { return e[1]; }).join(', ') + '.';
    feed.innerHTML = ''; room();
    events().forEach(function (e, i) { timers.push(setTimeout(function () { reveal(feed.appendChild(row(e))); }, reduce ? 0 : 450 + (wait || 0) + i * 420)); });
  }
  /* on a wide window the list scrolls inside the board: keep the newest row in view, and let the keyboard scroll it too */
  function reveal(li) {
    var end = li.offsetTop + li.offsetHeight, top = end > feed.scrollTop + feed.clientHeight ? end - feed.clientHeight : li.offsetTop < feed.scrollTop ? li.offsetTop : null;
    if (top !== null) feed.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    if (feed.scrollHeight > feed.clientHeight + 1) { feed.tabIndex = 0; feed.setAttribute('aria-label', U.board); } else feed.removeAttribute('tabindex');
  }
  function events() {
    return X.types[S.type].events(view(), X.money).concat(X.features.filter(function (f) { return S.feats.indexOf(f.id) > -1; }).map(function (f) { return [f.i, f.t, f.d]; }));
  }
  function row(e) {
    var li = el('<li><span class="feed-i">' + icon(e[0]) + '</span><div><b></b><small></small></div><time>' + U.now + '</time></li>');
    $('b', li).textContent = li.dataset.t = e[1]; $('small', li).textContent = e[2];
    return li;
  }
  /* an extra was ticked after the demo ran: its row is added or taken away, and the rest stays where it is */
  function extras() {
    clear(); room();
    var want = events(), titles = want.map(function (e) { return e[1]; }), have = [], fresh = [];
    $$('li', feed).forEach(function (li) { if (titles.indexOf(li.dataset.t) < 0) feed.removeChild(li); else have.push(li.dataset.t); });
    want.forEach(function (e, i) { if (have.indexOf(e[1]) < 0) { reveal(feed.insertBefore(row(e), feed.children[i] || null)); fresh.push(e[1]); } });
    say.textContent = fresh.join(', ');
  }

  function setType(k, quiet) {
    S.type = k; rest(); app().sorted = false;
    $$('[name=d-type]').forEach(function (i) {
      i.checked = i.value === k;
      if (!i.checked || list.scrollWidth <= list.clientWidth) return; /* the row of types scrolls on a phone: keep the chosen one in the middle */
      var r = i.closest('li').getBoundingClientRect(), R = list.getBoundingClientRect();
      list.scrollBy({ left: r.left + r.width / 2 - R.left - R.width / 2, behavior: quiet || reduce ? 'auto' : 'smooth' });
    });
    $('.try-desc').textContent = labels[k].d;
    $('.m-sub').textContent = X.types[k].sub; nameIn.placeholder = X.types[k].ph;
    names(); accent(); paint(); kpi(false); message();
    if (!quiet && !reduce) { void m.offsetWidth; m.classList.add('swap'); }
  }

  /* ---------- events ---------- */
  var touched = false;
  function touch() { touched = true; } /* the results are read out only from here on, so the opening demo stays quiet */
  ['click', 'input', 'keydown'].forEach(function (e) { box.addEventListener(e, touch, true); }); /* not pointerdown: every swipe over the section would count */
  document.addEventListener('click', function (e) { /* links elsewhere on the page that open a business type here */
    var a = e.target.closest('[data-app]');
    if (a && known(a.dataset.app)) { touch(); setType(a.dataset.app); }
  });
  share.addEventListener('click', function () {
    var data = { title: document.title, text: X.shareText(S.name.trim()), url: link };
    var ok = function () { share.textContent = say.textContent = U.copied; setTimeout(function () { share.textContent = U.share; say.textContent = ''; }, 2400); };
    var ask = function () { prompt(U.copy, link); }, copy = function () { if (navigator.clipboard) navigator.clipboard.writeText(link).then(ok, ask); else ask(); };
    if (navigator.share) navigator.share(data).catch(function (e) { if (!/Abort|State/.test(e.name)) copy(); }); /* closed by the visitor, or already open: nothing to do. Refused by the browser: copy instead */
    else copy();
  });
  box.addEventListener('change', function (e) {
    var i = e.target;
    if (i.name === 'd-type') setType(i.value);
    if (i.name === 'd-color') { S.color = i.value; accent(); message(); }
    if (i.type === 'checkbox') { S.feats = $$('.try-feats input:checked').map(function (x) { return x.value; }); message(); if (S.done) { var y = i.getBoundingClientRect().top; extras(); scrollBy({ top: i.getBoundingClientRect().top - y, behavior: 'instant' }); } }
  });
  nameIn.addEventListener('input', function () { S.name = whole(nameIn.value); names(); message(); });
  nameIn.addEventListener('keydown', function (e) { if (e.key === 'Enter' && matchMedia('(pointer: coarse)').matches) nameIn.blur(); }); /* closes a phone's keyboard */
  m.addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return;
    var k = b.dataset.k, v = b.dataset.v, a = app(), t = X.types[S.type];
    if (k === 'go') {
      var board = $('.board'), under = stacked.matches && board.getBoundingClientRect().bottom > innerHeight;
      send(under ? 950 : 0); $('.m-back').focus({ preventScroll: true });
      if (under) timers.push(setTimeout(function () { board.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }, 650));
      return;
    }
    if (k === 'back') { rest(); a.sorted = false; paint(); kpi(false); go.focus({ preventScroll: true }); return; }
    if (S.done) return;
    if (k === 'pill' || k === 'who' || k === 'day' || k === 'slot' || k === 'ans') a[k] = +v;
    if (k === 'inc') a.qty[v] = Math.min(99, a.qty[v] + (t.step || 1));
    if (k === 'dec') a.qty[v] = Math.max(0, a.qty[v] - (t.step || 1));
    if (k === 'cart') a.qty[v] = a.qty[v] ? 0 : 1;
    if (k === 'cell') { var i = a.off.indexOf(v); if (i > -1) a.off.splice(i, 1); else a.off.push(v); }
    paint();
    var again = $('[data-k="' + k + '"][data-v="' + v + '"]', body); /* repainting drops focus: put it back */
    if (again) (again.disabled ? $('[data-k="inc"][data-v="' + v + '"]', body) : again).focus({ preventScroll: true });
  });

  /* ---------- start ---------- */
  nameIn.value = S.name;
  $$('.try-feats input').forEach(function (i) { i.checked = S.feats.indexOf(i.value) > -1; });
  setType(S.type, true);
  /* the back button, or a tab the phone had closed: the browser refills the fields after this script has run, so read them again */
  addEventListener('pageshow', function () {
    var r = $('[name=d-type]:checked'), t = r ? r.value : S.type, c = $('[name=d-color]:checked'), f = $$('.try-feats input:checked').map(function (x) { return x.value; });
    if (t === S.type && nameIn.value === S.name && f.join() === S.feats.join() && (!c || c.value === (S.color || X.types[t].color))) return;
    S.name = whole(nameIn.value); S.feats = f; S.color = c && c.value !== X.types[t].color ? c.value : '';
    setType(t, true);
  });

  /* the first time it is on screen it plays itself once, unless the visitor got there first.
     Only for someone who scrolls with a mouse or a finger: a screen reader may be in the middle of reading the phone */
  if (!reduce && 'IntersectionObserver' in window) {
    var hand = false, seen = false, played = false;
    var play = function () {
      if (played || !hand || !seen) return;
      played = true; io.disconnect(); if (touched) return;
      timers.push(setTimeout(function () { if (!touched) { go.classList.add('tap'); timers.push(setTimeout(function () { go.classList.remove('tap'); if (!touched) send(); }, 420)); } }, 1600));
    };
    var io = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; play(); }, { threshold: 0.6 });
    var signs = ['wheel', 'touchstart', 'pointermove'], move = function (e) {
      if (e.type === 'pointermove' && !e.movementX && !e.movementY) return; /* Chrome sends an empty one by itself after loading */
      hand = true; signs.forEach(function (n) { removeEventListener(n, move); }); play();
    };
    signs.forEach(function (n) { addEventListener(n, move, { passive: true }); });
    io.observe($(stacked.matches ? '.board' : '.iphone'));
  }
})();
