$('cv').onclick = (e) => {
  if (mode !== 'self' && mode !== 'student') return;
  showAnsFlag = false;
  const rect = $('cv').getBoundingClientRect();
  const x = (e.clientX - rect.left) * (360 / rect.width),
    y = (e.clientY - rect.top) * (320 / rect.height);
  if (x < 10 || x > 350 || y < 10 || y > 310) return;
  const A = (x - 145) ** 2 + (y - 125) ** 2 <= 5625,
    B = (x - 215) ** 2 + (y - 125) ** 2 <= 5625,
    C = (x - 180) ** 2 + (y - 185) ** 2 <= 5625;
  const key = (A ? 1 : 0) + '' + (B ? 1 : 0) + '' + (C ? 1 : 0);
  picked[key] = !picked[key];
  draw();
};

window.checkSelf = function () {
  showAnsFlag = false;
  draw();
  const fn = parseExpr($('expr').value);
  if (!fn) {
    $('err').textContent = 'รูปแบบสมการไม่ถูกต้อง';
    return;
  }
  let score = 0;
  for (let a = 0; a < 2; a++)
    for (let b = 0; b < 2; b++)
      for (let c = 0; c < 2; c++)
        if (
          Boolean(picked[a + '' + b + '' + c]) ===
          fn(Boolean(a), Boolean(b), Boolean(c))
        )
          score++;
  $('exp').style.display = 'block';
  $('exp').textContent =
    score === 8
      ? '🎉 ยอดเยี่ยม! แรเงาถูกต้องครบทั้ง 8 โซน (8/8 คะแนนเต็ม)'
      : '📝 ได้ ' +
        score +
        '/8 โซน ลองปรับแก้ช่องที่แรเงา หรือกดปุ่ม "💡 ดูเฉลย" ครับ';
};

window.showSelfAns = function () {
  const fn = parseExpr($('expr').value);
  if (!fn) {
    $('err').textContent = 'รูปแบบสมการไม่ถูกต้อง';
    return;
  }
  showAnsFlag = true;
  draw();
  $('exp').style.display = 'block';
  $('exp').textContent =
    '💡 เฉลย: พื้นที่สีเขียวคือคำตอบที่ถูกต้องของสมการ ' + $('expr').value;
};

window.checkRev = function () {
  const userFn = parseExpr($('expr').value),
    ansFn = parseExpr(targetExpr);
  if (!userFn) {
    $('err').textContent = 'รูปแบบสมการไม่ถูกต้อง';
    return;
  }
  let ok = true;
  for (let a = 0; a < 2; a++)
    for (let b = 0; b < 2; b++)
      for (let c = 0; c < 2; c++)
        if (
          userFn(Boolean(a), Boolean(b), Boolean(c)) !==
          ansFn(Boolean(a), Boolean(b), Boolean(c))
        )
          ok = false;
  $('exp').style.display = 'block';
  $('exp').textContent = ok
    ? '🎉 ถูกต้อง! สมการของคุณตรงกับภาพทุกประการ (เฉลยมาตรฐาน: ' +
      targetExpr +
      ')'
    : '❌ ยังไม่ตรงกับภาพ ลองสังเกตพื้นที่สีม่วง หรือกด "💡 ดูเฉลยสมการ" ครับ';
};

window.showRevAns = function () {
  $('expr').value = targetExpr;
  $('exp').style.display = 'block';
  $('exp').textContent =
    '💡 เฉลยสมการของภาพสีม่วงนี้คือ: ' +
    targetExpr +
    '\n(ลองกดปุ่ม "สุ่มโจทย์" เพื่อฝึกข้อถัดไปได้เลยครับ)';
};

window.makeHwLink = function () {
  const title = encodeURIComponent(
    $('hwTitle').value.trim() || 'ใบงานเรื่องเซต'
  );
  const tasks = $('hwList')
    .value.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (tasks.length === 0) return;
  const qStr = encodeURIComponent(tasks.join('|'));
  const baseUrl = window.location.href.split('?')[0];
  const fullUrl = baseUrl + '?t=' + title + '&q=' + qStr;
  $('hwLinkBox').style.display = 'block';
  $('hwLinkBox').textContent =
    '✅ คัดลอกลิงก์ด้านล่างนี้ส่งให้นักเรียนในแชตได้เลยครับ:\n\n' + fullUrl;
};

window.submitHwStep = function () {
  const name = $('stName').value.trim();
  if (!name) {
    alert('กรุณาพิมพ์ชื่อ-นามสกุล และเลขที่ก่อนส่งคำตอบครับ');
    return;
  }
  const fn = parseExpr(hwTasks[hwCur]);
  let ok = true;
  for (let a = 0; a < 2; a++)
    for (let b = 0; b < 2; b++)
      for (let c = 0; c < 2; c++)
        if (
          Boolean(picked[a + '' + b + '' + c]) !==
          fn(Boolean(a), Boolean(b), Boolean(c))
        )
          ok = false;
  if (ok) hwScore++;
  hwCur++;
  picked = {};
  if (hwCur < hwTasks.length) {
    $('stQText').textContent =
      'ข้อที่ ' +
      (hwCur + 1) +
      ' จาก ' +
      hwTasks.length +
      ' : จงแรเงา ' +
      hwTasks[hwCur];
    draw();
  } else {
    $('btnNextHw').style.display = 'none';
    $('stQText').textContent = '🎉 ทำใบงานครบทุกข้อแล้ว!';
    $('stSummary').style.display = 'block';
    $('stSummary').textContent =
      '📋 สรุปผลการส่งงาน (คัดลอกข้อความนี้ส่งให้ครูในแชต)\n----------------------------------\nใบงาน: ' +
      $('stTitle').textContent +
      '\nผู้ส่ง: ' +
      name +
      '\nคะแนนที่ได้: ' +
      hwScore +
      ' / ' +
      hwTasks.length +
      ' คะแนน';
    draw();
  }
};

