/* Lauriell's Catering — preview. Classic script (works from file://), no libraries. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var WA = 'https://wa.me/12428070757';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function wa(text) { return WA + '?text=' + encodeURIComponent(text); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function list(items) {
    if (items.length < 2) return items.join('');
    return items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
  }

  var vw = window.innerWidth, vh = window.innerHeight;

  /* ---------- WhatsApp links carry a written first line ---------- */
  $$('[data-wa]').forEach(function (a) {
    a.href = wa(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- Videos load only when they are about to play ---------- */
  function play(v) {
    if (!v) return;
    if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src;
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  function pause(v) { if (v && !v.paused) v.pause(); }

  /* ---------- The name fitted to the width, letters staggered ---------- */
  $$('.hero-word .ch, .foot-name .ch').forEach(function (ch) {
    var i = Array.prototype.indexOf.call(ch.parentNode.children, ch);
    ch.style.setProperty('--d', String(i * 55));
  });
  // measure the letters' own inline box (offsetWidth ignores the 3D transforms), then scale to the room
  function fit(el, avail) {
    var inner = el && $('.tilt', el);
    if (!inner || avail <= 0) return;
    el.style.fontSize = '100px';
    var w = inner.offsetWidth;
    if (w > 0) el.style.fontSize = (100 * avail / w * 0.995).toFixed(2) + 'px';
  }
  var heroWord = $('#heroWord'), wordWrap = $('#heroWordWrap'), footName = $('#footName'), foot = $('#foot');
  var truckW = 0, barH = 68;
  function fitAll() {
    if (heroWord && wordWrap) fit(heroWord, wordWrap.clientWidth);
    if (footName && foot) {
      var cs = getComputedStyle(foot);
      fit(footName, foot.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
    }
    var tm = $('#truckMove');
    truckW = tm ? tm.offsetWidth : 0;
    var b = $('#bar');
    barH = b ? b.offsetHeight : 68;
  }
  fitAll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);

  /* ---------- Bar ---------- */
  var bar = $('#bar'), menuBtn = $('#menuBtn'), hero = $('#top');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = bar.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('#links a').forEach(function (a) {
      a.addEventListener('click', function () { bar.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* ---------- Hero: phones get her brunch clip, the ask line writes the message ---------- */
  var heroVideo = $('#heroVideo');
  if (window.matchMedia('(max-width: 700px) and (orientation: portrait)').matches && heroVideo) {
    hero.classList.add('has-video');
    play(heroVideo);
  }
  var OCC = {
    brunch: { name: 'Brunch or birthday', title: 'A brunch for {n} guests', ask: 'a brunch for {n} guests',
      dishes: ['Mimosas', 'Fruit platter', 'Pancake stacks', 'Scrambled eggs', 'Grits', 'Yogurt parfaits', 'Chicken wings', 'Bacon and sausage', 'Cupcakes'],
      pick: [0, 1, 2, 6] },
    lunch: { name: 'Boxed lunches', title: 'Boxed lunches for {n}', ask: 'boxed lunches for {n} people',
      dishes: ['Whole snapper', 'Baked chicken', 'Barbecue chicken', 'Fried fish', 'Peas ’n’ rice', 'Baked macaroni', 'Fried plantain', 'Coleslaw', 'Beets', 'Mixed vegetables', 'Corn'],
      pick: [1, 4, 5, 6] },
    trays: { name: 'Party trays', title: 'Party trays for {n} guests', ask: 'party trays for {n} guests',
      dishes: ['Sliders', 'Salmon bagels', 'Cheese bagels', 'Fruit platters', 'Charcuterie board', 'Chicken wings'],
      pick: [0, 1, 3] },
    plated: { name: 'Plated dinner', title: 'A plated dinner for {n}', ask: 'a plated dinner for {n} guests',
      dishes: ['Smoked salmon salad', 'Whole snapper', 'Baked chicken', 'Peas ’n’ rice', 'Baked macaroni', 'Fried plantain'],
      pick: [0, 2, 3] },
    truck: { name: 'The food truck', title: 'The food truck for {n}', ask: 'the food truck for about {n} guests',
      dishes: ['Fish burger and fries', 'Sliders and fries', 'Angus beef burger', 'Fish fingers and fries', 'Ribs and fries'],
      prices: [16, 13, 16, 18, 16],
      pick: [0, 1, 4] }
  };
  function fill(t, n) { return t.replace('{n}', n); }

  var ask = $('#ask'), askOcc = $('#askOcc'), askGuests = $('#askGuests'), askText = $('#askText');
  function askMessage() {
    return 'Hi Lauriell! I\'m planning ' + fill(OCC[askOcc.value].ask, askGuests.value) + '. Could you send me a price?';
  }
  // a select is as wide as its longest option; size each to the words it shows now
  function sizeSelect(sel) {
    var cs = getComputedStyle(sel), m = document.createElement('span');
    m.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;left:-9999px;top:0';
    m.style.fontFamily = cs.fontFamily; m.style.fontSize = cs.fontSize; m.style.fontWeight = cs.fontWeight;
    m.style.letterSpacing = cs.letterSpacing;
    m.textContent = sel.options[sel.selectedIndex].text;
    document.body.appendChild(m);
    sel.style.width = Math.ceil(m.offsetWidth + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2) + 'px';
    document.body.removeChild(m);
  }
  function sizeAsk() { if (askOcc) { sizeSelect(askOcc); sizeSelect(askGuests); } }
  if (ask) {
    var syncAsk = function () { askText.value = askMessage(); sizeAsk(); };
    askOcc.addEventListener('change', function () { syncAsk(); setOccasion(askOcc.value, true); });
    askGuests.addEventListener('change', function () { syncAsk(); setGuests(parseInt(askGuests.value, 10)); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeAsk);
    ask.addEventListener('submit', function (e) {
      e.preventDefault();
      window.open(wa(askMessage()), '_blank', 'noopener');
    });
    syncAsk();
  }

  /* ---------- Planner: choices write the menu card and the message ---------- */
  var state = { occ: 'brunch', guests: 25, picked: {} };
  Object.keys(OCC).forEach(function (k) {
    state.picked[k] = {};
    OCC[k].pick.forEach(function (i) { state.picked[k][i] = true; });
  });
  var dishChips = $('#dishChips'), guestsRange = $('#guests'), guestsNum = $('#guestsNum');
  var card = $('#card'), cardTitle = $('#cardTitle'), cardWhen = $('#cardWhen'), cardDishes = $('#cardDishes'), cardWhere = $('#cardWhere');
  var whenIn = $('#when'), whereIn = $('#where'), whoIn = $('#who'), send = $('#sendPlan');

  function renderChips() {
    var o = OCC[state.occ];
    dishChips.innerHTML = '';
    o.dishes.forEach(function (d, i) {
      var lab = document.createElement('label');
      lab.className = 'chip';
      var inp = document.createElement('input');
      inp.type = 'checkbox'; inp.value = String(i); inp.checked = !!state.picked[state.occ][i];
      var sp = document.createElement('span');
      sp.textContent = d;
      if (o.prices) { var sm = document.createElement('small'); sm.textContent = '$' + o.prices[i]; sp.appendChild(sm); }
      lab.appendChild(inp); lab.appendChild(sp);
      dishChips.appendChild(lab);
      inp.addEventListener('change', function () {
        state.picked[state.occ][i] = inp.checked;
        renderCard(false);
      });
    });
  }
  function chosen() {
    var o = OCC[state.occ], out = [];
    o.dishes.forEach(function (d, i) { if (state.picked[state.occ][i]) out.push(i); });
    return out;
  }
  function dateText() {
    if (!whenIn || !whenIn.value) return '';
    var d = new Date(whenIn.value + 'T12:00:00');
    if (isNaN(d)) return '';
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
  }
  var shown = [];
  function renderCard(flip) {
    var o = OCC[state.occ];
    var picks = chosen();
    var draw = function () {
      cardTitle.textContent = fill(o.title, state.guests);
      cardWhen.textContent = dateText() || 'Date to be confirmed';
      var before = shown.slice();
      cardDishes.innerHTML = '';
      if (!picks.length) {
        var e = document.createElement('li'); e.className = 'empty'; e.textContent = 'Choose a few dishes';
        cardDishes.appendChild(e);
      }
      picks.forEach(function (i) {
        var li = document.createElement('li');
        var s = document.createElement('span'); s.textContent = o.dishes[i]; li.appendChild(s);
        if (o.prices) { var b = document.createElement('b'); b.textContent = '$' + o.prices[i]; li.appendChild(b); }
        cardDishes.appendChild(li);
        var key = state.occ + i;
        if (!flip && before.indexOf(key) < 0 && li.animate && !reduce) {
          li.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
        }
      });
      shown = picks.map(function (i) { return state.occ + i; });
      var bits = [];
      if (whereIn.value.trim()) bits.push('At ' + whereIn.value.trim());
      if (whoIn.value.trim()) bits.push('for ' + whoIn.value.trim());
      cardWhere.textContent = bits.join(', ');
      send.href = wa(message());
      checkCardCol();
    };
    if (flip && card.animate && !reduce) {
      var out = card.animate([{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(88deg)', opacity: 0.6 }], { duration: 200, easing: 'cubic-bezier(0.55, 0, 1, 0.45)', fill: 'forwards' });
      out.onfinish = function () {
        draw();
        var back = card.animate([{ transform: 'rotateY(-88deg)', opacity: 0.6 }, { transform: 'rotateY(0deg)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' });
        back.onfinish = function () { out.cancel(); back.cancel(); };
      };
    } else draw();
  }
  // the card follows the reader only while the card and its button fit on the screen together
  function checkCardCol() {
    var cc = card && card.closest('.card-col');
    if (!cc) return;
    cc.classList.remove('tall');
    cc.classList.toggle('tall', cc.offsetHeight > vh - barH - 28);
  }
  function message() {
    var o = OCC[state.occ], picks = chosen();
    var m = 'Hi Lauriell! I\'m planning ' + fill(o.ask, state.guests);
    var dt = dateText();
    m += dt ? ' on ' + dt + '.' : ' (date to be confirmed).';
    if (picks.length) {
      m += ' We\'d love ' + list(picks.map(function (i) { return lower(o.dishes[i]) + (o.prices ? ' ($' + o.prices[i] + ')' : ''); })) + '.';
    }
    if (whereIn.value.trim()) m += ' It\'s at ' + whereIn.value.trim() + '.';
    if (whoIn.value.trim()) m += ' My name is ' + whoIn.value.trim() + '.';
    return m + ' Could you send me a price? Thank you!';
  }
  function setOccasion(k, fromAsk) {
    if (!OCC[k] || k === state.occ) return;
    state.occ = k;
    var r = $('#occChips input[value="' + k + '"]'); if (r) r.checked = true;
    if (!fromAsk && askOcc) { askOcc.value = k; if (askText) askText.value = askMessage(); }
    renderChips();
    renderCard(true);
  }
  function bump() {
    if (guestsNum.animate && !reduce) guestsNum.animate([{ transform: 'translateY(-35%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
  }
  function setGuests(n) {
    n = clamp(Math.round(n / 5) * 5, 5, 300);
    if (n === state.guests) return;
    state.guests = n;
    guestsNum.textContent = String(n);
    guestsRange.value = String(n);
    bump();
    renderCard(false);
  }
  if (dishChips) {
    $$('#occChips input').forEach(function (r) { r.addEventListener('change', function () { setOccasion(r.value, false); }); });
    $('#guestsMinus').addEventListener('click', function () { setGuests(state.guests - 5); });
    $('#guestsPlus').addEventListener('click', function () { setGuests(state.guests + 5); });
    guestsRange.addEventListener('input', function () { setGuests(parseInt(guestsRange.value, 10)); });
    [whenIn, whereIn, whoIn].forEach(function (el) { el.addEventListener('input', function () { renderCard(false); }); });
    renderChips();
    renderCard(false);
  }

  /* ---------- Gallery: one frame, the plates change inside it ---------- */
  var frame = $('#frame'), galCap = $('#galCap');
  var gi = 0, galTimer = null, galVisible = false;
  var galImgs = frame ? $$('img', frame) : [];
  function galGo(n) {
    if (!galImgs.length) return;
    galImgs[gi].classList.remove('on');
    gi = (n + galImgs.length) % galImgs.length;
    galImgs[gi].classList.add('on');
    galCap.classList.add('swap');
    setTimeout(function () { galCap.textContent = galImgs[gi].alt; galCap.classList.remove('swap'); }, 260);
  }
  function galRun() {
    clearInterval(galTimer);
    if (!reduce && galVisible && !document.hidden) galTimer = setInterval(function () { galGo(gi + 1); }, 3200);
  }
  if (frame) {
    frame.addEventListener('click', function () { galGo(gi + 1); galRun(); });
    document.addEventListener('visibilitychange', galRun);
  }

  /* ---------- Entrances: each part of a section rises in turn ---------- */
  var groups = new Map();
  $$('[data-rise]').forEach(function (el) {
    var p = el.parentNode;
    if (!groups.has(p)) groups.set(p, 0);
    var n = groups.get(p);
    el.style.setProperty('--rd', (n * 85) + 'ms');
    groups.set(p, n + 1);
  });
  var occVideos = $$('.occ-media video');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('[data-rise], .occ-media, #foot').forEach(function (el) { io.observe(el); });

    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (v === frame) { galVisible = e.isIntersecting; galRun(); return; }
        if (getComputedStyle(v.closest('figure') || v).display === 'none') return;
        if (e.isIntersecting) play(v); else pause(v);
      });
    }, { threshold: 0.25 });
    occVideos.forEach(function (v) { vio.observe(v); });
    if (frame) vio.observe(frame);
    if (heroVideo) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (!hero.classList.contains('has-video')) return; if (e.isIntersecting) play(heroVideo); else pause(heroVideo); }); }).observe(hero);
    }
  } else {
    $$('[data-rise], .occ-media, #foot').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Scroll scenes ---------- */
  var heroMedia = $('#heroMedia'), heroTint = $('#heroTint'), heroFoot = $('#heroFoot'), heroTilt = $('#heroTilt');
  var stLines = $$('#statement .line > span');
  var split = $('#occasions'), ring = $('#ring'), faces = ring ? $$('.face', ring) : [], occs = $$('.occ'), stageCap = $('#stageCap');
  var truckScene = $('#truckScene'), truckMove = $('#truckMove'), hatch = $('#hatch'), rimL = $('#rimL'), rimR = $('#rimR'), winIn = $('.window-in');
  var cardTilt = $('#cardTilt');

  var heroP = 0, ringA = 0, truckP = 0;
  var mx = 0, my = 0, tmx = 0, tmy = 0;          // hero pointer, smoothed
  var cx = 0, cy = 0, tcx = 0, tcy = 0;          // card pointer
  var fx = 0, fy = 0, tfx = 0, tfy = 0;          // gallery frame pointer
  var activeFace = -1, first = true, capShown = false;

  if (fine && !reduce) {
    window.addEventListener('pointermove', function (e) {
      tmx = (e.clientX / vw) * 2 - 1;
      tmy = (e.clientY / vh) * 2 - 1;
    }, { passive: true });
    var tiltOn = function (el, set) {
      if (!el) return;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      });
      el.addEventListener('pointerleave', function () { set(0, 0); });
    };
    tiltOn(cardTilt, function (x, y) { tcx = x; tcy = y; });
    tiltOn(frame, function (x, y) { tfx = x; tfy = y; });
  }

  function heroTarget() {
    var r = hero.getBoundingClientRect();
    var total = hero.offsetHeight - vh;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
  }
  function renderHero(p) {
    var a = easeInOut(seg(p, 0, 0.34));
    wordWrap.style.transform = 'translate3d(0,' + (-a * 8).toFixed(3) + 'vh,0) scale(' + (1 - a * 0.16).toFixed(4) + ')';
    wordWrap.style.opacity = (1 - seg(p, 0.06, 0.3)).toFixed(3);
    heroFoot.style.transform = 'translate3d(0,' + (seg(p, 0, 0.2) * 46).toFixed(1) + 'px,0)';
    heroFoot.style.opacity = (1 - seg(p, 0, 0.15)).toFixed(3);
    heroTint.style.opacity = (0.3 + 0.5 * easeInOut(seg(p, 0.03, 0.4))).toFixed(3);
    var s = reduce ? 1.04 : 1.04 + 0.1 * p;
    heroMedia.style.transform = 'translate3d(' + (-mx * 12).toFixed(2) + 'px,' + (-my * 8).toFixed(2) + 'px,0) scale(' + s.toFixed(4) + ')';
    if (heroTilt) heroTilt.style.transform = 'translate3d(' + (mx * 10).toFixed(2) + 'px,' + (my * 6).toFixed(2) + 'px,0) rotateX(' + (-my * 5).toFixed(2) + 'deg) rotateY(' + (mx * 6).toFixed(2) + 'deg)';
    stLines.forEach(function (el, i) {
      var t = reduce ? (p > 0.25 ? 1 : 0) : easeOut(seg(p, 0.28 + i * 0.1, 0.5 + i * 0.1));
      el.style.transform = 'translate3d(0,' + ((1 - t) * 112).toFixed(2) + '%,0)';
    });
  }

  // which occasion sits at the middle of the screen, as a continuous index that rests while you read
  function ringTarget() {
    var c = vh * 0.5, n = occs.length, centers = [];
    for (var i = 0; i < n; i++) { var r = occs[i].getBoundingClientRect(); centers.push(r.top + r.height / 2 - c); }
    if (centers[0] >= 0) return 0;
    if (centers[n - 1] <= 0) return n - 1;
    for (var k = 0; k < n - 1; k++) {
      if (centers[k] <= 0 && centers[k + 1] > 0) {
        var f = -centers[k] / (centers[k + 1] - centers[k]);
        return k + easeInOut(seg(f, 0.28, 0.72));
      }
    }
    return 0;
  }
  function renderRing() {
    ring.style.setProperty('--angle', ringA.toFixed(3) + 'deg');
    faces.forEach(function (f, i) {
      var rel = ((i * 45 + ringA) % 360 + 540) % 360 - 180;
      f.style.setProperty('--dim', (clamp(Math.abs(rel) / 90, 0, 1) * 0.72).toFixed(3));
    });
    var idx = clamp(Math.round(-ringA / 90), 0, occs.length - 1);
    if (idx !== activeFace) {
      activeFace = idx;
      faces.forEach(function (f, i) {
        var v = $('video', f);
        if (!v) return;
        if (i === idx * 2) play(v); else pause(v);
      });
      var capText = occs[idx].getAttribute('data-cap');
      if (!capShown) { stageCap.textContent = capText; capShown = true; }
      else {
        stageCap.classList.add('swap');
        setTimeout(function () { stageCap.textContent = capText; stageCap.classList.remove('swap'); }, 240);
      }
    }
  }

  // 0 while the stage is still coming up the screen, 1 just before it lets go
  var truckRun = $('#truckRun');
  function truckTarget() {
    var r = truckRun.getBoundingClientRect();
    var start = vh * 0.55, end = -(r.height - (vh - barH)) + barH;
    return clamp((start - r.top) / (start - end), 0, 1);
  }
  function renderTruck(p) {
    var tw = truckW || 600;
    var x = reduce ? 0 : (1 - easeOut(seg(p, 0, 0.46))) * vw * 0.9;
    truckMove.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    var deg = (x / (tw * 59 / 874)) * 180 / Math.PI;
    rimL.style.setProperty('--spin', deg.toFixed(1) + 'deg');
    rimR.style.setProperty('--spin', deg.toFixed(1) + 'deg');
    var open = (reduce ? (p > 0.4 ? 1 : 0) : easeInOut(seg(p, 0.44, 0.74))) * 104;
    hatch.style.setProperty('--open', open.toFixed(2) + 'deg');
    hatch.style.setProperty('--shade', (open > 90 ? 0.62 : 1 - (open / 90) * 0.3).toFixed(3));
    var menu = seg(p, 0.66, 0.86);
    winIn.style.setProperty('--menu', menu.toFixed(3));
    winIn.style.visibility = menu > 0.005 ? 'visible' : 'hidden';   // nothing waits behind the closed hatch
  }

  function frameLoop() {
    // read
    var hp = hero ? heroTarget() : 0;
    var hb = hero ? hero.getBoundingClientRect().bottom : 0;
    var heroOn = hb > 0;
    var sr = split ? split.getBoundingClientRect() : null;
    var ringOn = ring && sr && sr.bottom > 0 && sr.top < vh && ring.offsetParent !== null;
    var rt = ringOn ? -ringTarget() * 90 : ringA;
    var tr = truckRun ? truckRun.getBoundingClientRect() : null;
    var truckOn = tr && tr.top < vh * 1.1 && tr.bottom > -vh * 0.2;
    var tt = truckOn ? truckTarget() : truckP;

    // smooth
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    cx += (tcx - cx) * 0.1; cy += (tcy - cy) * 0.1;
    fx += (tfx - fx) * 0.1; fy += (tfy - fy) * 0.1;
    heroP += (hp - heroP) * (reduce ? 1 : 0.18);
    ringA += (rt - ringA) * (reduce ? 1 : 0.1);
    truckP += (tt - truckP) * (reduce ? 1 : 0.14);

    // write
    if (heroOn || first) renderHero(heroP);
    bar.classList.toggle('solid', hb <= barH + 1);
    if (ringOn) renderRing();
    if (truckOn || first) renderTruck(truckP);
    first = false;
    if (card && (Math.abs(cx) > 0.001 || Math.abs(cy) > 0.001 || tcx || tcy)) {
      card.style.setProperty('--ry', (cx * 7).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-cy * 6).toFixed(2) + 'deg');
    }
    if (frame && (Math.abs(fx) > 0.001 || Math.abs(fy) > 0.001 || tfx || tfy)) {
      frame.style.setProperty('--ry', (fx * 6).toFixed(2) + 'deg');
      frame.style.setProperty('--rx', (-fy * 5).toFixed(2) + 'deg');
    }
    requestAnimationFrame(frameLoop);
  }

  window.addEventListener('resize', function () {
    vw = window.innerWidth; vh = window.innerHeight;
    fitAll();
    sizeAsk();
    checkCardCol();
  });

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      root.classList.add('ready');
      frameLoop();
    });
  });
})();
