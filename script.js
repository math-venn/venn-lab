const $ = (id) => document.getElementById(id);
let mode = 'auto',
  picked = {},
  stepIdx = 0,
  steps = [],
  targetExpr = '',
  showAnsFlag = false;
const samples = [
  '(A U B) - C',
  "(A ∩ B)'",
  'A - (B U C)',
  '(A ∩ C) U B',
  "(A U B U C)'",
  "A' ∩ B",
  'A ∩ B ∩ C',
  '(A - B) U C',
];

window.setMode = function (m) {
  mode = m;
  picked = {};
  stepIdx = 0;
  steps = [];
  showAnsFlag = false;
  ['mAuto', 'mSelf', 'mRev', 'mNum', 'mCalc'].forEach(
    (id) => ($(id).className = 'mode-btn')
  );
  $(
    { auto: 'mAuto', self: 'mSelf', rev: 'mRev', num: 'mNum', calc: 'mCalc' }[m]
  ).className = 'mode-btn active';

  $('panelExpr').style.display =
    m === 'auto' || m === 'self' || m === 'rev' ? 'block' : 'none';
  $('panelNum').style.display = m === 'num' ? 'block' : 'none';
  $('panelCalc').style.display = m === 'calc' ? 'block' : 'none';

  $('btnRun').style.display = m === 'auto' ? 'block' : 'none';
  $('btnStep').style.display = m === 'auto' ? 'block' : 'none';
  $('selfActions').style.display = m === 'self' ? 'flex' : 'none';
  $('revActions').style.display = m === 'rev' ? 'flex' : 'none';
  $('revPrompt').style.display = m === 'rev' ? 'block' : 'none';
  $('exp').style.display = 'none';

  if (m === 'rev') {
    targetExpr = samples[Math.floor(Math.random() * samples.length)];
    $('expr').value = '';
  }
  $('hint').textContent =
    m === 'self'
      ? 'คลิกบนช่องต่างๆ เพื่อระบายสีเหลือง (กด "ดูเฉลย" เพื่อดูคำตอบสีเขียว)'
      : m === 'num'
      ? 'ตัวเลขในแต่ละช่องแสดงจำนวนสมาชิกของโซนนั้น'
      : 'แผนภาพเวนน์ 3 เซตในเอกภพสัมพัทธ์ U';
  draw();
};

window.randQ = function () {
  showAnsFlag = false;
  if (mode === 'rev') {
    targetExpr = samples[Math.floor(Math.random() * samples.length)];
    $('expr').value = '';
  } else {
    $('expr').value = samples[Math.floor(Math.random() * samples.length)];
  }
  picked = {};
  stepIdx = 0;
  steps = [];
  $('exp').style.display = 'none';
  draw();
};

window.add = function (s) {
  $('expr').value += s;
  stepIdx = 0;
  steps = [];
  showAnsFlag = false;
};
window.clr = function () {
  $('expr').value = '';
  picked = {};
  stepIdx = 0;
  steps = [];
  showAnsFlag = false;
  $('exp').style.display = 'none';
  draw();
};

window.law = function (e, p, d) {
  $('expr').value = e;
  draw(e, 'blue');
  $('exp').style.display = 'block';
  $('exp').textContent =
    '💡 เฉลยและคำอธิบาย (' +
    e +
    '):\n' +
    d +
    '\n(ลองกดปุ่มคู่เทียบ ' +
    p +
    ' เพื่อเปรียบเทียบพื้นที่)';
};