window.drawNumbers = function (ctx) {
  const v = (id) => Number($(id).value) || 0;
  const vals = {
    n100: v('n100'),
    n010: v('n010'),
    n001: v('n001'),
    n110: v('n110'),
    n101: v('n101'),
    n011: v('n011'),
    n111: v('n111'),
    n000: v('n000'),
  };
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  const pts = new Array(
    new Array(vals.n100, 115, 115),
    new Array(vals.n010, 245, 115),
    new Array(vals.n001, 180, 225),
    new Array(vals.n110, 180, 105),
    new Array(vals.n101, 138, 168),
    new Array(vals.n011, 222, 168),
    new Array(vals.n111, 180, 148),
    new Array(vals.n000, 320, 295)
  );
  pts.forEach((p) => ctx.fillText(p[0], p[1], p[2]));
  ctx.textAlign = 'left';
  const nA = vals.n100 + vals.n110 + vals.n101 + vals.n111,
    nB = vals.n010 + vals.n110 + vals.n011 + vals.n111,
    nC = vals.n001 + vals.n101 + vals.n011 + vals.n111;
  const nABC =
    vals.n100 +
    vals.n010 +
    vals.n001 +
    vals.n110 +
    vals.n101 +
    vals.n011 +
    vals.n111;
  $('numRes').textContent =
    '📊 เฉลยการคำนวณจากแผนภาพ:\nn(A) = ' +
    nA +
    ' | n(B) = ' +
    nB +
    ' | n(C) = ' +
    nC +
    '\nn(A ∪ B ∪ C) = ' +
    nABC +
    '\nn(U) ทั้งหมด = ' +
    (nABC + vals.n000);
};

window.loadWordProb = function (id) {
  $('wordProbText').style.display = 'block';
  if (id === 1) {
    $('wordProbText').textContent =
      '📋 โจทย์: สำรวจนักเรียน 50 คน ชอบฟุตบอล (A) 22 คน, บาสฯ (B) 19 คน, วอลเลย์ฯ (C) 16 คน ชอบทั้ง 3 กีฬา 5 คน, ฟุตบอลและบาสฯ 9 คน, ฟุตบอลและวอลเลย์ฯ 8 คน, บาสฯ และวอลเลย์ฯ 7 คน';
    $('n111').value = 5;
    $('n110').value = 4;
    $('n101').value = 3;
    $('n011').value = 2;
    $('n100').value = 10;
    $('n010').value = 8;
    $('n001').value = 6;
    $('n000').value = 12;
  } else {
    $('wordProbText').textContent =
      '📋 โจทย์: สำรวจนักเรียน 40 คน ชอบคณิต (A) 20 คน, อังกฤษ (B) 18 คน, วิทย์ (C) 15 คน ชอบทั้ง 3 วิชา 4 คน, คณิตและอังกฤษ 7 คน, คณิตและวิทย์ 6 คน, อังกฤษและวิทย์ 5 คน ไม่ชอบเลย 3 คน';
    $('n111').value = 4;
    $('n110').value = 3;
    $('n101').value = 2;
    $('n011').value = 1;
    $('n100').value = 11;
    $('n010').value = 10;
    $('n001').value = 8;
    $('n000').value = 1;
  }
  draw();
};

window.calc = function () {
  const p = (s) =>
    Array.from(
      new Set(
        s
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
      )
    );
  const A = p($('sA').value),
    B = p($('sB').value);
  const u = Array.from(new Set(A.concat(B))),
    inter = A.filter((x) => B.includes(x)),
    dAB = A.filter((x) => !B.includes(x)),
    dBA = B.filter((x) => !A.includes(x));
  let ps = '';
  if (A.length <= 5) {
    const subs = A.reduce(
      (a, v) => a.concat(a.map((s) => s.concat(v))),
      new Array(new Array())
    );
    ps =
      '{ ' +
      subs.map((s) => (s.length ? '{' + s.join(', ') + '}' : '∅')).join(', ') +
      ' }';
  } else {
    ps = '(2^' + A.length + ' = ' + Math.pow(2, A.length) + ' สับเซต)';
  }
  $('res').textContent =
    '💡 เฉลยการคำนวณเซต:\nA ∪ B : { ' +
    (u.join(', ') || '∅') +
    ' } (' +
    u.length +
    ' ตัว)\nA ∩ B : { ' +
    (inter.join(', ') || '∅') +
    ' } (' +
    inter.length +
    ' ตัว)\nA - B : { ' +
    (dAB.join(', ') || '∅') +
    ' }\nB - A : { ' +
    (dBA.join(', ') || '∅') +
    ' }\nn(P(A)) : ' +
    Math.pow(2, A.length) +
    ' สับเซต\nP(A) : ' +
    ps;
};

const params = new URLSearchParams(window.location.search);
if (params.has('q')) {
  $('helpModal').style.display = 'none';
  $('modeBar').style.display = 'none';
  $('mainTitle').textContent = '📝 ใบงานออนไลน์ (ส่งคำตอบให้ครูผู้สอน)';
  $('stTitle').textContent = params.get('t') || 'ใบงานเรื่องเซต';
  hwTasks = params.get('q').split('|').filter(Boolean);
  $('stQText').textContent =
    'ข้อที่ 1 จาก ' + hwTasks.length + ' : จงแรเงา ' + hwTasks[0];
  setMode('student');
} else {
  calc();
  setMode('calc');
}
