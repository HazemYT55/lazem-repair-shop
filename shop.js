/* محل التصليح — standalone shop. Plain JS, no build step.
   The customer queue comes from js/customers.js; the 3D comes from js/engine.js. */
(function () {
  'use strict';
  var LZ = window.LZ = window.LZ || {};

  var canvas = document.getElementById('stage');
  var elCoins = document.getElementById('coins');
  var elFaults = document.getElementById('faults');
  var elMsg = document.getElementById('msg');
  var elTitle = document.getElementById('bigtitle');
  var elPower = document.getElementById('power');

  var eng = LZ.Engine.create(canvas);
  var COIN_KEY = 'lazem.repair.coins';
  var coins = 0;
  try { coins = parseInt(localStorage.getItem(COIN_KEY) || '0', 10) || 0; } catch (e) { coins = 0; }

  function saveCoins() { try { localStorage.setItem(COIN_KEY, String(coins)); } catch (e) {} }
  function paintCoins() { elCoins.textContent = coins + ' لان'; }

  /* ---------- little UI helpers ---------- */
  var msgTimer = null, titleTimer = null;
  function say(t) {
    elMsg.textContent = String(t || '');
    elMsg.classList.add('show');
    clearTimeout(msgTimer);
    msgTimer = setTimeout(function () { elMsg.classList.remove('show'); }, 2600);
  }
  function bigTitle(t) {
    elTitle.textContent = String(t || '');
    elTitle.classList.add('show');
    clearTimeout(titleTimer);
    titleTimer = setTimeout(function () { elTitle.classList.remove('show'); }, 2200);
  }

  /* simple generated beeps, no music, no files */
  var actx = null;
  function beep(kind) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t = { coin: [880, 0.12], win: [660, 0.22], beep: [420, 0.09], lose: [200, 0.2] }[kind] || [520, 0.1];
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = t[0];
      g.gain.value = 0.06;
      o.connect(g); g.connect(actx.destination);
      var now = actx.currentTime;
      o.start(now); o.stop(now + t[1]);
    } catch (e) {}
  }

  eng.onSay = function (t) { say(t); };
  eng.onTitle = function (t) { bigTitle(t); };
  eng.onSound = function (n) { beep(n); };
  eng.onCoins = function (d) { coins = Math.max(0, coins + (Number(d) || 0)); saveCoins(); paintCoins(); };

  /* ---------- the shop ---------- */
  eng.setWorldName('محل التصليح');
  eng.setSky('#22304a');
  eng.setGround(40, '#5c4c3c');
  eng.setGravity(20);
  eng.setPlayerStart([0, 1, 12]);
  eng.setPlayerVisible(false);

  var P = function (o) { eng.addPart(o); };

  P({ partType: 'platform', name: 'أرضية', pos: [0, 0.2, 6], size: [24, 0.4, 26], color: '#6b5a48' });
  P({ partType: 'wall', name: 'حيطة_خلفية', pos: [0, 3, 1.6], size: [24, 6, 1], color: '#4a5a7a' });
  P({ partType: 'box', name: 'لافتة', pos: [0, 5, 2.2], size: [7, 1.4, 0.3], color: '#f2c14e', glow: true });

  /* the bench */
  P({ partType: 'platform', name: 'طاولة', pos: [0, 0.9, 10.1], size: [3.4, 0.4, 5.6], color: '#9aa3ad' });
  P({ partType: 'box', name: 'جسم_الجهاز', pos: [0, 1.35, 10.0], size: [1.9, 0.5, 4.4], color: '#25304a' });

  /* the four faults */
  P({ partType: 'box', name: 'شاشة_مكسورة', pos: [0, 1.67, 8.9], size: [1.75, 0.14, 2], color: '#6b7280' });
  P({ partType: 'box', name: 'شاشة_مثبتة', pos: [0, 1.67, 8.9], size: [1.75, 0.14, 2], color: '#87ceeb', glow: true });
  eng.setVisible('شاشة_مثبتة', false);

  P({ partType: 'box', name: 'بطارية', pos: [-0.45, 1.88, 10.8], size: [0.8, 0.55, 1], color: '#e2504a' });
  P({ partType: 'box', name: 'بطارية_مثبتة', pos: [-0.45, 1.88, 10.8], size: [0.8, 0.55, 1], color: '#2fa84f', glow: true });
  eng.setVisible('بطارية_مثبتة', false);

  P({ partType: 'ball', name: 'مروحة', pos: [0.45, 1.95, 10.9], size: [0.8, 0.8, 0.8], color: '#9aa3ad' });
  eng.setDirt('مروحة', 4);

  P({ partType: 'box', name: 'كابل', pos: [0, 1.72, 11.95], size: [1.6, 0.2, 0.32], color: '#b08a3e' });
  P({ partType: 'box', name: 'كابل_مثبت', pos: [0, 1.72, 11.95], size: [1.6, 0.2, 0.32], color: '#2fa84f', glow: true });
  eng.setVisible('كابل_مثبت', false);

  /* the Lazem mark on the casing */
  P({ partType: 'box', name: 'علامة_لازم', pos: [0.6, 1.61, 12.1], size: [0.5, 0.03, 0.18], color: '#7c3aed', glow: true });

  /* the power light */
  P({ partType: 'ball', name: 'نور', pos: [-0.8, 1.98, 9.7], size: [0.5, 0.5, 0.5], color: '#f2f5fa', glow: true });
  eng.setVisible('نور', false);

  /* the spares tray: its own little table in front of the bench, thumb sized */
  P({ partType: 'platform', name: 'صينية', pos: [0, 0.55, 13.2], size: [2.6, 1.1, 1.3], color: '#5a6470' });
  P({ partType: 'box', name: 'شاشة_سليمة', pos: [-0.85, 1.2, 13.2], size: [0.72, 0.12, 1], color: '#87ceeb', glow: true });
  P({ partType: 'box', name: 'بطارية_سليمة', pos: [0, 1.2, 13.2], size: [0.72, 0.5, 1], color: '#2fa84f', glow: true });
  P({ partType: 'box', name: 'كابل_سليم', pos: [0.85, 1.2, 13.2], size: [0.72, 0.2, 1], color: '#f2c14e', glow: true });

  /* the queue: every customer brings a Lazem phone with one of the shop's faults */
  var LAZEM_FAULTS = [
    { device: 'موبايل لازيم', complaint: 'موبايلي اللازم اتكسرت شاشته وأنا بلعب، عايزها تتغير', fee: 25 },
    { device: 'موبايل لازيم', complaint: 'بطارية اللازم بتخلص في نص ساعة، غيّرها لي', fee: 22 },
    { device: 'موبايل لازيم', complaint: 'منفذ الشحن في اللازم مبيسحبش، نضّفه لي', fee: 20 },
    { device: 'موبايل لازيم', complaint: 'كابل اللازم مش ثابت، كل شوية الجهاز يفصل', fee: 20 },
    { device: 'موبايل لازيم', complaint: 'شاشة اللازم فيها خط أسود في النص ومضايقني', fee: 25 },
    { device: 'موبايل لازيم', complaint: 'اللازم بيسخن جامد والمروحة صوتها عالي', fee: 28 },
    { device: 'موبايل لازيم', complaint: 'اللازم بيفصل لوحده وأنا بشحنه', fee: 25 },
    { device: 'موبايل لازيم', complaint: 'اللازم وقع من إيدي والزجاج اتشرخ', fee: 30 }
  ];
  var PHONE_POOL = LZ.Customers.LIST.map(function (c, i) {
    var f = LAZEM_FAULTS[i % LAZEM_FAULTS.length];
    return { name: c.name, device: f.device, complaint: f.complaint, fee: f.fee, tip: c.tip, walk: c.walk, look: c.look };
  });

  var shop = LZ.Customers.start(eng, {
    list: PHONE_POOL,
    door: [0, 0, 5.2],
    counter: [0, 0, 6.9],
    /* the phone on the bench is the customer's device, so the module's own
       little box goes under the floor where nobody sees it */
    bench: [0, -6, 6.9],
    walkSeconds: 2.2
  });

  /* ---------- camera: fit the whole shop in the frame, whatever the screen ---------- */
  var LOOK = new THREE.Vector3(0, 1.35, 10.4);
  var DIR = new THREE.Vector3(0, 0.66, 0.75).normalize();
  var FIT = [
    /* the phone, both halves and the light above it */
    [-0.95, 1.1, 7.8], [0.95, 1.1, 7.8], [-0.95, 1.95, 7.8], [0.95, 1.95, 7.8],
    [-0.95, 1.1, 12.2], [0.95, 1.1, 12.2], [-0.95, 1.95, 12.2], [0.95, 1.95, 12.2],
    [-0.8, 2.25, 9.7],
    /* the spares tray and its three parts */
    [-1.3, 1.0, 12.55], [1.3, 1.0, 12.55], [-1.3, 1.3, 13.85], [1.3, 1.3, 13.85],
    [-1.2, 1.0, 13.85], [1.2, 1.0, 13.85],
    /* the customer's head and shoulders behind the bench */
    [0, 2.15, 6.9], [-0.5, 1.65, 6.9], [0.5, 1.65, 6.9]
  ];
  var MARGIN = 0.88;   /* keep everything inside 88% of the frame */

  function fitCamera() {
    var aspect = eng.camera.aspect || 1;
    var probe = new THREE.PerspectiveCamera(eng.camera.fov || 60, aspect, 0.1, 500);
    var v = new THREE.Vector3();
    var lo = 3, hi = 60;
    for (var it = 0; it < 24; it++) {
      var mid = (lo + hi) / 2;
      probe.position.copy(LOOK).addScaledVector(DIR, mid);
      probe.lookAt(LOOK);
      probe.updateMatrixWorld();
      probe.updateProjectionMatrix();
      var worst = 0;
      for (var i = 0; i < FIT.length; i++) {
        v.set(FIT[i][0], FIT[i][1], FIT[i][2]).project(probe);
        worst = Math.max(worst, Math.abs(v.x), Math.abs(v.y));
      }
      if (worst > MARGIN) lo = mid; else hi = mid;
    }
    var p = LOOK.clone().addScaledVector(DIR, hi);
    eng.setCameraMode('fixed', [p.x, p.y, p.z], [LOOK.x, LOOK.y, LOOK.z]);
    return hi;
  }

  /* ---------- repair logic ---------- */
  var STEPS = [
    { take: 'شاشة_مكسورة', put: 'شاشة_سليمة', fixed: 'شاشة_مثبتة', label: 'شلت الشاشة المكسورة', done: 'ركبت شاشة جديدة' },
    { take: 'بطارية', put: 'بطارية_سليمة', fixed: 'بطارية_مثبتة', label: 'شلت البطارية القديمة', done: 'ركبت بطارية جديدة' },
    { take: 'كابل', put: 'كابل_سليم', fixed: 'كابل_مثبت', label: 'قلعت الكابل القديم', done: 'ركبت كابل جديد' }
  ];
  var pair = 0;          /* which of the three broken parts we are on */
  var out = false;       /* the old part is out and the slot is empty */
  var fanDone = false;

  function fixedCount() { return pair + (fanDone ? 1 : 0); }

  function paintFaults() {
    var n = fixedCount();
    elFaults.textContent = n + ' / 4';
    elPower.classList.toggle('off', n < 4);
  }

  function takePart(name) {
    var s = STEPS[pair];
    if (!s || out || s.take !== name) { say('ده مش العطل اللي دلوقتي'); return; }
    eng.setVisible(name, false);
    beep('beep');
    say(s.label);
    out = true;
    paintFaults();
  }
  function putPart(name) {
    var s = STEPS[pair];
    if (!s || !out || s.put !== name) { say('لسه فيه حاجة تتشال الأول'); return; }
    eng.setVisible(name, false);
    eng.setVisible(s.fixed, true);
    beep('coin');
    say(s.done);
    out = false;
    pair += 1;
    paintFaults();
  }

  STEPS.forEach(function (s) {
    eng.on('click:' + s.take, function () { takePart(s.take); });
    eng.on('click:' + s.put, function () { putPart(s.put); });
  });

  /* the fan: rub the dirt off with a finger or the mouse */
  eng.on('clean:مروحة', function () {
    if (fanDone) return;
    fanDone = true;
    beep('coin');
    say('المروحة بقت نضيفة');
    paintFaults();
  });

  /* ---------- the power button ---------- */
  var busy = false;
  elPower.onclick = function () {
    if (busy) return;
    if (fixedCount() < 4) { say('لسه فيه أعطال في الجهاز'); return; }
    busy = true;
    eng.setVisible('نور', true);
    beep('win');
    bigTitle('الجهاز شغال');
    shop.jobDone(true);
    say('الجهاز اشتغل — العميل دفع');
    setTimeout(resetBench, 6000);
  };

  function resetBench() {
    eng.setVisible('نور', false);
    STEPS.forEach(function (s) {
      eng.setVisible(s.take, true);
      eng.setVisible(s.fixed, false);
      eng.setVisible(s.put, true);
    });
    eng.setDirt('مروحة', 4);
    pair = 0; out = false; fanDone = false; busy = false;
    paintFaults();
    say('الطاولة جاهزة للعميل اللي بعده');
  }

  /* ---------- touch: a tap picks, a drag rubs ----------
     _pickAt wants real client coordinates, so they are passed straight through. */
  var touch = { down: false, moved: 0, x: 0, y: 0, lastRub: 0 };

  canvas.addEventListener('touchstart', function (e) {
    var t = e.changedTouches[0];
    touch.down = true; touch.moved = 0; touch.x = t.clientX; touch.y = t.clientY;
  }, { passive: true });

  canvas.addEventListener('touchmove', function (e) {
    if (!touch.down) return;
    var t = e.changedTouches[0];
    touch.moved += Math.abs(t.clientX - touch.x) + Math.abs(t.clientY - touch.y);
    touch.x = t.clientX; touch.y = t.clientY;
    var now = Date.now();
    if (now - touch.lastRub < 70) return;
    touch.lastRub = now;
    var hit = eng._pickAt(t.clientX, t.clientY);
    if (hit) eng.rubPart(hit);
  }, { passive: true });

  canvas.addEventListener('touchend', function (e) {
    if (!touch.down) return;
    touch.down = false;
    if (touch.moved > 12) return;            /* that was a rub, not a tap */
    var t = e.changedTouches[0];
    var hit = eng._pickAt(t.clientX, t.clientY);
    if (hit) eng.emit('click:' + hit, { name: hit });
  }, { passive: true });

  /* ---------- start ---------- */
  eng.begin();
  paintCoins();
  paintFaults();
  fitCamera();
  window.addEventListener('resize', function () { setTimeout(fitCamera, 60); });
  window.addEventListener('orientationchange', function () { setTimeout(fitCamera, 200); });
  bigTitle('محل التصليح');
  say('افتح المحل واستقبل أول عميل');

  /* the engine clock drives the customers */
  var last = performance.now();
  (function frame(t) {
    var dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    eng._update(dt);
    if (shop) shop.tick(dt);
    requestAnimationFrame(frame);
  })(last);

  /* handles for testing */
  window.LZShop = {
    eng: eng, shop: shop, fit: fitCamera,
    get faults() { return fixedCount(); },
    bbox: function (names) {
      var v = new THREE.Vector3(), min = [1e9, 1e9], max = [-1e9, -1e9];
      names.forEach(function (n) {
        var r = eng.parts[n]; if (!r) return;
        var b = new THREE.Box3().setFromObject(r.group);
        [b.min, b.max].forEach(function (c) {
          v.copy(c).project(eng.camera);
          min[0] = Math.min(min[0], v.x); max[0] = Math.max(max[0], v.x);
          min[1] = Math.min(min[1], v.y); max[1] = Math.max(max[1], v.y);
        });
      });
      return { x: [min[0], max[0]], y: [min[1], max[1]] };
    }
  };
})();