window.parseExpr = function (raw) {
  let js = raw
    .trim()
    .replace(/∪|U/g, '||')
    .replace(/∩/g, '&&')
    .replace(/([ABC])\s*'/g, '!$1');
  while (js.includes("'")) {
    let idx = js.indexOf("'");
    if (idx > 0 && js[idx - 1] === ')') {
      let depth = 0,
        start = idx - 1;
      while (start >= 0) {
        if (js[start] === ')') depth++;
        else if (js[start] === '(') depth--;
        if (depth === 0) break;
        start--;
      }
      js = js.slice(0, start) + '!' + js.slice(start, idx) + js.slice(idx + 1);
    } else {
      js = js.slice(0, idx) + js.slice(idx + 1);
    }
  }
  let prev;
  do {
    prev = js;
    js = js.replace(
      /(!*\s*\([^()]+\)|!*\s*[ABC])\s*-\s*(!*\s*\([^()]+\)|!*\s*[ABC])/g,
      '($1&&!($2))'
    );
  } while (js !== prev);
  try {
    const f = new Function('A', 'B', 'C', 'return Boolean(' + js + ')');
    f(1, 0, 1);
    return f;
  } catch (e) {
    return null;
  }
};

window.runAuto = function () {
  stepIdx = 0;
  steps = [];
  $('exp').style.display = 'none';
  draw();
};

window.nextStep = function () {
  const raw = $('expr').value.trim();
  const m = raw.match(/\(([^()]+)\)/);
  if (steps.length === 0) {
    if (m && m[1] !== raw) {
      steps = [
        {
          expr: m[1],
          desc: 'ขั้นที่ 1: พิจารณาในวงเล็บ (' + m[1] + ') ก่อน (สีเหลือง)',
        },
        {
          expr: raw,
          desc:
            'ขั้นที่ 2 (เฉลย): นำผลลัพธ์มาดำเนินการต่อจนได้ ' +
            raw +
            ' (สีฟ้า)',
        },
      ];
    } else {
      steps = [
        { expr: raw, desc: 'ขั้นที่ 1 (เฉลย): แรเงาพื้นที่ตามสมการ ' + raw },
      ];
    }
  }
  const cur = steps[stepIdx % steps.length];
  $('exp').style.display = 'block';
  $('exp').textContent = '👣 ' + cur.desc;
  const isStep1 = stepIdx % steps.length === 0 && steps.length > 1;
  draw(cur.expr, isStep1 ? 'yellow' : 'blue');
  stepIdx++;
};

window.draw = function (overrideExpr, theme) {
  $('err').textContent = '';
  let fn = null,
    colorTheme = theme || 'blue';
  if (mode === 'auto' || mode === 'calc') {
    fn = parseExpr(overrideExpr || $('expr').value);
    if (!fn) {
      $('err').textContent = 'รูปแบบสมการไม่ถูกต้อง';
      return;
    }
  } else if (mode === 'rev') {
    fn = parseExpr(targetExpr);
    colorTheme = 'purple';
  } else if (mode === 'self' && showAnsFlag) {
    fn = parseExpr($('expr').value);
  }

  let rFill = 147,
    gFill = 197,
    bFill = 253;
  if (colorTheme === 'yellow') {
    rFill = 253;
    gFill = 224;
    bFill = 71;
  }
  if (colorTheme === 'purple') {
    rFill = 216;
    gFill = 180;
    bFill = 254;
  }

  const ctx = $('cv').getContext('2d'),
    img = ctx.createImageData(360, 320),
    d = img.data;
  for (let y = 0; y < 320; y++)
    for (let x = 0; x < 360; x++) {
      const i = (y * 360 + x) * 4,
        inU = x >= 10 && x <= 350 && y >= 10 && y <= 310;
      const A = (x - 145) ** 2 + (y - 125) ** 2 <= 5625,
        B = (x - 215) ** 2 + (y - 125) ** 2 <= 5625,
        C = (x - 180) ** 2 + (y - 185) ** 2 <= 5625;
      const key = (A ? 1 : 0) + '' + (B ? 1 : 0) + '' + (C ? 1 : 0);
      let r = 255,
        g = 255,
        b = 255;
      if (inU) {
        if (
          (mode === 'auto' || mode === 'rev' || mode === 'calc') &&
          fn &&
          fn(A, B, C)
        ) {
          r = rFill;
          g = gFill;
          b = bFill;
        }
        if (mode === 'self') {
          if (showAnsFlag && fn && fn(A, B, C)) {
            r = 134;
            g = 239;
            b = 172;
          } else if (picked[key]) {
            r = 253;
            g = 224;
            b = 71;
          }
        }
      }
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
      d[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 340, 300);
  [
    [145, 125, '#2563eb'],
    [215, 125, '#dc2626'],
    [180, 185, '#16a34a'],
  ].forEach(([x, y, c]) => {
    ctx.beginPath();
    ctx.arc(x, y, 75, 0, 7);
    ctx.strokeStyle = c;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText('U', 22, 32);
  ctx.fillStyle = '#2563eb';
  ctx.fillText('A', 90, 75);
  ctx.fillStyle = '#dc2626';
  ctx.fillText('B', 258, 75);
  ctx.fillStyle = '#16a34a';
  ctx.fillText('C', 174, 282);
  if (mode === 'num' && window.drawNumbers) window.drawNumbers(ctx);
};
