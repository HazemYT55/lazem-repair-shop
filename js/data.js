/* كل الأجهزة والعيوب — بيانات بس، مش رسومات */
window.SHOP = (function () {
  'use strict';

  var FAULTS = {
    phone: ['شاشة مكسورة', 'بطارية ميتة', 'منفذ شحن وسخ', 'كابل مرتخي'],
    radio: ['هوائي مكسور', 'سماعة ميتة', 'مؤشر وسخ', 'بطارية ميتة'],
    audio: ['جانب ميت', 'وسادة مقطوعة', 'شبك وسخ', 'مفصل مكسور'],
    tv: ['بانل مشروخ', 'إضاءة ميتة', 'HDMI مرتخي', 'فتحات وسخ'],
    watch: ['زجاج مشروخ', 'سوار مكسور', 'مية جوه', 'بطارية ميتة'],
    pc: ['مفيش بور', 'شاشة ميتة', 'مروحة وسخة', 'كيبورد ميت']
  };

  /* شكل الجهاز على الطاولة: المقاس ومواضع القطع اللي تتفك */
  var LAYOUTS = {
    phone: { w: 176, h: 330, cls: 'ph-body',
      parts: [
        { key: 'screen', label: 'شاشة', x: 10, y: 10, w: 156, h: 148 },
        { key: 'batt', label: 'بطارية', x: 22, y: 176, w: 66, h: 74 },
        { key: 'port', label: 'منفذ', x: 22, y: 268, w: 58, h: 26 },
        { key: 'cable', label: 'كابل', x: 96, y: 268, w: 58, h: 26 }
      ] },
    radio: { w: 250, h: 170, cls: 'ph-body',
      parts: [
        { key: 'dial', label: 'مؤشر', x: 16, y: 16, w: 84, h: 84 },
        { key: 'speaker', label: 'سماعة', x: 112, y: 16, w: 122, h: 62 },
        { key: 'antenna', label: 'هوائي', x: 112, y: 90, w: 122, h: 24 },
        { key: 'batt', label: 'بطارية', x: 16, y: 112, w: 218, h: 42 }
      ] },
    audio: { w: 250, h: 210, cls: 'ph-body',
      parts: [
        { key: 'padL', label: 'وسادة', x: 18, y: 30, w: 96, h: 96, round: 1 },
        { key: 'padR', label: 'وسادة', x: 136, y: 30, w: 96, h: 96, round: 1 },
        { key: 'mesh', label: 'شبك', x: 18, y: 140, w: 96, h: 46 },
        { key: 'hinge', label: 'مفصل', x: 136, y: 140, w: 96, h: 46 }
      ] },
    tv: { w: 320, h: 190, cls: 'ph-body',
      parts: [
        { key: 'panel', label: 'بانل', x: 12, y: 12, w: 296, h: 120 },
        { key: 'light', label: 'إضاءة', x: 12, y: 140, w: 140, h: 34 },
        { key: 'hdmi', label: 'HDMI', x: 166, y: 140, w: 142, h: 34 },
        { key: 'vents', label: 'فتحات', x: 12, y: 96, w: 296, h: 22 }
      ] },
    watch: { w: 150, h: 240, cls: 'ph-body',
      parts: [
        { key: 'glass', label: 'زجاج', x: 14, y: 70, w: 122, h: 100 },
        { key: 'strap', label: 'سوار', x: 34, y: 6, w: 82, h: 56 },
        { key: 'water', label: 'مية', x: 34, y: 178, w: 82, h: 56 },
        { key: 'batt', label: 'بطارية', x: 46, y: 110, w: 58, h: 40 }
      ] },
    pc: { w: 300, h: 210, cls: 'ph-body',
      parts: [
        { key: 'screen', label: 'شاشة', x: 14, y: 12, w: 272, h: 130 },
        { key: 'fan', label: 'مروحة', x: 20, y: 152, w: 70, h: 44, round: 1 },
        { key: 'keys', label: 'كيبورد', x: 100, y: 152, w: 180, h: 44 },
        { key: 'batt', label: 'بطارية', x: 20, y: 104, w: 60, h: 30 }
      ] }
  };

  var BRANDS = [
    { id: 'lazem', name: 'لازيم', kind: 'phone', mark: 'LZ', tint: '#6c5ce7',
      models: [{ n: 'Lazem Lite', tier: 1 }, { n: 'Lazem Pro', tier: 2 }, { n: 'Lazem Max', tier: 3 }],
      colours: ['أسود', 'أبيض', 'أزرق'], base: 45, day: 1 },
    { id: 'yl', name: 'YL', kind: 'radio', mark: 'YL', tint: '#0f9b8e',
      models: [{ n: 'YL Mini', tier: 1 }, { n: 'YL Max', tier: 2 }, { n: 'YL Home', tier: 3 }],
      colours: ['بني', 'أحمر', 'كريمي'], base: 35, day: 1 },
    { id: 'hazem', name: 'حازم', kind: 'audio', mark: 'HZ', tint: '#e2504a',
      models: [{ n: 'Hazem Air', tier: 1 }, { n: 'Hazem Studio', tier: 2 }, { n: 'Hazem Kids', tier: 3 }],
      colours: ['أسود', 'بيج', 'أبيض'], base: 60, day: 2 },
    { id: '967', name: '967', kind: 'tv', mark: '967', tint: '#f0b429',
      models: [{ n: '967 Mini', tier: 1 }, { n: '967 Plus', tier: 2 }, { n: '967 Max', tier: 3 }],
      colours: ['أسود', 'فضي'], base: 130, day: 3 },
    { id: 'ovr', name: 'OVRLazem', kind: 'watch', mark: 'OVR', tint: '#3fbf8f',
      models: [{ n: 'OVRLazem Sport', tier: 1 }, { n: 'OVRLazem Classic', tier: 2 }, { n: 'OVRLazem Pro', tier: 3 }],
      colours: ['أسود', 'ذهبي', 'أخضر'], base: 70, day: 3 },
    { id: 'hly', name: 'HLY', kind: 'pc', mark: 'HLY', tint: '#4f46e5',
      models: [{ n: 'HLY Go', tier: 1 }, { n: 'HLY Pro', tier: 2 }, { n: 'HLY Studio', tier: 3 }],
      colours: ['رمادي', 'أسود'], base: 150, day: 4 }
  ];

  var TIER_MULT = { 1: 1, 2: 1.35, 3: 1.8 };

  var DEVICES = [];
  BRANDS.forEach(function (b) {
    b.models.forEach(function (m, mi) {
      b.colours.forEach(function (c, ci) {
        var faults = FAULTS[b.kind];
        /* كل جهاز بياخد عيبين من عيوب نوعه، والجهاز اللي بعده بياخد غيرهم */
        var f1 = faults[(mi + ci) % faults.length];
        var f2 = faults[(mi + ci + 1) % faults.length];
        DEVICES.push({
          id: b.id + '-' + mi + '-' + ci,
          brand: b.id, brandName: b.name, mark: b.mark, tint: b.tint,
          kind: b.kind, model: m.n, colour: c,
          label: m.n + ' · ' + c,
          faults: [f1, f2],
          pay: Math.round(b.base * TIER_MULT[m.tier] / 5) * 5,
          day: b.day + (m.tier - 1)
        });
      });
    });
  });

  return { FAULTS: FAULTS, LAYOUTS: LAYOUTS, BRANDS: BRANDS, DEVICES: DEVICES };
})();
