/* ---------------------------------------------------------------
   Quran Reader — Learn Quran section (learn.html)
   For complete beginners: alphabet -> harakat -> joining -> tajweed
   -> short surahs, plus a quiz and recommended phone apps.
   Letter sounds use the phone's own Arabic voice (speechSynthesis,
   clearly labelled in the UI); surah audio reuses everyayah.com,
   the same source as the reader. Surah text comes from the local
   assets/surah-N.js files, exactly like the reader.
   Language: same QURAN_LANG system as index.html (Urdu default,
   English toggle, choice saved in localStorage).
   --------------------------------------------------------------- */
(function () {
  "use strict";
  var QL = window.QURAN_LANG || null;
  function T(k) { return QL ? QL.t(k) : k; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function pad3(n) { return ("00" + n).slice(-3); }

  /* ---------- phone voice (Arabic) ---------- */
  function speak(text) {
    try {
      if (!("speechSynthesis" in window)) return false;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "ar-SA";
      u.rate = 0.65;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function stopSpeak() {
    try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (e) {}
  }

  /* ---------- data ---------- */
  var LETTERS = [
    { g: "ا", ur: "الف", en: "Alif", s: "", m: "mouth" },
    { g: "ب", ur: "بے", en: "Ba", s: "b", m: "lips" },
    { g: "ت", ur: "تے", en: "Ta", s: "t", m: "tongue" },
    { g: "ث", ur: "ثے", en: "Tha", s: "th", m: "tongue" },
    { g: "ج", ur: "جیم", en: "Jeem", s: "j", m: "tongue" },
    { g: "ح", ur: "حے", en: "Ha", s: "h", m: "throat" },
    { g: "خ", ur: "خے", en: "Kha", s: "kh", m: "throat" },
    { g: "د", ur: "دال", en: "Dal", s: "d", m: "tongue" },
    { g: "ذ", ur: "ذال", en: "Dhal", s: "dh", m: "tongue" },
    { g: "ر", ur: "رے", en: "Ra", s: "r", m: "tongue" },
    { g: "ز", ur: "زے", en: "Zay", s: "z", m: "tongue" },
    { g: "س", ur: "سین", en: "Seen", s: "s", m: "tongue" },
    { g: "ش", ur: "شین", en: "Sheen", s: "sh", m: "tongue" },
    { g: "ص", ur: "صاد", en: "Saad", s: "s", m: "tongue" },
    { g: "ض", ur: "ضاد", en: "Daad", s: "d", m: "tongue" },
    { g: "ط", ur: "طوئے", en: "Ta (heavy)", s: "t", m: "tongue" },
    { g: "ظ", ur: "ظوئے", en: "Za (heavy)", s: "z", m: "tongue" },
    { g: "ع", ur: "عین", en: "Ain", s: "‘", m: "throat" },
    { g: "غ", ur: "غین", en: "Ghain", s: "gh", m: "throat" },
    { g: "ف", ur: "فے", en: "Fa", s: "f", m: "lips" },
    { g: "ق", ur: "قاف", en: "Qaf", s: "q", m: "tongue" },
    { g: "ك", ur: "کاف", en: "Kaf", s: "k", m: "tongue" },
    { g: "ل", ur: "لام", en: "Lam", s: "l", m: "tongue" },
    { g: "م", ur: "میم", en: "Meem", s: "m", m: "lips" },
    { g: "ن", ur: "نون", en: "Noon", s: "n", m: "tongue" },
    { g: "و", ur: "واؤ", en: "Waw", s: "w", m: "lips" },
    { g: "ه", ur: "ہے", en: "Ha (soft)", s: "h", m: "throat" },
    { g: "ء", ur: "ہمزہ", en: "Hamza", s: "’", m: "throat" },
    { g: "ي", ur: "یے", en: "Ya", s: "y", m: "tongue" }
  ];
  function makhrajLabel(m) {
    return { mouth: T("makhrajMouth"), throat: T("makhrajThroat"), tongue: T("makhrajTongue"), lips: T("makhrajLips") }[m] || "";
  }
  function letterName(L) { return QL && QL.get() === "en" ? L.en : L.ur; }

  var HARAKAT = [
    { mark: "َ", ur: "زبر", en: "Fatha", sound: "ba", ex: "بَ" },
    { mark: "ِ", ur: "زیر", en: "Kasra", sound: "bi", ex: "بِ" },
    { mark: "ُ", ur: "پیش", en: "Damma", sound: "bu", ex: "بُ" },
    { mark: "ْ", ur: "جزم", en: "Sukoon", sound: "b", ex: "بْ" },
    { mark: "ّ", ur: "شد", en: "Shaddah", sound: "bba", ex: "بَّ" },
    { mark: "ً", ur: "تنوین زبر", en: "Tanween (fatha)", sound: "ban", ex: "بً" },
    { mark: "ٍ", ur: "تنوین زیر", en: "Tanween (kasra)", sound: "bin", ex: "بٍ" },
    { mark: "ٌ", ur: "تنوین پیش", en: "Tanween (damma)", sound: "bun", ex: "بٌ" }
  ];

  var FORMS = [
    { g: "ب", iso: "ب", start: "بـ", mid: "ـبـ", end: "ـب" },
    { g: "ع", iso: "ع", start: "عـ", mid: "ـعـ", end: "ـع" },
    { g: "م", iso: "م", start: "مـ", mid: "ـمـ", end: "ـم" },
    { g: "ح", iso: "ح", start: "حـ", mid: "ـحـ", end: "ـح" },
    { g: "ل", iso: "ل", start: "لـ", mid: "ـلـ", end: "ـل" },
    { g: "ن", iso: "ن", start: "نـ", mid: "ـنـ", end: "ـن" }
  ];

  var JOINED = [
    { w: "بَا", ur: "با", en: "baa" },
    { w: "بِسْمِ", ur: "بسم", en: "bismi" },
    { w: "الْحَمْدُ", ur: "الحمد", en: "alhamdu" },
    { w: "مِنْ", ur: "من", en: "min" },
    { w: "قُلْ", ur: "قل", en: "qul" },
    { w: "رَبِّ", ur: "رب", en: "rabbi" }
  ];

  var TAJWEED = [
    { n: "مد", en: "Madd — stretching", dUr: "کسی حرف کو لمبا کر کے پڑھنا — مد کی علامت پر آواز 2، 4 یا 6 حرکتیں لمبی ہوتی ہے۔", dEn: "Stretching a letter — on a madd sign the sound is held for 2, 4 or 6 counts.", ex: "قَالَ", exEn: "qaala" },
    { n: "غنہ", en: "Ghunnah — nasal sound", dUr: "نون یا میم پر غنہ — آواز ناک سے نکالی جاتی ہے، 2 حرکتیں۔", dEn: "On noon or meem with shaddah the sound comes through the nose, held for 2 counts.", ex: "إِنَّ", exEn: "inna" },
    { n: "قلقلہ", en: "Qalqalah — bouncing sound", dUr: "ساکن ق، ط، ب، ج، د پر آواز اچھلتی ہے — جیسے گیند اچھلے۔", dEn: "On a sakin qaf, ta, ba, jeem or dal the sound bounces, like a ball.", ex: "قُلْ", exEn: "qul" },
    { n: "اخفا", en: "Ikhfa — hiding", dUr: "ساکن نون یا تنوین اگلے حرف میں چھپ جاتی ہے — آواز ناک سے ہلکی سی آتی ہے۔", dEn: "A sakin noon or tanween hides into the next letter — a light nasal sound.", ex: "مِن شَرِّ", exEn: "min sharri" },
    { n: "ادغام", en: "Idgham — merging", dUr: "ساکن نون یا تنوین اگلے حرف میں مل جاتی ہے — دو آوازیں ایک ہو جاتی ہیں۔", dEn: "A sakin noon or tanween merges into the next letter — two sounds become one.", ex: "مَن يَقُولُ", exEn: "man yaqoolu" },
    { n: "وقف", en: "Waqf — stopping", dUr: "آیت یا وقف کی علامت پر رکنا — سانس لے کر اگلی آیت سے شروع کرنا۔", dEn: "Stopping at an ayah or a waqf sign — take a breath, then start from the next ayah.", ex: "رَبِّ ٱلْعَٰلَمِينَ", exEn: "rabbil-‘alameen" }
  ];

  /* Short surahs for practice: [number, Arabic name, ayah count] */
  var SHORT_SURAHS = [
    [1, "الفاتحة", 7], [93, "الضحى", 11], [94, "الشرح", 8], [95, "التين", 8],
    [96, "العلق", 19], [97, "القدر", 5], [99, "الزلزلة", 8], [100, "العاديات", 11],
    [101, "القارعة", 11], [102, "التكاثر", 8], [103, "العصر", 3], [105, "الفيل", 5],
    [106, "قريش", 4], [107, "الماعون", 7], [108, "الكوثر", 3], [109, "الكافرون", 6],
    [110, "النصر", 3], [111, "المسد", 5], [112, "الإخلاص", 4], [113, "الفلق", 5],
    [114, "الناس", 6]
  ];

  /* Recommended phone apps — every link verified (Dec 2026) */
  var APPS = [
    { name: "Tarteel: AI Quran Memorization",
      dUr: "آپ کی تلاوت سنتا ہے اور غلطی فوراً بتا دیتا ہے — حفظ اور دہرائی کے لیے بہترین۔",
      dEn: "Listens to your recitation and flags mistakes instantly — best for memorisation and revision.",
      play: "https://play.google.com/store/apps/details?id=com.mmmoussa.iqra",
      ios: "https://apps.apple.com/us/app/tarteel-ai-quran-memorization/id1391009396" },
    { name: "Learn Quran Tajwid",
      dUr: "حروف سے لے کر تجوید کے اصولوں تک قدم بہ قدم اسباق — اردو میں بھی، اساتذہ سے تصدیق شدہ۔",
      dEn: "Step-by-step lessons from the alphabet to tajweed rules — also in Urdu, scholar-certified.",
      play: "https://play.google.com/store/apps/details?id=com.bi.learnquran",
      ios: "https://apps.apple.com/us/app/learn-quran-tajwid/id960134803" },
    { name: "Learn Quran: Noorani Qaida",
      dUr: "آڈیو قاعدہ، کھیل اور مشقیں — بچوں اور شروع کرنے والوں کے لیے، 23 اسباق۔",
      dEn: "Audio Qaida, games and exercises — for children and complete beginners, 23 lessons.",
      play: "https://play.google.com/store/apps/details?id=com.stillnewagain.elifba",
      ios: null },
    { name: "Noorani Qaida – TRF",
      dUr: "آف لائن قاعدہ — مخارج کے ساتھ، اردو اور انگریزی میں، بغیر انٹرنیٹ کے چلتا ہے۔",
      dEn: "Offline Qaida with makharij, in Urdu and English — works without internet.",
      play: "https://play.google.com/store/apps/details?id=com.appsace.qaida",
      ios: null }
  ];

  /* ---------- learning-path progress ---------- */
  var DONE_KEY = "quran-learn-done";
  function getDone() {
    try { return JSON.parse(localStorage.getItem(DONE_KEY) || "{}"); } catch (e) { return {}; }
  }
  function setDone(step, on) {
    var d = getDone();
    if (on) d[step] = true; else delete d[step];
    try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch (e) {}
    renderPath();
  }

  var STEPS = [
    { id: "s1", titleKey: "step1Title", descKey: "step1Desc", href: "#step1" },
    { id: "s2", titleKey: "step2Title", descKey: "step2Desc", href: "#step2" },
    { id: "s3", titleKey: "step3Title", descKey: "step3Desc", href: "#step3" },
    { id: "s4", titleKey: "step4Title", descKey: "step4Desc", href: "#step4" },
    { id: "s5", titleKey: "step5Title", descKey: "step5Desc", href: "#step5" }
  ];
  function renderPath() {
    var grid = $("pathGrid");
    if (!grid) return;
    var done = getDone();
    grid.innerHTML = "";
    STEPS.forEach(function (st) {
      var card = document.createElement("a");
      card.className = "path-card" + (done[st.id] ? " done" : "");
      card.href = st.href;
      card.innerHTML =
        '<span class="path-num">' + esc(T(st.titleKey)) + '</span>' +
        '<span class="path-desc">' + esc(T(st.descKey)) + '</span>' +
        '<span class="path-done">' + (done[st.id] ? esc(T("pathDone")) : "") + '</span>';
      grid.appendChild(card);
    });
    /* done toggles live under each section */
    document.querySelectorAll("[data-step-toggle]").forEach(function (btn) {
      var id = btn.getAttribute("data-step-toggle");
      btn.textContent = getDone()[id] ? T("markUndone") : T("markDone");
    });
  }

  /* ---------- Step 1: alphabet ---------- */
  var playAllTimer = null;
  function renderLetters() {
    var grid = $("letterGrid");
    if (!grid) return;
    grid.innerHTML = "";
    LETTERS.forEach(function (L) {
      var b = document.createElement("button");
      b.className = "letter-tile";
      b.type = "button";
      b.innerHTML =
        '<span class="l-glyph quran-font">' + esc(L.g) + '</span>' +
        '<span class="l-name">' + esc(letterName(L)) + '</span>' +
        '<span class="l-makhraj">' + esc(T("makhraj")) + ": " + esc(makhrajLabel(L.m)) + '</span>';
      b.addEventListener("click", function () {
        grid.querySelectorAll(".playing").forEach(function (el) { el.classList.remove("playing"); });
        b.classList.add("playing");
        speak(L.g + "َ");
        setTimeout(function () { b.classList.remove("playing"); }, 1200);
      });
      grid.appendChild(b);
    });
  }
  function playAllLetters() {
    stopSpeak();
    var i = 0;
    var grid = $("letterGrid");
    function next() {
      if (i >= LETTERS.length) return;
      var tiles = grid ? grid.querySelectorAll(".letter-tile") : [];
      if (tiles[i]) {
        tiles.forEach(function (el) { el.classList.remove("playing"); });
        tiles[i].classList.add("playing");
        tiles[i].scrollIntoView({ block: "nearest" });
      }
      speak(LETTERS[i].g + "َ");
      i++;
      playAllTimer = setTimeout(next, 1100);
    }
    next();
  }

  /* ---------- Step 2: harakat ---------- */
  function renderHarakat() {
    var body = $("harakatBody");
    if (!body) return;
    body.innerHTML = "";
    HARAKAT.forEach(function (h) {
      var tr = document.createElement("tr");
      var name = QL && QL.get() === "en" ? h.en : h.ur;
      tr.innerHTML =
        '<td><button class="ex-btn quran-font" type="button">' + esc(h.ex) + '</button></td>' +
        '<td>' + esc(name) + '</td>' +
        '<td><span class="sound" dir="ltr">' + esc(h.sound) + '</span></td>';
      tr.querySelector(".ex-btn").addEventListener("click", function () { speak(h.ex); });
      body.appendChild(tr);
    });
  }

  /* ---------- Step 3: joining ---------- */
  function renderForms() {
    var body = $("formsBody");
    if (!body) return;
    body.innerHTML = "";
    FORMS.forEach(function (f) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="quran-font big">' + esc(f.iso) + '</td>' +
        '<td class="quran-font big">' + esc(f.start) + '</td>' +
        '<td class="quran-font big">' + esc(f.mid) + '</td>' +
        '<td class="quran-font big">' + esc(f.end) + '</td>';
      body.appendChild(tr);
    });
    var wrap = $("joinedWords");
    if (wrap) {
      wrap.innerHTML = "";
      JOINED.forEach(function (j) {
        var b = document.createElement("button");
        b.className = "word-chip";
        b.type = "button";
        b.innerHTML = '<span class="quran-font">' + esc(j.w) + '</span><span class="w-read" dir="ltr">' + esc(QL && QL.get() === "en" ? j.en : j.ur) + '</span>';
        b.addEventListener("click", function () { speak(j.w); });
        wrap.appendChild(b);
      });
    }
  }

  /* ---------- Step 4: tajweed ---------- */
  function renderTajweed() {
    var grid = $("tajweedGrid");
    if (!grid) return;
    grid.innerHTML = "";
    TAJWEED.forEach(function (r) {
      var card = document.createElement("div");
      card.className = "tajweed-card";
      var name = QL && QL.get() === "en" ? r.en : r.n;
      var desc = QL && QL.get() === "en" ? r.dEn : r.dUr;
      card.innerHTML =
        '<div class="tj-name">' + esc(name) + '</div>' +
        '<p class="tj-desc">' + esc(desc) + '</p>' +
        '<button class="tj-ex" type="button"><span class="tj-ex-label">' + esc(T("tajweedExample")) + ':</span> <span class="quran-font">' + esc(r.ex) + '</span> <span class="w-read" dir="ltr">' + esc(r.exEn) + '</span></button>';
      card.querySelector(".tj-ex").addEventListener("click", function () { speak(r.ex); });
      grid.appendChild(card);
    });
  }

  /* ---------- Step 5: short surahs practice ---------- */
  var pendingText = {};
  window.QURAN_REGISTER = function (num, ayahs) {
    var cb = pendingText[num];
    if (cb) { delete pendingText[num]; cb(ayahs); }
  };
  var practice = { surah: 0, ayahs: [], cur: 0, playing: false };
  var pAudio = new Audio();
  pAudio.addEventListener("ended", function () {
    if (practice.playing) playPracticeAyah(practice.cur + 1);
  });
  function ayahAudioUrl(surah, ayah) {
    return "https://everyayah.com/data/Alafasy_128kbps/" + pad3(surah) + pad3(ayah) + ".mp3";
  }
  function renderShortSurahs() {
    var grid = $("shortSurahGrid");
    if (!grid) return;
    grid.innerHTML = "";
    SHORT_SURAHS.forEach(function (s) {
      var b = document.createElement("button");
      b.className = "short-card";
      b.type = "button";
      var name = QL ? QL.surahName(s[0], s[1]) : "سورہ " + s[1];
      b.innerHTML =
        '<span class="s-ar quran-font">سورة ' + esc(s[1]) + '</span>' +
        '<span class="s-meta">' + esc(QL && QL.get() === "en" ? QL.SURAH_EN[s[0] - 1] : "") + (QL && QL.get() === "en" ? " • " : "") + esc(T("ayahsWord")) + " " + (QL ? QL.fmtNum(s[2]) : s[2]) + '</span>';
      b.addEventListener("click", function () { openPractice(s[0]); });
      grid.appendChild(b);
    });
  }
  function openPractice(num) {
    var meta = null;
    SHORT_SURAHS.forEach(function (s) { if (s[0] === num) meta = s; });
    practice.surah = num;
    practice.cur = 0;
    practice.playing = false;
    pAudio.pause();
    var panel = $("practicePanel");
    panel.classList.remove("hidden");
    $("practiceTitle").textContent = QL ? QL.surahTitle(num, meta[1]) : "سُورَةُ " + meta[1];
    $("practiceBody").innerHTML = '<div class="status-box">' + esc(T("loadingWord")) + '</div>';
    $("openReaderLink").href = "index.html#surah-" + num;
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
    function show(ayahs) {
      practice.ayahs = ayahs;
      var html = '<div class="verses quran-font" id="practiceVerses">';
      ayahs.forEach(function (text, i) {
        var n = i + 1;
        html += '<span class="ayah" data-ayah="' + n + '" role="button" tabindex="0">' + esc(text) + ' <span class="ayah-end">﴿' + (QL ? QL.fmtNum(n) : n) + '﴾</span></span> ';
      });
      html += "</div>";
      $("practiceBody").innerHTML = html;
      var box = $("practiceVerses");
      box.addEventListener("click", function (e) {
        var el = e.target.closest(".ayah");
        if (el) playPracticeAyah(+el.getAttribute("data-ayah"));
      });
    }
    pendingText[num] = show;
    var sc = document.createElement("script");
    sc.src = "assets/surah-" + num + ".js";
    sc.onerror = function () {
      delete pendingText[num];
      $("practiceBody").innerHTML = '<div class="status-box">' + esc(T("loadFailSurah")) + '</div>';
    };
    document.head.appendChild(sc);
  }
  function markPracticeAyah(n) {
    document.querySelectorAll("#practiceVerses .ayah.playing").forEach(function (el) { el.classList.remove("playing"); });
    var el = document.querySelector('#practiceVerses .ayah[data-ayah="' + n + '"]');
    if (el) el.classList.add("playing");
  }
  function playPracticeAyah(n) {
    if (!practice.surah || n < 1 || n > practice.ayahs.length) { practice.playing = false; return; }
    practice.cur = n;
    practice.playing = true;
    markPracticeAyah(n);
    pAudio.src = ayahAudioUrl(practice.surah, n);
    pAudio.play().catch(function () {});
    $("practicePlayBtn").textContent = T("stopWord");
  }
  function stopPractice() {
    practice.playing = false;
    pAudio.pause();
    $("practicePlayBtn").textContent = T("listenSurahBtn");
    document.querySelectorAll("#practiceVerses .ayah.playing").forEach(function (el) { el.classList.remove("playing"); });
  }

  /* ---------- Quiz ---------- */
  var quiz = { mode: "listen", qi: 0, score: 0, total: 10, cur: null, answered: false };
  var BEST_KEY = "quran-quiz-best";
  function getBest() {
    try { return +(localStorage.getItem(BEST_KEY) || 0); } catch (e) { return 0; }
  }
  function setBest(v) {
    try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) {}
  }
  function soundOf(L, mark) {
    if (mark === "fatha") return L.s + "a";
    if (mark === "kasra") return L.s + "i";
    return L.s + "u";
  }
  function newQuiz(mode) {
    quiz.mode = mode || quiz.mode;
    quiz.qi = 0;
    quiz.score = 0;
    $("quizModeListen").setAttribute("aria-pressed", quiz.mode === "listen" ? "true" : "false");
    $("quizModeSee").setAttribute("aria-pressed", quiz.mode === "see" ? "true" : "false");
    $("quizResult").textContent = "";
    $("quizNextBtn").classList.add("hidden");
    nextQuestion();
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  function nextQuestion() {
    if (quiz.qi >= quiz.total) {
      var best = getBest();
      if (quiz.score > best) setBest(quiz.score);
      $("quizQ").textContent = T("quizDone") + " " + QL.fmtNum(quiz.score) + "/" + QL.fmtNum(quiz.total);
      $("quizDisplay").innerHTML = "";
      $("quizOpts").innerHTML = "";
      $("quizFeedback").textContent = "";
      $("quizNextBtn").classList.add("hidden");
      $("quizNewBtn").classList.remove("hidden");
      renderBest();
      return;
    }
    quiz.qi++;
    quiz.answered = false;
    $("quizNewBtn").classList.add("hidden");
    $("quizNextBtn").classList.add("hidden");
    $("quizFeedback").textContent = "";
    $("quizScore").textContent = T("quizScore") + ": " + QL.fmtNum(quiz.score) + "/" + QL.fmtNum(quiz.total);
    $("quizQ").textContent = T("quizQof") + " " + QL.fmtNum(quiz.qi) + " " + T("ofWord") + " " + QL.fmtNum(quiz.total) + " — " + (quiz.mode === "listen" ? T("quizListenQ") : T("quizSeeQ"));
    var optsBox = $("quizOpts");
    optsBox.innerHTML = "";
    if (quiz.mode === "listen") {
      var L = LETTERS[Math.floor(Math.random() * LETTERS.length)];
      quiz.cur = L;
      $("quizDisplay").innerHTML = '<button class="quiz-hear" id="quizHearBtn" type="button">🔊</button>';
      $("quizHearBtn").addEventListener("click", function () { speak(L.g + "َ"); });
      var pool = shuffle(LETTERS.slice());
      var opts = [L];
      for (var i = 0; i < pool.length && opts.length < 4; i++) {
        if (pool[i] !== L) opts.push(pool[i]);
      }
      shuffle(opts).forEach(function (o) {
        var b = document.createElement("button");
        b.className = "quiz-opt quran-font";
        b.type = "button";
        b.textContent = o.g;
        b.addEventListener("click", function () { answerQuiz(o === L, o, L); });
        optsBox.appendChild(b);
      });
      speak(L.g + "َ");
    } else {
      var marks = ["fatha", "kasra", "damma"];
      var mark = marks[Math.floor(Math.random() * marks.length)];
      var L2 = LETTERS[Math.floor(Math.random() * LETTERS.length)];
      var markGlyph = mark === "fatha" ? "َ" : mark === "kasra" ? "ِ" : "ُ";
      quiz.cur = { letter: L2, mark: mark };
      $("quizDisplay").innerHTML = '<span class="quiz-big quran-font">' + esc(L2.g + markGlyph) + '</span>';
      var correct = soundOf(L2, mark);
      var all = ["fatha", "kasra", "damma"].map(function (m) { return soundOf(L2, m); });
      shuffle(all).forEach(function (snd) {
        var b = document.createElement("button");
        b.className = "quiz-opt";
        b.type = "button";
        b.dir = "ltr";
        b.textContent = snd;
        b.addEventListener("click", function () { answerQuiz(snd === correct, snd, correct); });
        optsBox.appendChild(b);
      });
    }
  }
  function answerQuiz(ok, chosen, correct) {
    if (quiz.answered) return;
    quiz.answered = true;
    if (ok) quiz.score++;
    $("quizScore").textContent = T("quizScore") + ": " + QL.fmtNum(quiz.score) + "/" + QL.fmtNum(quiz.total);
    var fb = $("quizFeedback");
    if (ok) {
      fb.textContent = T("quizCorrect");
      fb.className = "quiz-feedback good";
    } else {
      var right = quiz.mode === "listen" ? correct.g : correct;
      fb.textContent = T("quizWrong") + " " + right;
      fb.className = "quiz-feedback bad";
    }
    document.querySelectorAll("#quizOpts .quiz-opt").forEach(function (b) { b.disabled = true; });
    $("quizNextBtn").classList.remove("hidden");
  }
  function renderBest() {
    var el = $("quizBest");
    if (el) el.textContent = T("bestScore") + ": " + QL.fmtNum(getBest()) + "/" + QL.fmtNum(quiz.total);
  }

  /* ---------- Speak & Check ----------
     The learner picks a letter, a joined word, or an ayah, hears it
     first, then speaks into the mic. Web Speech API (ar-SA) returns
     a transcript; we compare it word by word against the target
     after normalising Arabic (diacritics, alef forms, teh marbuta).
     This checks the WORDS said — it cannot judge tajweed like a
     teacher, and the UI says so honestly in both languages.
     Live mic recognition cannot be tested headless; the compare
     logic is exposed on window.__QURAN_SPEAK_TEST for testing. */
  var SPEAK_BEST_KEY = "quran-speak-best";
  var AR_NAMES = {
    "ا": "ألف", "ب": "باء", "ت": "تاء", "ث": "ثاء", "ج": "جيم",
    "ح": "حاء", "خ": "خاء", "د": "دال", "ذ": "ذال", "ر": "راء",
    "ز": "زاي", "س": "سين", "ش": "شين", "ص": "صاد", "ض": "ضاد",
    "ط": "طاء", "ظ": "ظاء", "ع": "عين", "غ": "غين", "ف": "فاء",
    "ق": "قاف", "ك": "كاف", "ل": "لام", "م": "ميم", "ن": "نون",
    "و": "واو", "ه": "هاء", "ء": "همزة", "ي": "ياء"
  };
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  function normalizeArabic(s) {
    return String(s || "")
      /* strip harakat, shadda, sukoon, maddah, tatweel, superscript alef
         and Quranic annotation marks (U+06D6–U+06ED) */
      .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/[.,!؟،؛:()«»""''…\-﴾﴿]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function splitWords(s) {
    var n = normalizeArabic(s);
    return n ? n.split(" ") : [];
  }
  function compareWords(targetText, heardText) {
    var rawTargets = String(targetText || "").split(/\s+/).filter(Boolean);
    var targets = splitWords(targetText);
    var heard = splitWords(heardText);
    var used = heard.map(function () { return false; });
    var words = [];
    var matched = 0;
    targets.forEach(function (tw, idx) {
      var ok = false;
      var accept = [tw];
      if (tw.length === 1 && AR_NAMES[tw]) accept.push(normalizeArabic(AR_NAMES[tw]));
      for (var i = 0; i < heard.length; i++) {
        if (!used[i] && accept.indexOf(heard[i]) !== -1) { used[i] = true; ok = true; break; }
      }
      if (ok) matched++;
      words.push({ w: rawTargets[idx] || tw, ok: ok });
    });
    var extras = [];
    heard.forEach(function (hw, i) { if (!used[i]) extras.push(hw); });
    return { total: targets.length, matched: matched, words: words, extras: extras, heard: heardText || "" };
  }

  var speakState = {
    type: "letter", letter: 0, word: 0, surah: 112, ayah: 1,
    ayahText: "", ayahCache: {}, lastResult: null, listening: false
  };
  var speakLoading = 0;
  var sAudio = new Audio();
  var recog = null;

  function loadSpeakAyah(num, cb) {
    var cached = speakState.ayahCache[num];
    if (cached) { cb(cached); return; }
    if (speakLoading === num) {
      var prev = pendingText[num];
      pendingText[num] = function (ayahs) { if (prev) prev(ayahs); cb(ayahs); };
      return;
    }
    speakLoading = num;
    pendingText[num] = function (ayahs) {
      speakState.ayahCache[num] = ayahs;
      speakLoading = 0;
      cb(ayahs);
    };
    var sc = document.createElement("script");
    sc.src = "assets/surah-" + num + ".js";
    sc.onerror = function () { delete pendingText[num]; speakLoading = 0; cb(null); };
    document.head.appendChild(sc);
  }

  function speakTargetText() {
    if (speakState.type === "letter") return LETTERS[speakState.letter].g;
    if (speakState.type === "word") return JOINED[speakState.word].w;
    return speakState.ayahText || "";
  }
  function speakTargetMeta() {
    if (speakState.type === "letter") {
      var L = LETTERS[speakState.letter];
      return letterName(L) + " • " + T("makhraj") + ": " + makhrajLabel(L.m);
    }
    if (speakState.type === "word") return QL && QL.get() === "en" ? JOINED[speakState.word].en : JOINED[speakState.word].ur;
    var meta = null;
    SHORT_SURAHS.forEach(function (s) { if (s[0] === speakState.surah) meta = s; });
    return (QL ? QL.surahName(speakState.surah, meta[1]) : "سورہ " + meta[1]) + " • " + T("ayahWord") + " " + (QL ? QL.fmtNum(speakState.ayah) : speakState.ayah);
  }

  function renderSpeakPicker() {
    var picker = $("speakPicker");
    if (!picker) return;
    picker.innerHTML = "";
    if (speakState.type === "letter") {
      var grid = document.createElement("div");
      grid.className = "speak-chips";
      LETTERS.forEach(function (L, i) {
        var b = document.createElement("button");
        b.className = "speak-chip";
        b.type = "button";
        b.setAttribute("aria-pressed", speakState.letter === i ? "true" : "false");
        b.innerHTML = '<span class="quran-font">' + esc(L.g) + '</span><span class="chip-read">' + esc(letterName(L)) + '</span>';
        b.addEventListener("click", function () {
          speakState.letter = i;
          speakState.lastResult = null;
          renderSpeak();
        });
        grid.appendChild(b);
      });
      picker.appendChild(grid);
    } else if (speakState.type === "word") {
      var wgrid = document.createElement("div");
      wgrid.className = "speak-chips";
      JOINED.forEach(function (j, i) {
        var b = document.createElement("button");
        b.className = "speak-chip";
        b.type = "button";
        b.setAttribute("aria-pressed", speakState.word === i ? "true" : "false");
        b.innerHTML = '<span class="quran-font">' + esc(j.w) + '</span><span class="chip-read" dir="ltr">' + esc(QL && QL.get() === "en" ? j.en : j.ur) + '</span>';
        b.addEventListener("click", function () {
          speakState.word = i;
          speakState.lastResult = null;
          renderSpeak();
        });
        wgrid.appendChild(b);
      });
      picker.appendChild(wgrid);
    } else {
      var wrap = document.createElement("div");
      wrap.className = "speak-selects";
      var f1 = document.createElement("div");
      f1.className = "field";
      var l1 = document.createElement("label");
      l1.textContent = T("speakSurahLabel");
      var selS = document.createElement("select");
      selS.id = "speakSurahSel";
      SHORT_SURAHS.forEach(function (s) {
        var o = document.createElement("option");
        o.value = s[0];
        o.textContent = QL ? QL.surahName(s[0], s[1]) : "سورہ " + s[1];
        selS.appendChild(o);
      });
      selS.value = String(speakState.surah);
      selS.addEventListener("change", function () {
        speakState.surah = +selS.value;
        speakState.ayah = 1;
        speakState.ayahText = "";
        speakState.lastResult = null;
        loadSpeakAyah(speakState.surah, function (ayahs) {
          if (ayahs && ayahs.length) speakState.ayahText = ayahs[0];
          renderSpeak();
        });
        renderSpeak();
      });
      f1.appendChild(l1);
      f1.appendChild(selS);
      var f2 = document.createElement("div");
      f2.className = "field";
      var l2 = document.createElement("label");
      l2.textContent = T("speakAyahLabel");
      var selA = document.createElement("select");
      selA.id = "speakAyahSel";
      var cached = speakState.ayahCache[speakState.surah];
      if (cached && cached.length) {
        for (var n = 1; n <= cached.length; n++) {
          var o2 = document.createElement("option");
          o2.value = n;
          o2.textContent = QL ? QL.fmtNum(n) : String(n);
          selA.appendChild(o2);
        }
        selA.value = String(speakState.ayah);
      } else {
        var o3 = document.createElement("option");
        o3.value = "1";
        o3.textContent = "…";
        selA.appendChild(o3);
        loadSpeakAyah(speakState.surah, function (ayahs) {
          if (ayahs && ayahs.length) speakState.ayahText = ayahs[speakState.ayah - 1] || "";
          renderSpeak();
        });
      }
      selA.addEventListener("change", function () {
        speakState.ayah = +selA.value;
        var c = speakState.ayahCache[speakState.surah];
        speakState.ayahText = c ? (c[speakState.ayah - 1] || "") : "";
        speakState.lastResult = null;
        renderSpeak();
      });
      f2.appendChild(l2);
      f2.appendChild(selA);
      wrap.appendChild(f1);
      wrap.appendChild(f2);
      picker.appendChild(wrap);
    }
  }

  function renderSpeakTarget() {
    var box = $("speakTarget");
    var meta = $("speakTargetMeta");
    if (!box || !meta) return;
    if (speakState.type === "ayah" && !speakState.ayahText) {
      box.textContent = "…";
      meta.textContent = T("loadingWord");
      return;
    }
    box.textContent = speakTargetText();
    var kind = speakState.type === "letter" ? T("speakTargetLetter") : speakState.type === "word" ? T("speakTargetWord") : T("speakTargetAyah");
    meta.textContent = kind + " — " + speakTargetMeta();
  }

  function renderSpeakBest() {
    var el = $("speakBest");
    if (!el) return;
    var b = getSpeakBest()[speakState.type];
    if (b && b.tries > 0) {
      el.textContent = T("speakBest") + ": " + (QL ? QL.fmtNum(Math.round(b.best * 100)) : Math.round(b.best * 100)) + "%";
    } else el.textContent = "";
  }

  function renderSpeak() {
    var supported = !!SR;
    var unsup = $("speakUnsupported");
    if (unsup) unsup.classList.toggle("hidden", supported);
    var mic = $("speakMicBtn");
    if (mic) mic.disabled = !supported;
    ["letter", "word", "ayah"].forEach(function (t) {
      var b = $("speakType" + t.charAt(0).toUpperCase() + t.slice(1));
      if (b) b.setAttribute("aria-pressed", speakState.type === t ? "true" : "false");
    });
    var label = $("speakPickerLabel");
    if (label) label.textContent = T(speakState.type === "letter" ? "speakPickLetter" : speakState.type === "word" ? "speakPickWord" : "speakPickAyah");
    renderSpeakPicker();
    renderSpeakTarget();
    renderSpeakBest();
    if (speakState.lastResult) renderSpeakResult(speakState.lastResult);
    else { var rb = $("speakResult"); if (rb) rb.classList.add("hidden"); }
    if (!speakState.listening) { var ml = $("speakMicLabel"); if (ml) ml.textContent = T("speakMicTap"); }
  }

  function setSpeakType(t) {
    if (speakState.type === t) return;
    speakState.type = t;
    speakState.lastResult = null;
    if (t === "ayah" && !speakState.ayahCache[speakState.surah]) {
      loadSpeakAyah(speakState.surah, function (ayahs) {
        if (ayahs && ayahs.length) speakState.ayahText = ayahs[speakState.ayah - 1] || "";
        renderSpeak();
      });
    }
    renderSpeak();
  }

  function speakHearFirst() {
    if (speakState.type === "letter") speak(LETTERS[speakState.letter].g + "َ");
    else if (speakState.type === "word") speak(JOINED[speakState.word].w);
    else if (speakState.ayahText) {
      try { sAudio.pause(); } catch (e) {}
      sAudio.src = ayahAudioUrl(speakState.surah, speakState.ayah);
      sAudio.play().catch(function () {});
    }
  }

  function speakRandom() {
    if (speakState.type === "letter") speakState.letter = Math.floor(Math.random() * LETTERS.length);
    else if (speakState.type === "word") speakState.word = Math.floor(Math.random() * JOINED.length);
    else {
      var s = SHORT_SURAHS[Math.floor(Math.random() * SHORT_SURAHS.length)];
      speakState.surah = s[0];
      var cached = speakState.ayahCache[s[0]];
      if (cached && cached.length) {
        speakState.ayah = 1 + Math.floor(Math.random() * cached.length);
        speakState.ayahText = cached[speakState.ayah - 1];
      } else {
        speakState.ayah = 1;
        speakState.ayahText = "";
        loadSpeakAyah(s[0], function (ayahs) {
          if (ayahs && ayahs.length) {
            speakState.ayah = 1 + Math.floor(Math.random() * ayahs.length);
            speakState.ayahText = ayahs[speakState.ayah - 1];
          }
          renderSpeak();
        });
      }
    }
    speakState.lastResult = null;
    renderSpeak();
  }

  function getSpeakBest() {
    try { return JSON.parse(localStorage.getItem(SPEAK_BEST_KEY) || "{}"); } catch (e) { return {}; }
  }
  function recordSpeakBest(pct) {
    var b = getSpeakBest();
    var cur = b[speakState.type] || { best: 0, tries: 0 };
    cur.tries += 1;
    if (pct > cur.best) cur.best = pct;
    b[speakState.type] = cur;
    try { localStorage.setItem(SPEAK_BEST_KEY, JSON.stringify(b)); } catch (e) {}
  }

  function showSpeakError(key) {
    var el = $("speakError");
    if (!el) return;
    el.textContent = T(key);
    el.classList.remove("hidden");
  }
  function hideSpeakError() {
    var el = $("speakError");
    if (el) el.classList.add("hidden");
  }
  function setMicListening(on) {
    speakState.listening = on;
    var btn = $("speakMicBtn");
    if (btn) btn.classList.toggle("listening", on);
    var label = $("speakMicLabel");
    if (label) label.textContent = T(on ? "speakListening" : "speakMicTap");
  }

  function showResult(target, transcript) {
    var cmp = compareWords(target, transcript || "");
    var pct = cmp.total ? cmp.matched / cmp.total : 0;
    speakState.lastResult = { target: target, transcript: transcript || "", cmp: cmp, pct: pct };
    renderSpeakResult(speakState.lastResult);
    if (transcript && cmp.total) recordSpeakBest(pct);
    renderSpeakBest();
  }

  function renderSpeakResult(r) {
    var box = $("speakResult");
    if (!box) return;
    box.classList.remove("hidden");
    if (!r.transcript) {
      box.innerHTML =
        '<p class="speak-verdict bad">' + esc(T("speakNothingHeard")) + '</p>' +
        '<div class="row-btns"><button class="tool-btn primary" id="speakRetryBtn" type="button">' + esc(T("speakTryAgain")) + '</button></div>';
    } else {
      var chips = r.cmp.words.map(function (w) {
        return '<span class="speak-word ' + (w.ok ? "ok" : "missed") + ' quran-font">' + esc(w.w) + (w.ok ? " ✓" : " ✗") + '</span>';
      }).join("");
      r.cmp.extras.forEach(function (x) {
        chips += '<span class="speak-word extra quran-font">' + esc(x) + '</span>';
      });
      var verdict = r.pct === 1 ? T("speakAllCorrect") : r.pct > 0 ? T("speakSomeCorrect") : T("speakNoneCorrect");
      var vcls = r.pct === 1 ? " good" : r.pct === 0 ? " bad" : "";
      box.innerHTML =
        '<p class="speak-heard"><span class="speak-heard-label">' + esc(T("speakYouSaid")) + '</span> <span class="speak-heard-text quran-font">' + esc(r.transcript) + '</span></p>' +
        '<div class="speak-words">' + chips + '</div>' +
        '<p class="speak-verdict' + vcls + '">' + esc(verdict) + '</p>' +
        '<p class="speak-score">' + esc(T("speakScore")) + ': ' + esc(QL ? QL.fmtNum(r.cmp.matched) : r.cmp.matched) + ' / ' + esc(QL ? QL.fmtNum(r.cmp.total) : r.cmp.total) + '</p>' +
        '<div class="row-btns"><button class="tool-btn primary" id="speakRetryBtn" type="button">' + esc(T("speakTryAgain")) + '</button></div>';
    }
    var rb = $("speakRetryBtn");
    if (rb) rb.addEventListener("click", startSpeakCheck);
  }

  function startSpeakCheck() {
    if (!SR) return;
    if (speakState.listening) { try { recog && recog.stop(); } catch (e) {} return; }
    if (speakState.type === "ayah" && !speakState.ayahText) return;
    hideSpeakError();
    stopSpeak();
    try { sAudio.pause(); } catch (e) {}
    var target = speakTargetText();
    try {
      recog = new SR();
    } catch (e) { showSpeakError("speakError"); return; }
    recog.lang = "ar-SA";
    recog.interimResults = false;
    recog.maxAlternatives = 5;
    recog.continuous = false;
    recog.onresult = function (ev) {
      var alts = ev.results[0];
      var best = null, bestScore = -1;
      for (var i = 0; i < alts.length; i++) {
        var tr = alts[i].transcript || "";
        var cmp = compareWords(target, tr);
        var sc = cmp.total ? cmp.matched / cmp.total : 0;
        if (sc > bestScore) { bestScore = sc; best = tr; }
      }
      showResult(target, best || "");
    };
    recog.onerror = function (ev) {
      var err = (ev && ev.error) || "";
      if (err === "not-allowed" || err === "service-not-allowed") showSpeakError("speakMicDenied");
      else if (err === "no-speech") showSpeakError("speakNoSpeech");
      else if (err === "network") showSpeakError("speakNeedNet");
      else showSpeakError("speakError");
    };
    recog.onend = function () { setMicListening(false); };
    try {
      setMicListening(true);
      recog.start();
    } catch (e) {
      setMicListening(false);
      showSpeakError("speakError");
    }
  }

  /* ---------- Recommended apps ---------- */
  function renderApps() {
    var grid = $("appsGrid");
    if (!grid) return;
    grid.innerHTML = "";
    APPS.forEach(function (app) {
      var card = document.createElement("div");
      card.className = "app-card";
      var desc = QL && QL.get() === "en" ? app.dEn : app.dUr;
      var btns = '<a class="store-btn" href="' + esc(app.play) + '" target="_blank" rel="noopener">' + esc(T("getPlay")) + '</a>';
      if (app.ios) btns += '<a class="store-btn" href="' + esc(app.ios) + '" target="_blank" rel="noopener">' + esc(T("getAppStore")) + '</a>';
      card.innerHTML =
        '<div class="app-name">' + esc(app.name) + ' <span class="app-free">' + esc(T("freeWord")) + '</span></div>' +
        '<p class="app-desc">' + esc(desc) + '</p>' +
        '<div class="app-links">' + btns + '</div>';
      grid.appendChild(card);
    });
  }

  /* ---------- render all + init ---------- */
  function renderAll() {
    renderPath();
    renderLetters();
    renderHarakat();
    renderForms();
    renderTajweed();
    renderShortSurahs();
    renderApps();
    renderBest();
    renderSpeak();
    if (quiz.qi > 0 && quiz.qi <= quiz.total) {
      $("quizScore").textContent = T("quizScore") + ": " + QL.fmtNum(quiz.score) + "/" + QL.fmtNum(quiz.total);
      $("quizQ").textContent = T("quizQof") + " " + QL.fmtNum(quiz.qi) + " " + T("ofWord") + " " + QL.fmtNum(quiz.total) + " — " + (quiz.mode === "listen" ? T("quizListenQ") : T("quizSeeQ"));
    }
  }

  window.QURAN_TITLE_KEY = "learnTitle";

  $("playAllBtn").addEventListener("click", playAllLetters);
  $("stopAllBtn").addEventListener("click", function () { stopSpeak(); if (playAllTimer) { clearTimeout(playAllTimer); playAllTimer = null; } });
  document.querySelectorAll("[data-step-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-step-toggle");
      setDone(id, !getDone()[id]);
    });
  });
  $("practicePlayBtn").addEventListener("click", function () {
    if (practice.playing) stopPractice();
    else if (practice.ayahs.length) playPracticeAyah(1);
  });
  $("quizModeListen").addEventListener("click", function () { newQuiz("listen"); });
  $("quizModeSee").addEventListener("click", function () { newQuiz("see"); });
  $("quizNextBtn").addEventListener("click", nextQuestion);
  $("quizNewBtn").addEventListener("click", function () { newQuiz(quiz.mode); });
  $("speakTypeLetter").addEventListener("click", function () { setSpeakType("letter"); });
  $("speakTypeWord").addEventListener("click", function () { setSpeakType("word"); });
  $("speakTypeAyah").addEventListener("click", function () { setSpeakType("ayah"); });
  $("speakHearBtn").addEventListener("click", speakHearFirst);
  $("speakRandomBtn").addEventListener("click", speakRandom);
  $("speakMicBtn").addEventListener("click", startSpeakCheck);

  document.addEventListener("quran-lang-change", function () {
    if (QL) QL.applyLang();
    renderAll();
  });

  renderAll();
  if (QL) QL.applyLang();
  newQuiz("listen");

  /* Test hook: live mic recognition cannot be driven headless, so the
     compare logic and result rendering are exposed for testing. */
  window.__QURAN_SPEAK_TEST = {
    normalizeArabic: normalizeArabic,
    compareWords: compareWords,
    showResult: showResult,
    setType: setSpeakType,
    getState: function () {
      return {
        type: speakState.type, letter: speakState.letter, word: speakState.word,
        surah: speakState.surah, ayah: speakState.ayah, ayahText: speakState.ayahText,
        supported: !!SR, listening: speakState.listening
      };
    }
  };
})();
