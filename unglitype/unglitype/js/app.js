/* UngliType application: routing, shared typing test, and the four pillars. No frameworks. */
(function () {
  'use strict';
  var E = window.UngliEngine, D = window.UngliData;
  var main = document.getElementById('app');
  var staticHome = main.innerHTML;
  var PREFIX = 'ungli:';
  var active = null; // {isLive(), stop()} for the test currently running

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(sec) {
    sec = Math.max(0, Math.ceil(sec));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function round(n, d) { var p = Math.pow(10, d || 0); return Math.round(n * p) / p; }
  function todayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function setText(host, sel, v) { var n = host.querySelector(sel); if (n) n.textContent = v; }

  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(PREFIX + k); return v === null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); return true; }
      catch (e) { return false; }
    },
    clearAll: function () {
      Object.keys(localStorage).filter(function (k) { return k.indexOf(PREFIX) === 0; })
        .forEach(function (k) { localStorage.removeItem(k); });
    }
  };

  /* ---------- settings and themes ---------- */
  var PRESETS = {
    beginner: { showKeyboard: true, reducedMotion: true, fontSize: 'lg' },
    standard: { showKeyboard: true, reducedMotion: false, fontSize: 'md' },
    advanced: { showKeyboard: false, reducedMotion: false, fontSize: 'md' }
  };
  function getSettings() {
    return Object.assign({ preset: 'standard', showKeyboard: true, reducedMotion: false, fontSize: 'md' }, store.get('settings', {}));
  }
  function saveSettings(patch) {
    store.set('settings', Object.assign(getSettings(), patch));
    applySettings();
  }
  function applySettings() {
    var s = getSettings(), h = document.documentElement;
    h.dataset.font = s.fontSize;
    h.classList.toggle('reduced-motion', !!s.reducedMotion);
  }
  function setTheme(id) {
    if (!D.THEMES.some(function (t) { return t.id === id; })) return;
    document.documentElement.dataset.theme = id;
    store.set('theme', id);
  }

  /* ---------- stored data ---------- */
  function getTests() { return store.get('tests', []); }
  function saveTest(rec) {
    var t = getTests();
    t.push(rec);
    if (t.length > 500) t = t.slice(-500);
    store.set('tests', t);
  }
  function keyAcc(s) { return s.c / s.a * 100; }
  function weakKeys(max) {
    var st = store.get('keys', {});
    return Object.keys(st)
      .filter(function (k) { return st[k].a >= 5 && keyAcc(st[k]) < 90; })
      .sort(function (x, y) { return keyAcc(st[x]) - keyAcc(st[y]); })
      .slice(0, max || 3);
  }
  function mergeKeys(delta) {
    var st = store.get('keys', {});
    Object.keys(delta).forEach(function (k) {
      var r = st[k] || { a: 0, c: 0 };
      r.a += delta[k].a; r.c += delta[k].c;
      st[k] = r;
    });
    store.set('keys', st);
  }
  function heatLevel(r) {
    if (!r || r.a < 5) return { id: 'nodata', label: 'Not enough data' };
    var a = keyAcc(r);
    if (a >= 95) return { id: 'strong', label: 'Strong' };
    if (a >= 90) return { id: 'good', label: 'Good' };
    if (a >= 80) return { id: 'average', label: 'Average' };
    if (a >= 60) return { id: 'weak', label: 'Weak' };
    return { id: 'attention', label: 'Needs attention' };
  }

  /* ---------- text generation ---------- */
  function makeText(count, weak) {
    var pool = D.WORDS;
    var focus = (weak && weak.length) ? pool.filter(function (w) {
      return w.split('').some(function (c) { return weak.indexOf(c) >= 0; });
    }) : [];
    var out = [];
    for (var i = 0; i < count; i++) {
      out.push(focus.length && Math.random() < 0.6 ? pick(focus) : pick(pool));
    }
    return out.join(' ');
  }
  // Same text for everyone on the same date (seeded generator, not random).
  function dailyText(dateKey) {
    var seed = 0;
    for (var i = 0; i < dateKey.length; i++) seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
    var out = [];
    for (var j = 0; j < 50; j++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      out.push(D.WORDS[seed % D.WORDS.length]);
    }
    return out.join(' ');
  }

  /* ---------- keyboard ---------- */
  var ROWS = ['`1234567890-=', 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'];
  var FINGER = {};
  function setF(f, chars) { for (var i = 0; i < chars.length; i++) FINGER[chars[i]] = f; }
  setF('lp', '`1qaz');
  setF('lr', '2wsx');
  setF('lm', '3edc');
  setF('li', '45rtfgvb');
  setF('ri', '67yuhjnm');
  setF('rm', 'ik,8');
  setF('rr', 'ol.9');
  setF('rp', "0-=p[]';/");

  function buildKeyboard(host, withPct) {
    var rows = ROWS.map(function (row) {
      return '<div class="kb-row">' + row.split('').map(function (c) {
        return '<button type="button" tabindex="-1" class="key finger-' + FINGER[c] + '" data-k="' + esc(c) +
          '" aria-label="' + esc(c) + '">' + esc(c.toUpperCase()) +
          (withPct ? '<small class="pct"></small>' : '') + '</button>';
      }).join('') + '</div>';
    }).join('');
    host.innerHTML = '<div class="keyboard" role="group" aria-label="Keyboard">' + rows +
      '<div class="kb-row"><button type="button" tabindex="-1" class="key key-space finger-th" data-k=" " aria-label="space">Space</button></div></div>';
    return host;
  }
  function highlightKey(host, ch) {
    if (!host) return;
    var keys = host.querySelectorAll('.key');
    for (var i = 0; i < keys.length; i++) keys[i].classList.remove('target');
    if (!ch) return;
    var c = ch === ' ' ? ' ' : ch.toLowerCase();
    for (var j = 0; j < keys.length; j++) {
      if (keys[j].dataset.k === c) { keys[j].classList.add('target'); break; }
    }
  }

  /* ---------- shared typing test ----------
   * opts: text, limitSeconds (0/null = none), label, subtitle, key (groups personal bests),
   *       lang ('en'|'hi'), ghostWpm, note, onDone(stats, record) -> html|null, restart()
   */
  function runTest(host, o) {
    if (active) { active.stop(); active = null; }
    var s = getSettings();
    var text = o.text;
    var targetUnits = E.units(text);
    var N = targetUnits.length;
    var hi = o.lang === 'hi';
    var limit = o.limitSeconds || 0;
    var ghostWpm = o.ghostWpm || 0;

    var targetHTML = targetUnits.map(function (u, i) {
      return '<span data-i="' + i + '">' + (u === ' ' ? '&nbsp;' : esc(u)) + '</span>';
    }).join('');

    host.innerHTML =
      '<section class="test" aria-labelledby="test-title">' +
        '<div class="test-head"><h2 id="test-title">' + esc(o.label) + '</h2>' +
        (o.subtitle ? '<p class="muted">' + esc(o.subtitle) + '</p>' : '') + '</div>' +
        '<div class="live">' +
          '<div><span class="k">Net WPM</span><strong id="l-wpm">0</strong></div>' +
          '<div><span class="k">Accuracy</span><strong id="l-acc">100%</strong></div>' +
          '<div><span class="k">' + (limit ? 'Time left' : 'Progress') + '</span><strong id="l-time">' +
            (limit ? fmt(limit) : '0%') + '</strong></div>' +
          (ghostWpm ? '<div><span class="k">Ghost</span><strong id="l-ghost">0%</strong></div>' : '') +
        '</div>' +
        (ghostWpm ? '<div class="bar" aria-hidden="true"><div id="ghost-bar" class="bar-fill ghost"></div></div>' : '') +
        '<div class="bar" aria-hidden="true"><div id="prog-bar" class="bar-fill"></div></div>' +
        '<div id="target" class="target' + (hi ? ' lang-hi' : '') + '" lang="' + (hi ? 'hi' : 'en') + '">' + targetHTML + '</div>' +
        '<label class="sr-only" for="typing-input">Type the text shown above</label>' +
        '<input id="typing-input" class="typing-input" type="text" autocomplete="off" autocapitalize="off" ' +
          'autocorrect="off" spellcheck="false" lang="' + (hi ? 'hi' : 'en') + '" aria-describedby="target">' +
        '<div class="actions"><button type="button" class="btn" id="restart">Restart (Esc)</button>' +
          '<span class="muted small">Paste is disabled so every keystroke counts.</span></div>' +
        (s.showKeyboard ? '<div id="kb"></div>' : '') +
      '</section>';

    var input = $('#typing-input', host);
    var spans = $('#target', host).children;
    var kbHost = s.showKeyboard ? buildKeyboard($('#kb', host), false) : null;

    var typed = [];
    var keystrokes = 0, correctKeys = 0;
    var t0 = 0, finished = false, prevN = 0, lastLen = 0;
    var samples = [], mistakes = {}, keyDelta = {}, timers = [];

    function elapsed() { return t0 ? (Date.now() - t0) / 1000 : 0; }

    function paint() {
      var n = typed.length;
      var from = Math.max(0, Math.min(prevN, n) - 1);
      var to = Math.min(N - 1, Math.max(prevN, n) + 1);
      for (var i = from; i <= to; i++) {
        var cls = '';
        if (i < n) cls = typed[i] === targetUnits[i] ? 'ok' : 'bad';
        else if (i === n) cls = 'cur';
        spans[i].className = cls;
      }
      prevN = n;
    }

    function live() {
      var el = Math.max(elapsed(), 5); // 5 s floor so early numbers are not wild
      var ev = E.evaluate(text, typed.join(''));
      setText(host, '#l-wpm', Math.round(ev.correct / 5 / (el / 60)) || 0);
      setText(host, '#l-acc', (keystrokes ? Math.round(correctKeys / keystrokes * 100) : 100) + '%');
      if (limit) setText(host, '#l-time', fmt(limit - elapsed()));
      else setText(host, '#l-time', (N ? Math.min(100, Math.round(typed.length / N * 100)) : 0) + '%');
      var prog = limit ? Math.min(100, elapsed() / limit * 100) : (N ? Math.min(100, typed.length / N * 100) : 0);
      var pb = $('#prog-bar', host); if (pb) pb.style.width = prog + '%';
      if (ghostWpm) {
        var gp = N ? Math.min(100, (ghostWpm * 5 * elapsed() / 60) / Math.max(1, text.length) * 100) : 0;
        var gb = $('#ghost-bar', host); if (gb) gb.style.width = gp + '%';
        setText(host, '#l-ghost', Math.round(gp) + '%');
      }
    }

    function sample() {
      var n = typed.length;
      samples.push(Math.max(0, (n - lastLen) / 5 * 60));
      lastLen = n;
    }

    function start() {
      if (t0) return;
      t0 = Date.now();
      timers.push(setInterval(function () {
        live();
        if (limit && elapsed() >= limit) finish();
      }, 250));
      timers.push(setInterval(sample, 1000));
    }

    function stopTimers() { timers.forEach(clearInterval); timers = []; }

    function onKey(e) { if (e.key === 'Escape') restartClicked(); }
    document.addEventListener('keydown', onKey);

    function cleanup() {
      stopTimers();
      document.removeEventListener('keydown', onKey);
    }

    active = {
      isLive: function () { return !finished && t0 > 0; },
      stop: function () { cleanup(); }
    };

    function finish() {
      if (finished) return;
      finished = true;
      stopTimers();
      document.removeEventListener('keydown', onKey);
      active = null;
      input.disabled = true;
      // 3 s floor: a result timed in milliseconds would show impossible speeds.
      var el = Math.max(3, (limit && elapsed() >= limit) ? limit : elapsed());
      var stats = E.computeStats({
        targetText: text,
        typedText: typed.join(''),
        keystrokes: keystrokes,
        correctKeystrokes: correctKeys,
        seconds: el,
        samples: samples
      });
      var prevBest = null;
      if (o.key) {
        getTests().forEach(function (t) {
          if (t.key === o.key && (prevBest === null || t.net > prevBest)) prevBest = t.net;
        });
      }
      var record = {
        day: todayKey(), key: o.key || 'practice', label: o.label,
        net: stats.net, gross: stats.gross, raw: stats.raw, accuracy: stats.accuracy,
        consistency: stats.consistency, words: stats.words, correct: stats.correct,
        seconds: round(el, 1), lang: o.lang || 'en'
      };
      saveTest(record);
      mergeKeys(keyDelta);
      var extra = o.onDone ? o.onDone(stats, record) : null;
      renderResult(host, stats, { prevBest: prevBest, mistakes: mistakes, samples: samples, o: o, extra: extra });
    }

    function restartClicked() {
      if (!finished && t0 && !confirm('Restart this test? The current attempt will not be saved.')) return;
      cleanup();
      active = null;
      if (o.restart) o.restart(); else location.reload();
    }

    input.addEventListener('paste', function (e) { e.preventDefault(); });
    input.addEventListener('drop', function (e) { e.preventDefault(); });
    $('#restart', host).addEventListener('click', restartClicked);

    input.addEventListener('input', function () {
      if (finished) { input.value = typed.join(''); return; }
      var cur = E.units(input.value);
      if (cur.length > typed.length) {
        if (!t0) start();
        for (var k = typed.length; k < cur.length; k++) {
          var exp = targetUnits[k];
          if (exp === undefined) { keystrokes++; continue; }
          var ok = cur[k] === exp;
          keystrokes++;
          if (ok) correctKeys++;
          else mistakes[exp] = (mistakes[exp] || 0) + 1;
          var kk = exp.toLowerCase();
          if (exp !== ' ' && kk.length === 1) {
            var r = keyDelta[kk] || { a: 0, c: 0 };
            r.a++; if (ok) r.c++;
            keyDelta[kk] = r;
          }
        }
      }
      typed = cur;
      paint();
      live();
      highlightKey(kbHost, targetUnits[typed.length]);
      if (N > 0 && typed.length >= N) finish();
    });

    paint();
    highlightKey(kbHost, targetUnits[0]);
  }

  function renderResult(host, st, ctx) {
    var best = ctx.prevBest;
    var samples = ctx.samples.length ? ctx.samples : [0];
    var maxY = Math.max.apply(null, samples.concat([10]));
    var pts = samples.map(function (v, i) {
      var x = samples.length > 1 ? (i / (samples.length - 1)) * 300 : 0;
      var y = 80 - (v / maxY) * 70;
      return round(x, 1) + ',' + round(y, 1);
    }).join(' ');
    var errs = Object.keys(ctx.mistakes)
      .sort(function (a, b) { return ctx.mistakes[b] - ctx.mistakes[a]; })
      .slice(0, 5)
      .map(function (k) { return '<li><kbd>' + esc(k) + '</kbd> missed ' + ctx.mistakes[k] + ' time(s)</li>'; })
      .join('') || '<li>No mistakes on any key.</li>';
    var pbText = '';
    if (best !== null) {
      pbText = st.net > best ? '<p class="pb">New personal best in this mode!</p>'
        : '<p class="muted">Your best net WPM in this mode is ' + best + '.</p>';
    }
    var summary = 'UngliType: ' + st.net + ' net WPM, ' + st.accuracy + '% accuracy (' + ctx.o.label + ')';
    host.innerHTML =
      '<section class="result" aria-labelledby="res-title">' +
        '<h2 id="res-title">Result: ' + esc(ctx.o.label) + '</h2>' +
        (ctx.o.note ? '<p class="note">' + esc(ctx.o.note) + '</p>' : '') +
        '<div class="result-main">' +
          '<div class="big"><strong>' + st.net + '</strong><span>Net WPM</span></div>' +
          '<div class="big"><strong>' + st.accuracy + '%</strong><span>Accuracy</span></div>' +
          '<div class="big"><strong>' + (st.consistency === null ? '—' : st.consistency + '%') + '</strong><span>Consistency</span></div>' +
        '</div>' +
        pbText +
        '<dl class="grid-stats">' +
          '<div><dt>Gross WPM</dt><dd>' + st.gross + '</dd></div>' +
          '<div><dt>Raw WPM</dt><dd>' + st.raw + '</dd></div>' +
          '<div><dt>Correct characters</dt><dd>' + st.correct + '</dd></div>' +
          '<div><dt>Incorrect characters</dt><dd>' + st.incorrect + '</dd></div>' +
          '<div><dt>Extra characters</dt><dd>' + st.extra + '</dd></div>' +
          '<div><dt>Untyped characters</dt><dd>' + st.untyped + '</dd></div>' +
          '<div><dt>Words (chars / 5)</dt><dd>' + st.words + '</dd></div>' +
          '<div><dt>Time</dt><dd>' + st.seconds + ' s</dd></div>' +
        '</dl>' +
        (ctx.extra ? '<div class="extra">' + ctx.extra + '</div>' : '') +
        '<h3>Speed over time</h3>' +
        '<svg class="graph" viewBox="0 0 300 80" role="img" aria-label="Words per minute by second"><polyline fill="none" stroke="currentColor" stroke-width="2" points="' + pts + '"/></svg>' +
        '<h3>Error analysis</h3><ul class="errs">' + errs + '</ul>' +
        '<div class="actions wrap">' +
          '<button type="button" class="btn" id="r-retake">Retake test</button>' +
          '<a class="btn" href="#/practice?src=weak">Practise weak keys</a>' +
          '<button type="button" class="btn" id="r-share">Copy result</button>' +
          '<a class="btn" href="#/progress">Full statistics</a>' +
        '</div>' +
        '<p id="r-status" class="muted small" role="status"></p>' +
      '</section>';
    $('#r-retake', host).addEventListener('click', function () { if (ctx.o.restart) ctx.o.restart(); });
    $('#r-share', host).addEventListener('click', function () {
      var st2 = $('#r-status', host);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(function () { st2.textContent = 'Copied to clipboard.'; },
          function () { st2.textContent = 'Could not copy. Select the text manually: ' + summary; });
      } else {
        st2.textContent = summary;
      }
    });
  }

  /* ---------- Home is static HTML in index.html (good for SEO) ---------- */
  function viewHome() { main.innerHTML = staticHome; }

  /* ---------- PRACTICE ---------- */
  function viewPractice(host, params) {
    var src0 = params.src || 'random';
    host.innerHTML =
      '<section class="page"><h1>Practice</h1>' +
      '<p class="lead">Pick a test type and source. Results are saved on this device so you can track progress.</p>' +
      '<form id="pf" class="panel setup" aria-label="Practice setup">' +
        '<fieldset><legend>Test type</legend>' +
          '<label class="chip"><input type="radio" name="ptype" value="time" checked> Timed</label>' +
          '<label class="chip"><input type="radio" name="ptype" value="words"> Word count</label>' +
          '<label class="chip"><input type="radio" name="ptype" value="text"> Passage</label>' +
        '</fieldset>' +
        '<label>Amount <select id="pamt"></select></label>' +
        '<label>Source <select id="psrc">' +
          '<option value="random">Random words</option>' +
          '<option value="sentences">Sentences</option>' +
          '<option value="paragraphs">Paragraphs</option>' +
          '<option value="weak">Weak-key focus</option>' +
          '<option value="custom">My own text</option>' +
        '</select></label>' +
        '<label id="custom-wrap" hidden>Your text (up to 2000 characters)' +
          '<textarea id="ptext" maxlength="2000" rows="4"></textarea></label>' +
        '<p class="muted small" id="weak-note"></p>' +
        '<button class="btn primary" type="submit">Start test</button>' +
      '</form>' +
      '<div id="ptest"></div></section>';

    var typeInputs = host.querySelectorAll('input[name="ptype"]');
    var amt = $('#pamt', host), src = $('#psrc', host), form = $('#pf', host);
    var customWrap = $('#custom-wrap', host), ptest = $('#ptest', host);
    src.value = src0;

    function fillAmounts() {
      var type = host.querySelector('input[name="ptype"]:checked').value;
      var opts = type === 'time' ? [[15, '15 seconds'], [30, '30 seconds'], [60, '60 seconds'], [120, '120 seconds']]
        : type === 'words' ? [[10, '10 words'], [25, '25 words'], [50, '50 words'], [100, '100 words']]
        : [[0, 'No time limit'], [120, '2 minutes'], [300, '5 minutes'], [600, '10 minutes']];
      amt.innerHTML = opts.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('');
      if (type === 'time') amt.value = '60'; else if (type === 'words') amt.value = '25'; else amt.value = '0';
    }
    function syncCustom() { customWrap.hidden = src.value !== 'custom'; }
    typeInputs.forEach(function (r) { r.addEventListener('change', fillAmounts); });
    src.addEventListener('change', syncCustom);
    fillAmounts(); syncCustom();
    var weak = weakKeys(3);
    $('#weak-note', host).textContent = weak.length
      ? 'Weak keys right now: ' + weak.join(', ').toUpperCase() + '.'
      : 'Weak-key focus needs at least 5 attempts on a key. Random words are used until then.';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var type = host.querySelector('input[name="ptype"]:checked').value;
      var n = parseInt(amt.value, 10) || 0;
      var source = src.value;
      var custom = $('#ptext', host).value.trim();
      if (source === 'custom' && !custom) { alert('Paste or type some text first, or choose another source.'); return; }
      startPractice(ptest, { type: type, amount: n, source: source, custom: custom });
      ptest.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function startPractice(host, p) {
    var weak = weakKeys(3);
    var source = p.source;
    if (source === 'weak' && !weak.length) source = 'random';
    var text, limit = 0, key, label;
    var lowerType = p.type;
    if (lowerType === 'time') { limit = p.amount; key = 'time-' + p.amount; label = p.amount + '-second test'; }
    else if (lowerType === 'words') { key = 'words-' + p.amount; label = p.amount + '-word test'; }
    else { limit = p.amount; key = 'passage'; label = 'Passage test' + (p.amount ? ' (' + Math.round(p.amount / 60) + ' min limit)' : ''); }

    if (source === 'custom') text = p.custom;
    else if (source === 'sentences') text = Array.from({ length: 6 }, function () { return pick(D.SENTENCES); }).join(' ');
    else if (source === 'paragraphs') text = pick(D.PARAGRAPHS);
    else text = makeText(lowerType === 'words' ? p.amount : (lowerType === 'time' ? 300 : 150), source === 'weak' ? weak : []);

    if (lowerType === 'words' && source !== 'custom' && source !== 'paragraphs' && source !== 'sentences') {
      text = makeText(p.amount, source === 'weak' ? weak : []);
    }
    runTest(host, {
      text: text, limitSeconds: limit, label: label, key: key,
      subtitle: source === 'weak' ? 'Focused on your weak keys' : '',
      restart: function () { startPractice(host, p); }
    });
  }

  /* ---------- LEARN ---------- */
  function lessonStore() { return store.get('lessons', {}); }
  function starsFor(st, level) {
    var target = D.LEARN.targetWpmByLevel[level] || 10;
    var s = 1;
    if (st.accuracy >= D.LEARN.basicAcc) s = 2;
    if (st.accuracy >= D.LEARN.targetAcc) s = 3;
    if (st.net >= target && st.accuracy >= D.LEARN.targetAcc) s = 4;
    if (st.net >= target + D.LEARN.masterBonusWpm && st.accuracy >= D.LEARN.masterAcc) s = 5;
    return s;
  }
  function viewLearn(host, params) {
    if (params.lesson) return viewLesson(host, params.lesson);
    var prog = lessonStore();
    var done = D.LESSONS.filter(function (l) { return prog[l.id] && prog[l.id].stars >= 1; }).length;
    var html = '<section class="page"><h1>Learn touch typing</h1>' +
      '<p class="lead">Work through the lessons in order. Each lesson shows the keys to focus on, and you earn stars for accuracy and speed.</p>' +
      '<p><strong>' + done + ' of ' + D.LESSONS.length + '</strong> lessons completed.</p>';
    D.LEVELS.forEach(function (name, lvl) {
      var items = D.LESSONS.filter(function (l) { return l.level === lvl; });
      if (!items.length) return;
      html += '<h2>Level ' + (lvl + 1) + ': ' + name + '</h2><div class="cards">';
      items.forEach(function (l) {
        var stars = (prog[l.id] && prog[l.id].stars) || 0;
        html += '<a class="card lesson" href="#/learn?lesson=' + l.id + '">' +
          '<strong>' + esc(l.title) + '</strong>' +
          '<span class="stars" aria-label="' + stars + ' of 5 stars">' + '★'.repeat(stars) + '☆'.repeat(5 - stars) + '</span>' +
          '<span class="muted small">' + esc(l.objective) + '</span></a>';
      });
      html += '</div>';
    });
    host.innerHTML = html + '</section>';
  }
  function viewLesson(host, id) {
    var idx = D.LESSONS.findIndex(function (l) { return l.id === id; });
    if (idx < 0) { location.hash = '#/learn'; return; }
    var l = D.LESSONS[idx];
    var next = D.LESSONS[idx + 1];
    host.innerHTML =
      '<section class="page"><p><a href="#/learn">← All lessons</a></p>' +
      '<h1>Lesson ' + (idx + 1) + ': ' + esc(l.title) + '</h1>' +
      '<p class="lead">' + esc(l.objective) + '</p>' +
      '<div class="panel"><p><strong>Level:</strong> ' + esc(D.LEVELS[l.level]) + '</p>' +
      (l.keys && l.keys !== 'shift' ? '<p><strong>Target keys:</strong> <kbd>' + esc(l.keys.split('').join(' ')) + '</kbd></p>' : '') +
      '<p class="muted small">Keep your fingers on the home row. Use the finger colours on the keyboard as a guide.</p>' +
      '<div id="lk"></div></div>' +
      '<div class="actions"><button type="button" class="btn primary" id="lstart">Start lesson</button></div>' +
      '<div id="ltest"></div></section>';
    var lk = buildKeyboard($('#lk', host), false);
    var keySet = l.keys === 'shift' ? [] : l.keys.split('');
    lk.querySelectorAll('.key').forEach(function (b) {
      if (keySet.indexOf(b.dataset.k) >= 0) b.classList.add('target-set');
    });
    $('#lstart', host).addEventListener('click', function () {
      runTest($('#ltest', host), {
        text: l.text, limitSeconds: 0, label: 'Lesson ' + (idx + 1) + ': ' + l.title,
        key: 'lesson-' + l.id,
        onDone: function (st) {
          var stars = starsFor(st, l.level);
          var all = lessonStore();
          var prev = all[l.id] || { stars: 0 };
          all[l.id] = { stars: Math.max(prev.stars, stars), bestAcc: Math.max(prev.bestAcc || 0, st.accuracy), bestNet: Math.max(prev.bestNet || 0, st.net) };
          store.set('lessons', all);
          var target = D.LEARN.targetWpmByLevel[l.level];
          return '<p><strong>' + stars + ' of 5 stars</strong> this attempt. Target speed for this level: ' + target + ' net WPM. ' +
            (st.accuracy < D.LEARN.basicAcc ? 'Focus on accuracy first: slow down and aim for clean keystrokes.' :
              st.net < target ? 'Accuracy is good. Now build speed gradually.' : 'Great work.') + '</p>' +
            (next ? '<p><a class="btn" href="#/learn?lesson=' + next.id + '">Next recommended lesson: ' + esc(next.title) + '</a></p>' : '<p>You have reached the last lesson. Try the Practice section next.</p>');
        },
        restart: function () { viewLesson(host, id); }
      });
    });
  }

  /* ---------- SMART PRACTICE (inside Progress) ---------- */
  function viewSmart(host) {
    var st = store.get('keys', {});
    var tests = getTests().slice(-5);
    var weak = weakKeys(3);
    var rec = '';
    if (weak.length) {
      var top = weak[0];
      rec = 'Your accuracy on ' + top.toUpperCase() + ' is ' + Math.round(keyAcc(st[top])) + '% over ' + st[top].a + ' attempts. Practise ' +
        top.toUpperCase() + ' and the nearby keys on the same row next.';
    } else {
      rec = 'Not enough key data yet. Complete a few tests and this section will find your weak keys.';
    }
    if (tests.length === 5) {
      var cons = tests.map(function (t) { return t.consistency; }).filter(function (c) { return c !== null && c !== undefined; });
      if (cons.length && cons.reduce(function (a, b) { return a + b; }, 0) / cons.length < 70) {
        rec += ' Your last five tests show uneven speed, so try a steady 60-second timed test.';
      }
    }
    host.innerHTML =
      '<section class="page"><h2>Keyboard heatmap</h2>' +
      '<p class="lead">Based on your real keystrokes on this device. Select a key to see its details.</p>' +
      '<div id="heat"></div>' +
      '<div class="panel" id="keydetail" aria-live="polite"><p class="muted">Select a key to see its details.</p></div>' +
      '<div class="legend small">' +
        '<span class="heat-strong">Strong ≥95%</span> <span class="heat-good">Good ≥90%</span> ' +
        '<span class="heat-average">Average ≥80%</span> <span class="heat-weak">Weak ≥60%</span> ' +
        '<span class="heat-attention">Needs attention &lt;60%</span> <span class="heat-nodata">Under 5 attempts</span>' +
      '</div>' +
      '<div class="panel"><h3>Recommendation</h3><p>' + esc(rec) + '</p>' +
        '<a class="btn primary" href="#/practice?src=weak">Practise weak keys</a></div></section>';
    var heat = buildKeyboard($('#heat', host), true);
    heat.querySelectorAll('.key').forEach(function (b) {
      var k = b.dataset.k;
      if (k === ' ') return;
      var r = st[k.toLowerCase()];
      var lvl = heatLevel(r);
      b.classList.add('heat-' + lvl.id);
      var pct = $('.pct', b);
      if (pct && r && r.a >= 5) pct.textContent = Math.round(keyAcc(r)) + '%';
      b.setAttribute('aria-label', k + ': ' + lvl.label + (r ? ', ' + r.a + ' attempts' : ''));
      b.tabIndex = 0;
      b.addEventListener('click', function () {
        var d = $('#keydetail', host);
        d.innerHTML = '<h3>Key ' + esc(k.toUpperCase()) + '</h3><p>Status: <strong>' + lvl.label + '</strong></p>' +
          (r ? '<p>Attempts: ' + r.a + '<br>Correct: ' + r.c + '<br>Accuracy: ' + Math.round(keyAcc(r)) + '%</p>' : '<p class="muted">No attempts recorded yet.</p>');
      });
    });
  }

  /* ---------- PROGRESS ---------- */
  function viewProgress(host) {
    var tests = getTests();
    var n = tests.length;
    var avg = function (arr) { return arr.length ? round(arr.reduce(function (a, b) { return a + b; }, 0) / arr.length, 1) : 0; };
    var bestNet = n ? Math.max.apply(null, tests.map(function (t) { return t.net; })) : 0;
    var avgNet = avg(tests.map(function (t) { return t.net; }));
    var avgAcc = avg(tests.map(function (t) { return t.accuracy; }));
    var totalMin = round(tests.reduce(function (a, t) { return a + (t.seconds || 0); }, 0) / 60, 1);
    var totalWords = tests.reduce(function (a, t) { return a + (t.words || 0); }, 0);
    var days = {};
    tests.forEach(function (t) { days[t.day] = true; });
    var streak = 0;
    var cursor = new Date();
    if (!days[todayKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
    while (days[todayKey(cursor)]) { streak++; cursor.setDate(cursor.getDate() - 1); }

    var now = Date.now(), week = 7 * 86400000;
    var thisWeek = tests.filter(function (t) { return now - new Date(t.day).getTime() < week; });
    var lastWeek = tests.filter(function (t) { var d = now - new Date(t.day).getTime(); return d >= week && d < 2 * week; });
    var weekDelta = (thisWeek.length && lastWeek.length) ? round(avg(thisWeek.map(function (t) { return t.net; })) - avg(lastWeek.map(function (t) { return t.net; })), 1) : null;

    var cells = '';
    for (var i = 83; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var k = todayKey(d);
      var c = tests.filter(function (t) { return t.day === k; }).length;
      var lvl = c === 0 ? 0 : c < 2 ? 1 : c < 4 ? 2 : 3;
      cells += '<span class="cell lvl-' + lvl + '" title="' + k + ': ' + c + ' test(s)"></span>';
    }

    var recent = tests.slice(-15).reverse().map(function (t) {
      return '<tr><td>' + esc(t.day) + '</td><td>' + esc(t.label) + '</td><td>' + t.net + '</td><td>' + t.accuracy + '%</td><td>' + (t.consistency == null ? '—' : t.consistency + '%') + '</td></tr>';
    }).join('') || '<tr><td colspan="5">No tests yet. Start with a Practice test.</td></tr>';

    host.innerHTML =
      '<section class="page"><h1>Progress</h1>' +
      '<p class="lead">Only real sessions from this device are counted. Nothing is filled in as sample data.</p>' +
      '<div class="cards stats">' +
        '<div class="card"><span class="k">Total tests</span><strong>' + n + '</strong></div>' +
        '<div class="card"><span class="k">Best net WPM</span><strong>' + bestNet + '</strong></div>' +
        '<div class="card"><span class="k">Average net WPM</span><strong>' + avgNet + '</strong></div>' +
        '<div class="card"><span class="k">Average accuracy</span><strong>' + avgAcc + '%</strong></div>' +
        '<div class="card"><span class="k">Practice time</span><strong>' + totalMin + ' min</strong></div>' +
        '<div class="card"><span class="k">Words typed</span><strong>' + totalWords + '</strong></div>' +
        '<div class="card"><span class="k">Daily streak</span><strong>' + streak + ' day(s)</strong></div>' +
        '<div class="card"><span class="k">Week over week</span><strong>' + (weekDelta === null ? '—' : (weekDelta >= 0 ? '+' : '') + weekDelta + ' WPM') + '</strong></div>' +
      '</div>' +
      '<h2>Activity (last 12 weeks)</h2><div class="heatcal" role="img" aria-label="Daily activity calendar">' + cells + '</div>' +
      '<h2>Recent tests</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Test</th><th>Net WPM</th><th>Accuracy</th><th>Consistency</th></tr></thead><tbody>' + recent + '</tbody></table></div>' +
      '<div id="smart"></div>' +
      '<p><button type="button" class="btn danger" id="reset">Delete all data on this device</button></p>' +
      '</section>';
    viewSmart($('#smart', host));
    $('#reset', host).addEventListener('click', function () {
      if (confirm('Delete all tests, keys, lessons, mock exams and settings stored on this device? This cannot be undone.')) {
        store.clearAll();
        applySettings();
        render();
      }
    });
  }

  /* ---------- COMPETE ---------- */
  function viewCompete(host) {
    var tests = getTests();
    var dateK = todayKey();
    var daily = store.get('daily', {});
    var ghostBest = 0;
    tests.forEach(function (t) { if (t.key === 'time-60' && t.net > ghostBest) ghostBest = t.net; });
    var boards = {};
    tests.forEach(function (t) {
      if (!boards[t.key]) boards[t.key] = [];
      boards[t.key].push(t);
    });
    var boardHTML = Object.keys(boards).length ? Object.keys(boards).sort().map(function (k) {
      var top = boards[k].slice().sort(function (a, b) { return b.net - a.net; }).slice(0, 5);
      return '<h3>' + esc(top[0].label) + '</h3><ol>' + top.map(function (t) {
        return '<li>' + t.net + ' net WPM, ' + t.accuracy + '% accuracy, ' + esc(t.day) + '</li>';
      }).join('') + '</ol>';
    }).join('') : '<p class="muted">Finish a test to see your local rankings.</p>';

    host.innerHTML =
      '<section class="page"><h1>Compete</h1>' +
      '<p class="lead">Challenge yourself. Games and challenges are real and playable; rankings are kept on this device.</p>' +
      '<div class="cards">' +
        '<div class="card"><h2>Daily challenge</h2><p class="muted small">The same 50 words for everyone on ' + dateK + '.</p>' +
          '<p>Your best today: ' + (daily[dateK] !== undefined ? daily[dateK] + ' net WPM' : 'not attempted') + '</p>' +
          '<button type="button" class="btn primary" id="c-daily">Start daily challenge</button></div>' +
        '<div class="card"><h2>Time attack</h2><p class="muted small">Type as much as you can in 60 seconds. Score = correct words (correct characters / 5).</p>' +
          '<button type="button" class="btn primary" id="c-attack">Start time attack</button></div>' +
        '<div class="card"><h2>Ghost race</h2><p class="muted small">Race a ghost typing at your best 60-second net speed.</p>' +
          (ghostBest ? '<button type="button" class="btn primary" id="c-ghost">Race ghost (' + ghostBest + ' WPM)</button>' :
            '<p class="small">Complete one 60-second timed test first.</p>') + '</div>' +
      '</div>' +
      '<div id="ctest"></div>' +
      '<h2>Local leaderboards</h2><p class="muted small">Stored only on this device. This is not a global ranking.</p>' + boardHTML +
      '<h2>Not built yet</h2><ul>' +
        '<li>Word Falling, Speed Racer and Word Shooter games.</li>' +
        '<li>Live multiplayer races and private rooms (needs a real-time server).</li>' +
        '<li>Global leaderboards with server-side score validation (needs a backend).</li>' +
      '</ul></section>';
    var ct = $('#ctest', host);
    $('#c-daily', host).addEventListener('click', function () {
      runTest(ct, {
        text: dailyText(dateK), limitSeconds: 0, label: 'Daily challenge ' + dateK, key: 'daily',
        onDone: function (st) {
          var d = store.get('daily', {});
          if (d[dateK] === undefined || st.net > d[dateK]) d[dateK] = st.net;
          store.set('daily', d);
          return null;
        },
        restart: function () { viewCompete(host); }
      });
      ct.scrollIntoView({ behavior: 'smooth' });
    });
    $('#c-attack', host).addEventListener('click', function () {
      runTest(ct, {
        text: makeText(300, []), limitSeconds: 60, label: 'Time attack (60 s)', key: 'attack',
        onDone: function (st) {
          return '<p>Your score: <strong>' + Math.round(st.correct / 5) + ' correct words</strong>.</p>';
        },
        restart: function () { viewCompete(host); }
      });
      ct.scrollIntoView({ behavior: 'smooth' });
    });
    var g = $('#c-ghost', host);
    if (g) g.addEventListener('click', function () {
      runTest(ct, {
        text: makeText(300, []), limitSeconds: 60, label: 'Ghost race vs your best', key: 'time-60',
        ghostWpm: ghostBest,
        note: 'The ghost moves at ' + ghostBest + ' net WPM. This is a race against your own best, not a live opponent.',
        restart: function () { viewCompete(host); }
      });
      ct.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ---------- GOVT. JOB PRACTICE ---------- */
  var NOT_VERIFIED = 'Official requirement not verified. Please check the latest recruitment notification.';
  var MOCK_PASSAGE_EN = D.PARAGRAPHS.join(' ');
  function viewGovt(host, params) {
    var exams = D.EXAMS;
    var selected = params.exam || store.get('exam', exams[0].id);
    var exam = exams.filter(function (e) { return e.id === selected; })[0] || exams[0];
    store.set('exam', exam.id);
    var mocks = store.get('mocks', []);
    var best = mocks.length ? Math.max.apply(null, mocks.map(function (m) { return m.net; })) : 0;
    var avgM = mocks.length ? round(mocks.reduce(function (a, m) { return a + m.net; }, 0) / mocks.length, 1) : 0;

    host.innerHTML =
      '<section class="page"><h1>Govt. Job Practice</h1>' +
      '<div class="notice" role="note"><strong>Important:</strong> UngliType does not yet hold verified official requirements. ' +
        'The latest official notification always takes precedence. Speeds, durations and layouts shown here are practice targets only.</div>' +
      '<label>Exam category <select id="exam">' + exams.map(function (e) {
        return '<option value="' + e.id + '"' + (e.id === exam.id ? ' selected' : '') + '>' + esc(e.name) + '</option>';
      }).join('') + '</select></label>' +
      '<div class="panel"><h2>' + esc(exam.name) + '</h2>' +
        '<p>Typing test: ' + esc(exam.typing) + '</p>' +
        '<p><strong>Official speed, duration, layout and eligibility:</strong> ' + NOT_VERIFIED + '</p>' +
        '<p class="muted small">Last verified: not yet verified.</p></div>' +
      '<h2>Practice modes</h2>' +
      '<div class="cards">' +
        '<div class="card"><h3>English practice</h3>' +
          '<label>Practice target <select id="wpm-target">' +
            '<option>25</option><option>30</option><option selected>35</option><option>40</option></select> WPM</label>' +
          '<p class="muted small">A selectable practice target, not a government requirement.</p>' +
          '<button type="button" class="btn primary" id="g-en">Start 5-minute English practice</button></div>' +
        '<div class="card"><h3>Hindi practice (Unicode)</h3>' +
          '<p class="muted small">Type on your device’s Hindi keyboard (for example InScript or a phonetic IME). The browser receives the Unicode text. Browser practice does not reproduce the exam’s own software.</p>' +
          '<button type="button" class="btn primary" id="g-hi">Start Hindi practice</button></div>' +
        '<div class="card"><h3>Mock examination (10 min)</h3>' +
          '<p class="muted small">Fixed passage, countdown, minimal interface. Results are practice estimates, not official scores.</p>' +
          '<button type="button" class="btn primary" id="g-mock">Begin mock examination</button></div>' +
      '</div>' +
      '<div id="gtest"></div>' +
      '<h2>Exam preparation dashboard</h2>' +
      '<div class="cards stats">' +
        '<div class="card"><span class="k">Mock tests</span><strong>' + mocks.length + '</strong></div>' +
        '<div class="card"><span class="k">Best mock net WPM</span><strong>' + best + '</strong></div>' +
        '<div class="card"><span class="k">Average mock net WPM</span><strong>' + avgM + '</strong></div>' +
      '</div>' +
      '<p class="muted small">Mock results are kept separate from your general typing statistics.</p>' +
      '</section>';

    $('#exam', host).addEventListener('change', function (e) { viewGovt(host, { exam: e.target.value }); });
    var gt = $('#gtest', host);
    $('#g-en', host).addEventListener('click', function () {
      var target = $('#wpm-target', host).value;
      runTest(gt, {
        text: pick(D.PARAGRAPHS), limitSeconds: 300, label: 'English practice (target ' + target + ' WPM)', key: 'govt-en',
        note: 'UngliType Practice Estimate. Not an Official Examination Score. Target ' + target + ' WPM is a selected practice goal.',
        onDone: function (st) {
          return '<p>Against your selected target of ' + target + ' WPM: ' + (st.net >= target ? 'reached.' : 'not yet reached.') + '</p>';
        },
        restart: function () { viewGovt(host, { exam: exam.id }); }
      });
    });
    $('#g-hi', host).addEventListener('click', function () {
      runTest(gt, {
        text: pick(D.HINDI), limitSeconds: 300, label: 'Hindi practice', key: 'govt-hi', lang: 'hi',
        note: 'UngliType Practice Estimate. Not an Official Examination Score. Input depends on your device’s Hindi keyboard.',
        restart: function () { viewGovt(host, { exam: exam.id }); }
      });
    });
    $('#g-mock', host).addEventListener('click', function () {
      gt.innerHTML = '<section class="panel" aria-labelledby="mk"><h2 id="mk">Examination mode</h2>' +
        '<ul><li>Exam category: ' + esc(exam.name) + '</li><li>Language: English</li><li>Duration: 10 minutes</li>' +
        '<li>Practice target: not applicable (no official target verified)</li></ul>' +
        '<p class="notice-small">UngliType Practice Estimate. Not an Official Examination Score. ' + NOT_VERIFIED + '</p>' +
        '<label class="chip"><input type="checkbox" id="mk-ok"> I understand this is practice only</label> ' +
        '<button type="button" class="btn primary" id="mk-start" disabled>Start mock</button></section>';
      var cb = $('#mk-ok', gt), go = $('#mk-start', gt);
      cb.addEventListener('change', function () { go.disabled = !cb.checked; });
      go.addEventListener('click', function () {
        runTest(gt, {
          text: MOCK_PASSAGE_EN, limitSeconds: 600, label: 'Mock examination (English, 10 min)', key: 'mock',
          note: 'UngliType Practice Estimate. Not an Official Examination Score.',
          onDone: function (st, rec) {
            var all = store.get('mocks', []);
            all.push({ day: rec.day, exam: exam.id, net: st.net, gross: st.gross, accuracy: st.accuracy, correct: st.correct, incorrect: st.incorrect, extra: st.extra, untyped: st.untyped, seconds: rec.seconds });
            store.set('mocks', all.slice(-100));
            return null;
          },
          restart: function () { viewGovt(host, { exam: exam.id }); }
        });
      });
    });
  }

  /* ---------- SETTINGS ---------- */
  function themeCard(t, selected) {
    return '<button type="button" class="theme-card" data-theme-id="' + t.id + '" aria-pressed="' + (selected ? 'true' : 'false') + '" aria-label="Theme: ' + esc(t.name) + '">' +
      '<span class="badge">' + esc(t.badge) + '</span>' +
      '<strong>' + esc(t.name) + '</strong>' +
      '<span class="swatches" aria-hidden="true">' + t.swatches.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>' +
      '<span class="mini-kb" aria-hidden="true"><i>' + esc(t.key.toUpperCase()) + '</i><i class="on">' + esc(t.key.toUpperCase()) + '</i><i>' + esc(t.key.toUpperCase()) + '</i></span>' +
      (selected ? '<span class="selected-tag">Selected</span>' : '') +
    '</button>';
  }
  function viewSettings(host) {
    var s = getSettings();
    var cur = document.documentElement.dataset.theme || 'classic';
    host.innerHTML =
      '<section class="page"><h1>Settings</h1>' +
      '<h2>Presets</h2><div class="actions wrap">' +
        ['beginner', 'standard', 'advanced'].map(function (p) {
          return '<button type="button" class="btn" data-preset="' + p + '" aria-pressed="' + (s.preset === p) + '">' + p[0].toUpperCase() + p.slice(1) + '</button>';
        }).join('') +
      '</div>' +
      '<h2>Typing experience</h2>' +
      '<label class="toggle"><input type="checkbox" id="s-kb"' + (s.showKeyboard ? ' checked' : '') + '> Show keyboard while practising <span class="muted small">Shows the next key and its finger.</span></label>' +
      '<label class="toggle"><input type="checkbox" id="s-motion"' + (s.reducedMotion ? ' checked' : '') + '> Reduce motion <span class="muted small">Turns off transitions and progress animations.</span></label>' +
      '<label>Text size <select id="s-font">' +
        ['sm', 'md', 'lg'].map(function (f) { return '<option value="' + f + '"' + (s.fontSize === f ? ' selected' : '') + '>' + { sm: 'Small', md: 'Medium', lg: 'Large' }[f] + '</option>'; }).join('') +
      '</select></label>' +
      '<h2>Appearance</h2><div class="theme-grid" role="group" aria-label="Themes">' +
        D.THEMES.map(function (t) { return themeCard(t, t.id === cur); }).join('') +
      '</div>' +
      '<h2>Language and keyboard</h2><p class="muted">English and Hindi text are supported. Hindi input uses your operating system’s keyboard layout. UngliType does not change your keyboard layout.</p>' +
      '<h2>Account and privacy</h2><p class="muted">There are no accounts yet. All tests, keys, lessons, mock exams and settings stay in this browser’s local storage and are never sent to a server. Clear them from Progress.</p>' +
      '</section>';

    host.querySelectorAll('[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.dataset.preset;
        saveSettings(Object.assign({ preset: p }, PRESETS[p]));
        viewSettings(host);
      });
    });
    $('#s-kb', host).addEventListener('change', function (e) { saveSettings({ showKeyboard: e.target.checked, preset: 'custom' }); });
    $('#s-motion', host).addEventListener('change', function (e) { saveSettings({ reducedMotion: e.target.checked, preset: 'custom' }); });
    $('#s-font', host).addEventListener('change', function (e) { saveSettings({ fontSize: e.target.value, preset: 'custom' }); });
    host.querySelectorAll('.theme-card').forEach(function (b) {
      b.addEventListener('click', function () {
        setTheme(b.dataset.themeId);
        host.querySelectorAll('.theme-card').forEach(function (x) {
          var on = x === b;
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
          var tag = x.querySelector('.selected-tag');
          if (on && !tag) x.insertAdjacentHTML('beforeend', '<span class="selected-tag">Selected</span>');
          if (!on && tag) tag.remove();
        });
      });
    });
  }

  /* ---------- router ---------- */
  var VIEWS = {
    home: function () { viewHome(); },
    learn: viewLearn,
    practice: viewPractice,
    compete: viewCompete,
    govt: viewGovt,
    progress: viewProgress,
    settings: viewSettings
  };

  function currentHash() { return location.hash || '#/'; }
  var lastHash = currentHash();

  function render() {
    var raw = currentHash().replace(/^#\/?/, '');
    var parts = raw.split('?');
    var name = (parts[0].split('/')[0]) || 'home';
    var params = {};
    new URLSearchParams(parts[1] || '').forEach(function (v, k) { params[k] = v; });
    var view = VIEWS[name] || VIEWS.home;
    if (active) { active.stop(); active = null; }
    view(main, params);
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.dataset.nav === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    lastHash = currentHash();
    if (name !== 'home' || raw) {
      window.scrollTo(0, 0);
      var h1 = main.querySelector('h1');
      if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    }
  }

  window.addEventListener('hashchange', function () {
    if (active && active.isLive() && !confirm('A test is running. Leave now? Its progress will be lost.')) {
      history.replaceState(null, '', lastHash);
      return;
    }
    render();
  });
  window.addEventListener('beforeunload', function (e) {
    if (active && active.isLive()) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ---------- init ---------- */
  document.documentElement.dataset.theme = store.get('theme', 'classic');
  applySettings();
  render();
}());
