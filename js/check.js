/* 手間のかかる作業の書き出し。計算はこの画面の中だけで行い、通信も保存もしない */
(function () {
  'use strict';
  var TASKS = [
    ['見積書をつくる', '過去の見積書を探す時間も含めて'],
    ['請求書・納品書をつくる', ''],
    ['伝票・レシートを入力する', '1枚ごとの時間でも構いません'],
    ['注文を表に書き写す', '電話・FAX・メールなど'],
    ['勤怠・残業を集計する', ''],
    ['問い合わせに返信する', 'メール・電話の折り返しなど'],
    ['書類や手順を探す・聞かれて答える', ''],
    ['そのほかの、くり返す作業', '']
  ];
  var SAMPLE = [[40, 12, 1], [15, 30, 1], [3, 120, 1], [10, 40, 1], [180, 1, 1], [10, 40, 1], [10, 30, 2], []];
  function $(id) { return document.getElementById(id); }
  function num(el) { var v = parseFloat(String(el.value).replace(/[０-９．]/g, function (c) { return c === '．' ? '.' : String.fromCharCode(c.charCodeAt(0) - 65248); })); return isFinite(v) && v > 0 ? v : 0; }
  function hrs(h) { return (h >= 100 ? Math.round(h) : Math.round(h * 10) / 10).toLocaleString('ja-JP') + '時間'; }
  var box = $('ck-rows'), rows = [];
  TASKS.forEach(function (t, i) {
    var r = document.createElement('div'); r.className = 'ck-row'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', t[0]);
    var nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = t[0];
    if (t[1]) { var s = document.createElement('small'); s.textContent = t[1]; nm.appendChild(s); }
    r.appendChild(nm);
    var ins = [['1回（分）', '分'], ['月の回数', '回'], ['人数', '人']].map(function (l, k) {
      var lb = document.createElement('label'), sp = document.createElement('span'), inp = document.createElement('input');
      sp.textContent = l[0]; inp.type = 'text'; inp.inputMode = 'decimal'; inp.maxLength = 6; inp.autocomplete = 'off';
      inp.setAttribute('aria-label', t[0] + '：' + l[0]); if (k === 2) { inp.placeholder = '1'; }
      inp.addEventListener('input', calc); lb.appendChild(sp); lb.appendChild(inp); r.appendChild(lb); return inp;
    });
    var out = document.createElement('output'); r.appendChild(out); box.appendChild(r);
    rows.push({ name: t[0], ins: ins, out: out });
  });
  var top = null, list = [], total = 0;
  function calc() {
    list = []; total = 0;
    rows.forEach(function (r) {
      var h = num(r.ins[0]) * num(r.ins[1]) * (num(r.ins[2]) || 1) / 60;
      r.out.textContent = h > 0 ? '月' + hrs(h) : '';
      if (h > 0) { list.push({ name: r.name, h: h }); total += h; }
    });
    list.sort(function (a, b) { return b.h - a.h; }); top = list[0] || null;
    $('ck-total').textContent = hrs(total);
    var bars = $('ck-bars'); bars.textContent = '';
    list.forEach(function (x) {
      var li = document.createElement('li'), n = document.createElement('span'), i = document.createElement('i'), e = document.createElement('em');
      n.textContent = x.name; i.style.width = (x.h / top.h * 100) + '%'; e.textContent = hrs(x.h);
      li.appendChild(n); li.appendChild(i); li.appendChild(e); bars.appendChild(li);
    });
    $('ck-first').textContent = top ? '一番時間がかかっているのは「' + top.name + '」です。最初に見直す候補になります。' : '数字を入れると、最初に見直す候補が出ます。';
    ['ck-if', 'ck-out', 'ck-hint'].forEach(function (id) { $(id).hidden = !top; });
    $('ck-copied').textContent = ''; save();
  }
  function save() {
    var p = +$('ck-rate').value; $('ck-rate-v').textContent = p; $('ck-rate').style.setProperty('--fill', (p - 10) / 60 * 100 + '%');
    if (top) { $('ck-save').textContent = hrs(top.h * p / 100); $('ck-save-y').textContent = hrs(top.h * p / 100 * 12); }
  }
  $('ck-rate').addEventListener('input', save);
  $('ck-sample').addEventListener('click', function () { rows.forEach(function (r, i) { r.ins.forEach(function (el, k) { el.value = SAMPLE[i][k] || ''; }); }); calc(); });
  $('ck-clear').addEventListener('click', function () { rows.forEach(function (r) { r.ins.forEach(function (el) { el.value = ''; }); }); calc(); });
  $('ck-copy').addEventListener('click', function () {
    var t = '【作業の書き出し】合計 月' + hrs(total) + '\n' + list.map(function (x) { return '・' + x.name + '：月' + hrs(x.h); }).join('\n');
    function done(ok) { $('ck-copied').textContent = ok ? 'コピーしました' : 'コピーできませんでした。画面の内容をお使いください'; }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); }); } else { done(false); }
  });
  calc();
})();
