/* محل التصليح — الشاشات والميكانيكا */
(function () {
  'use strict';
  var D = window.SHOP;

  var FAULT_MAP = {
    'شاشة مكسورة': ['screen', 'swap'], 'بطارية ميتة': ['batt', 'swap'],
    'منفذ شحن وسخ': ['port', 'clean'], 'كابل مرتخي': ['cable', 'swap'],
    'هوائي مكسور': ['antenna', 'swap'], 'سماعة ميتة': ['speaker', 'swap'],
    'مؤشر وسخ': ['dial', 'clean'],
    'جانب ميت': ['padR', 'swap'], 'وسادة مقطوعة': ['padL', 'swap'],
    'شبك وسخ': ['mesh', 'clean'], 'مفصل مكسور': ['hinge', 'swap'],
    'بانل مشروخ': ['panel', 'swap'], 'إضاءة ميتة': ['light', 'swap'],
    'HDMI مرتخي': ['hdmi', 'swap'], 'فتحات وسخ': ['vents', 'clean'],
    'زجاج مشروخ': ['glass', 'swap'], 'سوار مكسور': ['strap', 'swap'],
    'مية جوه': ['water', 'clean'],
    'مفيش بور': ['batt', 'swap'], 'شاشة ميتة': ['screen', 'swap'],
    'مروحة وسخة': ['fan', 'clean'], 'كيبورد ميت': ['keys', 'swap']
  };

  var NAMES = ['مريم', 'ياسين', 'سلمى', 'كريم', 'نور', 'عمر', 'هالة', 'زياد'];
  var LINES = [
    'بقالي يومين مش عارف أفتحه، شوفلي الدنيا.',
    'الجهاز وقع من إيدي وأنا نازل السلم.',
    'مش بيشحن خالص يا معلّم.',
    'صاحبي قالي إنت اللي تصلّح ده.',
    'مش عايز أشتري جديد، صلّحهولي الله يكرمك.',
    'الجو حر والجهاز سخن ووقف.'
  ];
  var LOOT = ['بطارية قديمة', 'شاشة سليمة', 'مروحة صغيرة', 'كابل أصلي', 'سماعة شغالة', 'مفصل جديد'];

  var S = {
    day: 1, money: 0, stars: 0, served: 0, perDay: 3,
    picks: [], dev: null, parts: [], scrap: 0, t0: 0, sound: true, busy: false
  };

  var $ = function (id) { return document.getElementById(id); };
  var elCards = $('cards'), elDevice = $('device'), elSlots = $('slots');

  /* ---------- صوت بسيط بدون موسيقى ---------- */
  var AC = null;
  function beep(freq, dur, type) {
    if (!S.sound) return;
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = type || 'square'; o.frequency.value = freq;
      g.gain.value = 0.06;
      o.connect(g); g.connect(AC.destination);
      o.start(); o.stop(AC.currentTime + (dur || 0.08));
    } catch (e) {}
  }

  /* ---------- HUD ---------- */
  function paintHud() {
    $('dayNum').textContent = 'DAY ' + S.day;
    $('stars').textContent = S.stars;
    $('money').textContent = '$' + S.money;
    var dots = '';
    for (var i = 0; i < S.perDay; i++) dots += '<i class="' + (i < S.served ? 'on' : '') + '"></i>';
    $('dayDots').innerHTML = dots;
    $('soundBtn').textContent = S.sound ? '🔊' : '🔇';
  }

  function screen(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('on', s.id === id); });
    document.getElementById('shop').classList.toggle('bench', id === 'screen-bench');
  }

  /* ---------- مين اللي بعده ---------- */
  function unlocked() { return D.DEVICES.filter(function (d) { return d.day <= S.day; }); }

  function pickThree() {
    var pool = unlocked().slice(), out = [];
    while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out;
  }

  function faceFor(i) {
    var skins = ['#e8c39e', '#d9a97c', '#b97a4e', '#8d5a3b'];
    var shirts = ['#f5c445', '#3fbf8f', '#e2504a', '#6c5ce7', '#0f9b8e'];
    var skin = skins[i % skins.length], shirt = shirts[(i * 3) % shirts.length];
    return '<div style="position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);width:34px;height:30px;' +
      'border-radius:12px 12px 6px 6px;background:' + shirt + '"></div>' +
      '<div style="position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);width:24px;height:24px;' +
      'border-radius:8px;background:' + skin + '"></div>' +
      '<div style="position:absolute;left:50%;top:22%;transform:translate(-50%,-50%);width:26px;height:10px;' +
      'border-radius:8px 8px 2px 2px;background:#2f2118"></div>';
  }

  function renderPick() {
    S.picks = pickThree();
    elCards.innerHTML = '';
    S.picks.forEach(function (d, i) {
      var card = document.createElement('div');
      card.className = 'card';
      card.innerHTML =
        '<div class="avatar">' + faceFor(i + S.day) + '</div>' +
        '<div class="cbody">' +
          '<div class="cname">' + NAMES[(i + S.day) % NAMES.length] + '</div>' +
          '<div class="cdev">' + d.label + '</div>' +
          '<span class="chip">⚠ ' + d.faults[0] + '</span>' +
          '<div class="price">$' + d.pay + '</div>' +
        '</div>';
      card.onclick = function () { openBench(d, i); };
      elCards.appendChild(card);
    });
    var left = S.perDay - S.served;
    $('note').textContent = 'باقي ' + left + ' عملاء في اليوم — وصل $' + S.money;
    screen('screen-pick');
  }

  /* ---------- الطاولة ---------- */
  function openBench(dev, i) {
    S.dev = dev;
    S.scrap = 0; $('scrapCount').textContent = '0';
    var L = D.LAYOUTS[dev.kind], byKey = {};
    L.parts.forEach(function (p) { byKey[p.key] = p; });

    S.parts = dev.faults.map(function (f, n) {
      var m = FAULT_MAP[f] || ['screen', 'swap'];
      var part = byKey[m[0]] || L.parts[n];
      return { key: part.key, label: part.label, mode: m[1], fault: f,
               state: m[1] === 'clean' ? 'dirty' : 'broken', box: part };
    });

    $('cName').textContent = NAMES[(i + S.day) % NAMES.length];
    $('cDevice').textContent = dev.label;
    $('cFault').textContent = '⚠ ' + dev.faults[0];
    $('cAvatar').innerHTML = faceFor(i + S.day);
    paintBar();
    screen('screen-bench');
    paintDevice();
    paintSlots();
    S.t0 = Date.now();
    showDialog($('cName').textContent, LINES[(i + S.day) % LINES.length]);
    beep(420, .07);
  }

  function paintBar() {
    var total = S.parts.length;
    var done = S.parts.filter(function (p) { return p.state === 'fixed' || p.state === 'clean'; }).length;
    $('cBar').style.width = Math.max(8, Math.round((done / total) * 100)) + '%';
  }

  function paintDevice() {
    var dev = S.dev, L = D.LAYOUTS[dev.kind];
    elDevice.style.width = L.w + 'px';
    elDevice.style.height = L.h + 'px';
    var mw = elDevice.parentElement.clientWidth || 350, mh = elDevice.parentElement.clientHeight || 400;
    var sc = Math.min((mw - 30) / L.w, (mh - 30) / L.h, 1.15);
    elDevice.style.transform = 'translate(-50%,-50%) scale(' + sc.toFixed(3) + ')';
    elDevice.className = 'device ' + L.cls + ' k-' + dev.kind;
    elDevice.innerHTML = decor(dev.kind);

    var mark = document.createElement('div');
    mark.textContent = dev.mark;
    mark.style.cssText = 'position:absolute;left:8px;bottom:6px;font-size:9px;font-weight:900;letter-spacing:1px;' +
      'color:' + dev.tint + ';opacity:.95';
    elDevice.appendChild(mark);

    S.parts.forEach(function (p) {
      var b = p.box;
      var el = document.createElement('div');
      el.className = 'part';
      el.dataset.key = p.key;
      el.style.cssText = 'left:' + b.x + 'px;top:' + b.y + 'px;width:' + b.w + 'px;height:' + b.h + 'px;' +
        (b.round ? 'border-radius:999px;' : '');
      paintPart(el, p);
      el.addEventListener('pointerdown', function () { if (p.mode === 'clean' && p.state === 'dirty') rubStart(p, el); });
      el.addEventListener('click', function () { tapPart(p); });
      elDevice.appendChild(el);
      p.el = el;
    });
  }

  function decor(kind) {
    if (kind === 'radio') return '<div class="deco glass"></div><div class="deco knob"></div><div class="deco ant"></div>';
    if (kind === 'audio') return '<div class="deco band"></div>';
    if (kind === 'tv') return '<div class="deco glass"></div><div class="deco stand"></div>';
    if (kind === 'watch') return '<div class="deco strapTop"></div><div class="deco strapBot"></div><div class="deco glass round"></div>';
    if (kind === 'pc') return '<div class="deco glass"></div><div class="deco hinge"></div>';
    return '<div class="deco glass"></div><div class="deco notch"></div>';
  }

  function paintPart(el, p) {
    var base = 'position:absolute;';
    if (p.state === 'broken') el.style.cssText += base + 'background:linear-gradient(#b0504a,#8d3a35);box-shadow:inset 0 0 0 2px rgba(0,0,0,.25)';
    else if (p.state === 'out') el.style.cssText += base + 'background:repeating-linear-gradient(45deg,#2b3648 0 6px,#33405a 6px 12px);box-shadow:inset 0 0 0 2px rgba(255,255,255,.15)';
    else if (p.state === 'fixed') el.style.cssText += base + 'background:linear-gradient(#7fe0b0,#3fbf8f);box-shadow:inset 0 0 0 2px rgba(0,0,0,.15)';
    else if (p.state === 'dirty') el.style.cssText += base + 'background-color:#8b8271;background-image:radial-gradient(circle at 30% 30%,#6f6555 0 3px,transparent 3px),radial-gradient(circle at 70% 65%,#6f6555 0 3px,transparent 3px)';
    else el.style.cssText += base + 'background:linear-gradient(#dfe7ef,#c3cfdb)';
  }

  function tapPart(p) {
    if (p.mode === 'clean') { if (p.state === 'dirty') flash('افرك على ' + p.label + ' بإيدك'); return; }
    if (p.state === 'broken') {
      p.state = 'out'; S.scrap++;
      $('scrapCount').textContent = S.scrap;
      paintPart(p.el, p); paintSlots(); paintBar(); beep(300, .06, 'sawtooth');
    }
  }

  function paintSlots() {
    elSlots.innerHTML = '';
    var waiting = S.parts.filter(function (p) { return p.mode === 'swap'; });
    if (!waiting.length) { elSlots.innerHTML = '<div class="slot">مفيش قطع</div>'; return; }
    waiting.forEach(function (p) {
      var s = document.createElement('div');
      var ready = p.state === 'out';
      s.className = 'slot' + (ready ? ' full' : '');
      s.textContent = ready ? ('\u2713 ' + p.label) : ('\u00d7 ' + p.label);
      if (ready) s.onclick = function () {
        p.state = 'fixed'; paintPart(p.el, p); paintSlots(); paintBar(); beep(660, .07);
      };
      elSlots.appendChild(s);
    });
  }

  /* ---------- الفرك ---------- */
  var rub = null;
  function rubStart(p, el) { rub = { p: p, el: el, n: 0 }; }
  window.addEventListener('pointermove', function () {
    if (!rub) return;
    if (rub.n++ > 5) {
      rub.p.state = 'clean'; paintPart(rub.el, rub.p); paintBar(); beep(520, .06);
      rub = null;
    }
  });
  window.addEventListener('pointerup', function () { rub = null; });

  /* ---------- كلام العميل ---------- */
  function showDialog(name, line) {
    $('dName').textContent = name;
    $('dLine').textContent = line;
    $('dialog').classList.add('on');
  }
  $('dialog').onclick = function () { $('dialog').classList.remove('on'); };

  /* ---------- فحص الجهاز ---------- */
  function faultState(key) {
    var p = S.parts.filter(function (x) { return x.key === key; })[0];
    if (!p) return 'ok';
    return (p.state === 'fixed' || p.state === 'clean') ? 'ok' : 'bad';
  }

  function openTester() {
    var kind = S.dev.kind, body = '', title = 'BENCH TESTER', note = '';
    var wave = function (dead) {
      var h = '', n = 16;
      for (var i = 0; i < n; i++) {
        var hh = dead ? 3 : 14 + Math.round(Math.abs(Math.sin(i * 1.7)) * 54);
        h += '<i style="height:' + hh + 'px"></i>';
      }
      return '<div class="wave' + (dead ? ' dead' : '') + '">' + h + '</div>';
    };
    var screenBad = faultState('panel') === 'bad' || faultState('screen') === 'bad' ||
                    faultState('light') === 'bad' || faultState('glass') === 'bad';
    if (kind === 'audio' || kind === 'radio') {
      var bad = faultState('speaker') === 'bad';
      title = 'TEST · الصوت'; body = wave(bad) + wave(bad);
      note = bad ? 'مفيش صوت — السماعة بايظة' : 'الصوت شغال تمام ✓';
    } else if (screenBad || kind === 'watch' || kind === 'tv' || kind === 'pc') {
      var bs = screenBad;
      var cells = '';
      for (var i = 0; i < 12; i++) cells += '<i class="' + (bs && i === 5 ? 'dead' : '') + '"></i>';
      title = 'TEST · الشاشة'; body = '<div class="tscreen">' + cells + '</div>';
      note = bs ? 'فيه مربع ميت في الشاشة' : 'الشاشة كلها شغالة ✓';
    } else {
      var bl = faultState('batt') === 'bad';
      title = 'TEST · البطارية';
      body = '<div class="batt' + (bl ? ' low' : '') + '"><i style="width:' + (bl ? '7' : '92') + '%"></i></div>';
      note = bl ? 'البطارية ميتة — 3% بس' : 'البطارية تمام ✓';
    }
    $('testerTitle').textContent = title;
    $('testerBody').innerHTML = body;
    var cap = $('tester').querySelector('.cap');
    if (!cap) {
      cap = document.createElement('div');
      cap.className = 'cap';
      cap.style.cssText = 'font-size:12.5px;font-weight:800;margin:-4px 0 10px;opacity:.9';
      $('testerBody').parentElement.insertBefore(cap, $('testerBody').nextSibling);
    }
    cap.textContent = note;
    $('tester').classList.add('on');
    beep(700, .06);
  }
  $('testerClose').onclick = function () { $('tester').classList.remove('on'); };

  /* ---------- النتيجة ---------- */
  function finish() {
    var secs = Math.max(6, Math.round((Date.now() - S.t0) / 1000));
    var tip = S.scrap >= 2 ? 6 : 3;
    var loot = LOOT[Math.floor(Math.random() * LOOT.length)];
    var lootPay = 2 + Math.floor(Math.random() * 5);
    var total = S.dev.pay + tip + lootPay;

    S.money += total; S.stars += 1; S.served++;
    paintHud();

    $('resultTitle').textContent = 'شغال!';
    $('resultRows').innerHTML =
      '<div><span>أجرة التصليح</span><b>$' + S.dev.pay + '</b></div>' +
      '<div class="bonus"><span>بقشيش</span><b>+$' + tip + '</b></div>' +
      '<div class="bonus"><span>لقيت: ' + loot + '</span><b>+$' + lootPay + '</b></div>' +
      '<div><span>الوقت</span><b>' + secs + ' ثانية</b></div>';
    $('resultTotal').textContent = '+$' + total;
    $('resultRep').textContent = 'نجمة زيادة · التقييم ' + S.served + ' من ' + S.perDay;
    $('resultQuote').textContent = '«تسلم إيدك يا معلّم، هقول لكل أصحابي عليك.»';
    $('result').classList.add('on');
    beep(660, .09); setTimeout(function () { beep(880, .12); }, 110);
  }

  $('nextBtn').onclick = function () {
    $('result').classList.remove('on');
    if (S.served >= S.perDay) { S.day++; S.served = 0; beep(520, .1); setTimeout(function(){ beep(780, .14); }, 130); }
    renderPick();
  };

  /* ---------- الأزرار ---------- */
  $('powerBtn').onclick = function () {
    var left = S.parts.filter(function (p) { return p.state !== 'fixed' && p.state !== 'clean'; });
    if (left.length) { flash('لسه فيه أعطال: ' + left.map(function (p) { return p.label; }).join(' و ')); beep(200, .1, 'sawtooth'); return; }
    finish();
  };

  $('testBtn').onclick = openTester;

  $('helpBtn').onclick = function () {
    alertBox('دوس على القطعة البايزة تشيلها، وبعدها دوس على القطعة الجديدة من صندوق PARTS. واللي عليه تراب افركه بصبعك.');
  };

  $('soundBtn').onclick = function () { S.sound = !S.sound; paintHud(); if (S.sound) beep(600, .07); };

  var paused = false;
  $('pauseBtn').onclick = function () {
    paused = !paused;
    var o = $('pause');
    if (!o) {
      o = document.createElement('div');
      o.id = 'pause'; o.className = 'overlay on';
      o.innerHTML = '<div class="panel"><div class="ptitle">واقف</div>' +
        '<div style="font-size:13px;font-weight:700;color:#6a5140;margin-bottom:12px">خد نفسك، الشغل مستنيك</div>' +
        '<button class="btn wide" id="resume">كمّل</button></div>';
      document.getElementById('app').appendChild(o);
      o.querySelector('#resume').onclick = function () { o.remove(); paused = false; };
    } else o.remove();
  };

  var flashT = null;
  function flash(msg) {
    var n = document.querySelector('.note');
    if (!n) return;
    var old = n.textContent;
    n.textContent = msg;
    clearTimeout(flashT);
    flashT = setTimeout(function () { n.textContent = old; }, 1800);
  }

  function alertBox(msg) {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:14px;right:14px;bottom:88px;z-index:60;background:#fdf7e6;' +
      'border:3px solid #2f2118;border-radius:16px;padding:12px 14px;font-weight:800;font-size:13px;' +
      'box-shadow:0 6px 0 rgba(47,33,24,.25);text-align:center;color:#2f2118';
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 2600);
  }

  paintHud();
  renderPick();
})();
