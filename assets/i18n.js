/* ---------------------------------------------------------------
   Quran Reader — shared language system (Urdu / English)
   Loaded by index.html and learn.html BEFORE their main scripts.
   - Choice is saved in localStorage ("quran-lang"), default Urdu.
   - Static text: elements with data-i18n / data-i18n-html /
     data-i18n-ph (placeholder) / data-i18n-aria (aria-label).
   - Dynamic text: pages call QURAN_LANG.t(key), .tf(key, vars),
     .fmtNum(n), .surahName(n, arabicName), .juzTitle(juz),
     .reciterName(i) and re-render on the "quran-lang-change" event.
   - Quran text itself is never translated; surah names stay in
     Arabic, with English transliteration shown in English mode.
   --------------------------------------------------------------- */
(function () {
  "use strict";

  var DICT = {
    title: { ur: "القرآن الكريم — پڑھنا اور سننا", en: "The Holy Quran — Read & Listen" },
    learnTitle: { ur: "قرآن سیکھیں — شروع سے", en: "Learn Quran — from the beginning" },
    appSub: { ur: "عثمانی رسم الخط میں پڑھیں اور آٹھ قراء کی آوازوں میں آیت بہ آیت تلاوت سنیں — سورہ یا پارہ منتخب کریں", en: "Read in Uthmani script and listen ayah by ayah in the voices of eight reciters — choose a Surah or a Juz" },
    reciterLabel: { ur: "قاری منتخب کریں", en: "Choose reciter" },
    searchLabel: { ur: "سورہ تلاش کریں", en: "Search Surah" },
    searchPh: { ur: "سورہ کا نام یا نمبر لکھیں…", en: "Type a surah name or number…" },
    tabSurahs: { ur: "سورتیں", en: "Surahs" },
    tabParah: { ur: "پارے (۳۰)", en: "Juz (30)" },
    tabBookmarks: { ur: "نشانات", en: "Bookmarks" },
    tabsAria: { ur: "ایپ کے حصے", en: "App sections" },
    navLearn: { ur: "قرآن سیکھیں", en: "Learn Quran" },
    navReader: { ur: "واپس پڑھیں", en: "Back to Reader" },
    installTitle: { ur: "فون پر ایپ کی طرح شامل کریں", en: "Add it like an app on your phone" },
    installText: { ur: "ایک بار ہوم اسکرین پر شامل کر لیں — پھر قرآن مجید صرف ایک ٹیپ سے کھلے گا، بالکل دوسری ایپس کی طرح۔", en: "Add it to your home screen once — then the Quran opens with a single tap, just like any other app." },
    installHow: { ur: "طریقہ دیکھیں", en: "See how" },
    installAdd: { ur: "شامل کریں", en: "Add" },
    installClose: { ur: "بند کریں", en: "Close" },
    noResults: { ur: "آپ کی تلاش سے ملتی جلتی کوئی سورہ نہیں ملی۔", en: "No surah matches your search." },
    parahIntro: { ur: "کوئی بھی پارہ منتخب کریں — اس پارے کا مکمل متن ایک ساتھ کھل جائے گا۔", en: "Choose any Juz — its full text will open together." },
    noBookmarks: { ur: "ابھی کوئی نشان نہیں لگایا گیا۔<br />کوئی سورہ کھولیں، کسی آیت پر کلک کریں، پھر «نشان لگائیں» دبائیں۔", en: "No bookmarks yet.<br />Open a Surah, tap an ayah, then press “Bookmark”." },
    backBtn: { ur: "→ واپس فہرست", en: "← Back to list" },
    fontDownAria: { ur: "حروف چھوٹے کریں", en: "Make text smaller" },
    fontUpAria: { ur: "حروف بڑے کریں", en: "Make text bigger" },
    bookmarkAdd: { ur: "نشان لگائیں", en: "Bookmark" },
    bookmarkRemove: { ur: "نشان لگا ہوا — ہٹا دیں", en: "Bookmarked — remove" },
    listenSurah: { ur: "▶ سورہ سنیں", en: "▶ Listen to Surah" },
    listenJuz: { ur: "▶ پارہ سنیں", en: "▶ Listen to Juz" },
    prevSurah: { ur: "پچھلی سورہ", en: "Previous Surah" },
    nextSurah: { ur: "اگلی سورہ", en: "Next Surah" },
    prevJuz: { ur: "پچھلا پارہ", en: "Previous Juz" },
    nextJuz: { ur: "اگلا پارہ", en: "Next Juz" },
    hint: { ur: "کسی بھی آیت پر کلک کریں تو تلاوت وہیں سے شروع ہو جائے گی اور چلتی ہوئی آیت نمایاں ہوتی رہے گی۔", en: "Tap any ayah and recitation starts from there; the playing ayah stays highlighted." },
    legendMadd: { ur: "سبز = مد (موٹا)", en: "Green = Madd (bold)" },
    legendGhunna: { ur: "سرخ = غنہ", en: "Red = Ghunna" },
    legendQalqala: { ur: "نیلا = قلقلہ", en: "Blue = Qalqala" },
    tajweedToggle: { ur: "تجوید رنگ", en: "Tajweed colours" },
    mushafToggle: { ur: "مصحف انداز", en: "Mushaf style" },
    footerNote: { ur: "قرآنی متن عثمانی رسم الخط میں ہے اور تلاوت ہر آیت کی الگ الگ ہے۔ آپ کے نشانات اور آخری پڑھی ہوئی جگہ صرف اسی وزٹ کے دوران محفوظ رہتے ہیں۔", en: "The Quranic text is in Uthmani script, with separate audio for every ayah. Your bookmarks and last-read place are saved only during this visit." },
    playerAria: { ur: "تلاوت کا پلیئر", en: "Recitation player" },
    prevAyahAria: { ur: "پچھلی آیت", en: "Previous ayah" },
    nextAyahAria: { ur: "اگلی آیت", en: "Next ayah" },
    playPauseAria: { ur: "چلائیں یا روکیں", en: "Play or pause" },
    closePlayerAria: { ur: "پلیئر بند کریں", en: "Close player" },
    loadingSurah: { ur: "سورہ لوڈ ہو رہی ہے…", en: "Loading Surah…" },
    loadingJuz: { ur: "پارہ لوڈ ہو رہا ہے…", en: "Loading Juz…" },
    loadFailSurah: { ur: "سورہ کا متن لوڈ نہیں ہو سکا۔ اپنا انٹرنیٹ کنکشن چیک کریں اور دوبارہ کوشش کریں۔", en: "The Surah text could not be loaded. Check your internet connection and try again." },
    loadFailJuz: { ur: "پارے کا متن لوڈ نہیں ہو سکا۔ اپنا انٹرنیٹ کنکشن چیک کریں اور دوبارہ کوشش کریں۔", en: "The Juz text could not be loaded. Check your internet connection and try again." },
    retry: { ur: "دوبارہ کوشش کریں", en: "Try again" },
    continueReading: { ur: "پڑھنا جاری رکھیں:", en: "Continue reading:" },
    makki: { ur: "مکی", en: "Makki" },
    madani: { ur: "مدنی", en: "Madani" },
    ayahsWord: { ur: "آیات", en: "ayahs" },
    ayahWord: { ur: "آیت", en: "Ayah" },
    surahNo: { ur: "سورہ نمبر", en: "Surah No." },
    juzNo: { ur: "پارہ نمبر", en: "Juz No." },
    fromWord: { ur: "سے", en: "from" },
    toWord: { ur: "تک", en: "to" },
    totalAyahs: { ur: "کل آیات", en: "Total ayahs" },
    deleteBtn: { ur: "حذف کریں", en: "Delete" },
    ayahNum: { ur: "آیت نمبر", en: "Ayah No." },
    surahWord: { ur: "سورہ", en: "Surah" },
    juzWord: { ur: "پارہ", en: "Juz" },
    installStepsHostTitle: { ur: "یہ شارٹ کٹ Muse کا کیوں بنتا ہے؟", en: "Why does this shortcut become Muse?" },
    installStepsHostBody: { ur: "یہ صفحہ اس وقت Muse کے اندر کھلا ہے۔ «ہوم اسکرین پر شامل کریں» ہمیشہ اوپر والی ایپ کا شارٹ کٹ بناتا ہے، اندر کھلے صفحے کا نہیں — اسی لیے یہاں سے شامل کرنے پر Muse کا آئیکن آتا ہے۔ قرآن کا اپنا آئیکن اور نام صرف تب آئے گا جب یہی صفحہ اکیلا Chrome براؤزر میں کھلا ہو:", en: "This page is currently open inside Muse. “Add to Home screen” always creates a shortcut for the top-level app, not the page inside it — that is why adding from here gives the Muse icon. The Quran’s own icon and name only appear when this same page is open on its own in the Chrome browser:" },
    installStepsHost1: { ur: "اس صفحے کا لنک کاپی کریں — یا Muse ایپ کے اوپر والے مینیو میں «براؤزر میں کھولیں» ملے تو وہی منتخب کریں۔", en: "Copy this page’s link — or, if the Muse app’s top menu has “Open in browser”, choose that." },
    installStepsHost2: { ur: "Chrome براؤزر کھولیں اور لنک وہاں کھولیں۔", en: "Open the Chrome browser and open the link there." },
    installStepsHost3: { ur: "Chrome میں اوپر کونے کے تین نقطوں والے مینیو سے «ایپ انسٹال کریں» یا «ہوم اسکرین پر شامل کریں» دبائیں، پھر «انسٹال کریں» / «شامل کریں» دبائیں۔", en: "In Chrome, open the three-dot menu in the top corner, tap “Install app” or “Add to Home screen”, then tap “Install” / “Add”." },
    installStepsHost4: { ur: "جانچ لیں: صحیح شارٹ کٹ پر سبز قرآن والا آئیکن اور نام «القرآن الكريم» ہوگا۔ اگر Muse لکھا نظر آئے تو وہ پرانا غلط شارٹ کٹ ہے — اسے دیر تک دبا کر حذف کر دیں اور اوپر والا طریقہ Chrome سے دہرائیں۔", en: "Check it: the correct shortcut has the green Quran icon and the name “القرآن الكريم”. If you see “Muse”, that is the old wrong shortcut — long-press it to delete it, then repeat the steps above from Chrome." },
    installStepsIosTitle: { ur: "طریقہ (Safari):", en: "How to (Safari):" },
    installStepsIos1: { ur: "نیچے درمیان میں موجود «شیئر» بٹن دبائیں۔", en: "Tap the “Share” button at the bottom centre." },
    installStepsIos2: { ur: "فہرست میں سے «ہوم اسکرین پر شامل کریں» منتخب کریں۔", en: "Choose “Add to Home Screen” from the list." },
    installStepsIos3: { ur: "نام «القرآن الكريم» رکھ کر «شامل کریں» دبائیں — قرآن کا آئیکن آپ کی ہوم اسکرین پر آ جائے گا۔", en: "Keep the name “القرآن الكريم” and tap “Add” — the Quran icon will appear on your home screen." },
    installStepsChromeTitle: { ur: "طریقہ (Chrome):", en: "How to (Chrome):" },
    installStepsChrome1: { ur: "براؤزر کے اوپر کونے میں تین نقطوں والا مینیو کھولیں۔", en: "Open the three-dot menu in the top corner of the browser." },
    installStepsChrome2: { ur: "«ایپ انسٹال کریں» یا «ہوم اسکرین پر شامل کریں» پر ٹیپ کریں۔", en: "Tap “Install app” or “Add to Home screen”." },
    installStepsChrome3: { ur: "«شامل کریں» دبائیں — قرآن کا آئیکن «القرآن الكريم» کے نام سے آپ کی ہوم اسکرین پر آ جائے گا۔", en: "Tap “Add” — the Quran icon will appear on your home screen with the name “القرآن الكريم”." },
    /* ---- Learn section ---- */
    learnSub: { ur: "حروف سے لے کر چھوٹی سورتوں تک — آواز کے ساتھ قدم بہ قدم سیکھیں۔", en: "From the letters to the short surahs — learn step by step, with sound." },
    pathTitle: { ur: "سیکھنے کا راستہ", en: "Your learning path" },
    pathDone: { ur: "مکمل ✓", en: "Done ✓" },
    markDone: { ur: "مکمل نشان لگائیں", en: "Mark as done" },
    markUndone: { ur: "مکمل ہٹا دیں", en: "Mark as not done" },
    step1Title: { ur: "۱۔ حروف تہجی", en: "1. The Alphabet" },
    step1Desc: { ur: "۲۹ حروف — ہر حرف پر ٹیپ کریں اور اس کی آواز سنیں۔", en: "The 29 letters — tap any letter to hear its sound." },
    step2Title: { ur: "۲۔ حرکات", en: "2. Harakat (vowel marks)" },
    step2Desc: { ur: "زبر، زیر، پیش اور جزم — حرف کے ساتھ مل کر آواز کیسے بدلتی ہے۔", en: "Fatha, kasra, damma and sukoon — how a mark changes a letter’s sound." },
    step3Title: { ur: "۳۔ حروف جوڑنا", en: "3. Joining letters" },
    step3Desc: { ur: "حروف آپس میں کیسے ملتے ہیں، اور ہر حرف کی الگ الگ شکلیں۔", en: "How letters join together, and each letter’s different forms." },
    step4Title: { ur: "۴۔ تجوید کی بنیادی باتیں", en: "4. Tajweed basics" },
    step4Desc: { ur: "لمبا کرنا، ناک سے آواز اور رکنا — آسان الفاظ میں۔", en: "Stretching, nasal sounds and stopping — in plain words." },
    step5Title: { ur: "۵۔ چھوٹی سورتیں", en: "5. Short Surahs" },
    step5Desc: { ur: "چھوٹی سورتوں سے پڑھنا شروع کریں — سنیں اور ساتھ ساتھ پڑھیں۔", en: "Start reading with the short surahs — listen and read along." },
    quizTitle: { ur: "مشق اور کوئز", en: "Practice & quiz" },
    quizDesc: { ur: "جو سیکھا ہے اسے پرکھیں — سنیں یا دیکھیں اور صحیح جواب چنیں۔", en: "Test what you have learned — listen or look and choose the right answer." },
    appsTitle: { ur: "فون کے لیے تجویز کردہ ایپس", en: "Recommended apps for your phone" },
    appsNote: { ur: "یہ ایپس دوسروں کی بنائی ہوئی ہیں — مزید سیکھنے اور مشق کے لیے اپنے فون پر ڈاؤن لوڈ کریں۔", en: "These apps are made by others — download them on your phone to learn and practise more." },
    voiceNote: { ur: "آواز آپ کے فون کی عربی آواز ہے، کسی قاری کی ریکارڈنگ نہیں۔", en: "The sound uses your phone’s Arabic voice, not a reciter’s recording." },
    playAll: { ur: "سب سنائیں", en: "Play all" },
    tapToHear: { ur: "سننے کے لیے ٹیپ کریں", en: "Tap to hear" },
    makhraj: { ur: "مخرج", en: "Makhraj (origin)" },
    formsTitle: { ur: "حرف کی شکلیں", en: "Letter forms" },
    formIsolated: { ur: "اکیلا", en: "Alone" },
    formStart: { ur: "شروع میں", en: "At the start" },
    formMiddle: { ur: "درمیان میں", en: "In the middle" },
    formEnd: { ur: "آخر میں", en: "At the end" },
    joiningExamples: { ur: "جوڑ کر پڑھیں", en: "Read them joined" },
    quizListen: { ur: "سن کر بتائیں", en: "Listen & tell" },
    quizSee: { ur: "دیکھ کر بتائیں", en: "Look & tell" },
    quizListenQ: { ur: "آپ نے کون سا حرف سنا؟", en: "Which letter did you hear?" },
    quizSeeQ: { ur: "یہ کیسے پڑھا جائے گا؟", en: "How is this read?" },
    quizNext: { ur: "اگلا سوال", en: "Next question" },
    quizNew: { ur: "نیا کوئز", en: "New quiz" },
    quizScore: { ur: "نمبر", en: "Score" },
    quizCorrect: { ur: "صحیح! ✓", en: "Correct! ✓" },
    quizWrong: { ur: "غلط — صحیح جواب یہ ہے:", en: "Not quite — the correct answer is:" },
    quizDone: { ur: "کوئز مکمل! آپ کے نمبر:", en: "Quiz complete! Your score:" },
    quizQof: { ur: "سوال", en: "Question" },
    listenSurahBtn: { ur: "پوری سورہ سنیں", en: "Listen to the whole Surah" },
    openInReader: { ur: "ریڈر میں کھولیں", en: "Open in Reader" },
    learnFooter: { ur: "یہ صفحہ سیکھنے میں مدد کے لیے ہے — صحیح تلفظ کے لیے کسی استاد سے ضرور پوچھیں۔", en: "This page is a learning aid — do check your pronunciation with a teacher." },
    alphabetNote: { ur: "حروف دائیں سے بائیں پڑھے جاتے ہیں — الف سے شروع کریں۔", en: "Letters are read right to left — start from Alif." },
    colMark: { ur: "نشان", en: "Mark" },
    colName: { ur: "نام", en: "Name" },
    colSound: { ur: "آواز", en: "Sound" },
    colExample: { ur: "مثال", en: "Example" },
    tajweedExample: { ur: "مثال", en: "Example" },
    tajweedTry: { ur: "سننے کے لیے مثال پر ٹیپ کریں", en: "Tap the example to hear it" },
    ofWord: { ur: "از", en: "of" },
    playWord: { ur: "سنائیں", en: "Play" },
    stopWord: { ur: "روکیں", en: "Stop" },
    loadingWord: { ur: "لوڈ ہو رہا ہے…", en: "Loading…" },
    bestScore: { ur: "بہترین نمبر", en: "Best score" },
    surahPractice: { ur: "مشق کے لیے سورہ منتخب کریں", en: "Choose a surah to practise" },
    makhrajThroat: { ur: "حلق سے", en: "Throat" },
    makhrajTongue: { ur: "زبان سے", en: "Tongue" },
    makhrajLips: { ur: "ہونٹوں سے", en: "Lips" },
    makhrajMouth: { ur: "منہ سے", en: "Mouth" },
    getPlay: { ur: "Google Play", en: "Google Play" },
    getAppStore: { ur: "App Store", en: "App Store" },
    freeWord: { ur: "مفت", en: "Free" },
    /* ---- Speak & Check ---- */
    speakTitle: { ur: "بول کر چیک کریں", en: "Speak & Check" },
    speakDesc: { ur: "اپنی پڑھائی بول کر سنائیں — صفحہ بتائے گا کہ کون سے الفاظ صحیح آئے۔", en: "Say your practice out loud — the page will show which words came out right." },
    speakHonest: { ur: "یہ جانچ صرف الفاظ ملاتی ہے — تجوید کا فیصلہ استاد کی طرح نہیں کر سکتی۔ اصل تجوید کی جانچ کے لیے نیچے والی ایپ Tarteel استعمال کریں۔", en: "This check only matches the words you said — it cannot judge tajweed like a teacher. For real tajweed feedback, use the Tarteel app below." },
    speakUnsupported: { ur: "آپ کے براؤزر میں بول کر جانچ نہیں چلتی۔ یہ جانچ Android پر Chrome میں کام کرتی ہے — براہ کرم یہ صفحہ Chrome میں کھولیں۔", en: "Speech check does not work in this browser. It works in Chrome on Android — please open this page in Chrome." },
    speakLetter: { ur: "حرف", en: "Letter" },
    speakWord: { ur: "لفظ", en: "Word" },
    speakAyah: { ur: "آیت", en: "Ayah" },
    speakHearFirst: { ur: "پہلے سنیں", en: "Hear it first" },
    speakRandom: { ur: "کوئی اور", en: "Another one" },
    speakMicTap: { ur: "بولنے کے لیے مائک دبائیں", en: "Tap the mic to speak" },
    speakListening: { ur: "سن رہا ہوں… بولیں", en: "Listening… speak now" },
    speakProcessing: { ur: "چیک ہو رہا ہے…", en: "Checking…" },
    speakYouSaid: { ur: "آپ نے کہا:", en: "You said:" },
    speakNothingHeard: { ur: "کچھ سنائی نہیں دیا — دوبارہ کوشش کریں۔", en: "Nothing was heard — please try again." },
    speakTryAgain: { ur: "دوبارہ کوشش کریں", en: "Try again" },
    speakAllCorrect: { ur: "ماشاءاللہ! سب صحیح — بہت خوب!", en: "MashaAllah! All correct — well done!" },
    speakSomeCorrect: { ur: "کچھ الفاظ صحیح ہیں — دوبارہ کوشش کریں۔", en: "Some words are right — try again." },
    speakNoneCorrect: { ur: "کوئی لفظ نہیں ملا — پہلے سنیں، پھر بولیں۔", en: "No words matched — listen first, then speak." },
    speakScore: { ur: "صحیح الفاظ", en: "Words correct" },
    speakBest: { ur: "بہترین", en: "Best" },
    speakMicDenied: { ur: "مائک کی اجازت نہیں ملی — Chrome میں اس سائٹ کے لیے مائک آن کریں (ایڈریس بار کے پاس تالے والے آئیکن سے)۔", en: "Microphone permission was denied — turn the mic on for this site in Chrome (from the lock icon near the address bar)." },
    speakNoSpeech: { ur: "کچھ سنائی نہیں دیا — مائک کے قریب بولیں اور دوبارہ کوشش کریں۔", en: "No speech was heard — speak close to the mic and try again." },
    speakNeedNet: { ur: "آواز کی پہچان کے لیے انٹرنیٹ درکار ہے — اپنا کنکشن چیک کریں۔", en: "Speech recognition needs the internet — please check your connection." },
    speakError: { ur: "آواز کی جانچ شروع نہیں ہو سکی — دوبارہ کوشش کریں۔", en: "Speech check could not start — please try again." },
    speakPickLetter: { ur: "حرف چنیں", en: "Choose a letter" },
    speakPickWord: { ur: "لفظ چنیں", en: "Choose a word" },
    speakPickAyah: { ur: "سورہ اور آیت چنیں", en: "Choose a surah and ayah" },
    speakTargetLetter: { ur: "یہ حرف بولیں", en: "Say this letter" },
    speakTargetWord: { ur: "یہ لفظ بولیں", en: "Say this word" },
    speakTargetAyah: { ur: "یہ آیت بولیں", en: "Say this ayah" },
    speakMissedWord: { ur: "رہ گیا", en: "Missed" },
    speakExtraWord: { ur: "اضافی", en: "Extra" },
    speakSurahLabel: { ur: "سورہ", en: "Surah" },
    speakAyahLabel: { ur: "آیت", en: "Ayah" }
  };

  /* Surah transliterations (1..114), for English mode */
  var SURAH_EN = ["Al-Fatihah","Al-Baqarah","Aal-e-Imran","An-Nisa","Al-Ma'idah","Al-An'am","Al-A'raf","Al-Anfal","At-Tawbah","Yunus","Hud","Yusuf","Ar-Ra'd","Ibrahim","Al-Hijr","An-Nahl","Al-Isra","Al-Kahf","Maryam","Ta-Ha","Al-Anbiya","Al-Hajj","Al-Mu'minun","An-Nur","Al-Furqan","Ash-Shu'ara","An-Naml","Al-Qasas","Al-Ankabut","Ar-Rum","Luqman","As-Sajdah","Al-Ahzab","Saba","Fatir","Ya-Sin","As-Saffat","Sad","Az-Zumar","Ghafir","Fussilat","Ash-Shura","Az-Zukhruf","Ad-Dukhan","Al-Jathiyah","Al-Ahqaf","Muhammad","Al-Fath","Al-Hujurat","Qaf","Adh-Dhariyat","At-Tur","An-Najm","Al-Qamar","Ar-Rahman","Al-Waqi'ah","Al-Hadid","Al-Mujadila","Al-Hashr","Al-Mumtahanah","As-Saff","Al-Jumu'ah","Al-Munafiqun","At-Taghabun","At-Talaq","At-Tahrim","Al-Mulk","Al-Qalam","Al-Haqqah","Al-Ma'arij","Nuh","Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyamah","Al-Insan","Al-Mursalat","An-Naba","An-Nazi'at","Abasa","At-Takwir","Al-Infitar","Al-Mutaffifin","Al-Inshiqaq","Al-Buruj","At-Tariq","Al-A'la","Al-Ghashiyah","Al-Fajr","Al-Balad","Ash-Shams","Al-Layl","Ad-Duha","Ash-Sharh","At-Tin","Al-Alaq","Al-Qadr","Al-Bayyinah","Az-Zalzalah","Al-Adiyat","Al-Qari'ah","At-Takathur","Al-Asr","Al-Humazah","Al-Fil","Quraysh","Al-Ma'un","Al-Kawthar","Al-Kafirun","An-Nasr","Al-Masad","Al-Ikhlas","Al-Falaq","An-Nas"];

  /* Juz names, transliterated (1..30), for English mode */
  var JUZ_EN = ["Alif Lam Meem","Sayaqool","Tilka ar-Rusul","Lan Tanalu","Wal-Muhsanat","La Yuhibbullah","Wa Idha Sami'u","Wa Law Annana","Qal al-Mala","Wa'lamu","Ya'tadhirun","Wa Mamin Da'bbah","Wa Ma Ubarri'","Rubama","Subhanalladhi","Qal Alam","Iqtaraba","Qad Aflaha","Wa Qalalladhina","Amman Khalaq","Utlu Ma Uhiya","Wa Manyaqnut","Wa Mali","Faman Azlam","Ilaihi Yurad","Ha Meem","Qala Fama Khatbukum","Qad Sami'allah","Tabarakalladhi","Amma Yatasa'alun"];

  var RECITER_EN = ["Mishary Rashid Alafasy","Abdul Basit Abdul Samad","Mahmoud Khalil Al-Husary","Muhammad Siddiq Al-Minshawi","Maher Al-Muaiqly","Ali Al-Hudhaify","Muhammad Ayyoub","Saud Al-Shuraim"];

  var AR_DIGITS = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  var KEY = "quran-lang";

  function getLang() {
    try { var l = localStorage.getItem(KEY); return l === "en" ? "en" : "ur"; }
    catch (e) { return "ur"; }
  }
  function t(key) {
    var d = DICT[key];
    if (!d) return key;
    return d[getLang()] || d.ur;
  }
  /* "hello {name}" style templates */
  function tf(key, vars) {
    var s = t(key);
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          s = s.split("{" + k + "}").join(vars[k]);
        }
      }
    }
    return s;
  }
  function fmtNum(n) {
    var s = String(n);
    if (getLang() === "en") return s;
    return s.replace(/\d/g, function (d) { return AR_DIGITS[+d]; });
  }
  /* "سورہ الفاتحة" / "Surah Al-Fatihah" — Arabic name passed in */
  function surahName(num, arName) {
    if (getLang() === "en") return "Surah " + SURAH_EN[num - 1];
    return "سورہ " + arName;
  }
  /* Reader title: "سُورَةُ الفاتحة" / "Surah Al-Fatihah" */
  function surahTitle(num, arName) {
    if (getLang() === "en") return "Surah " + SURAH_EN[num - 1];
    return "سُورَةُ " + arName;
  }
  function juzTitle(juz) {
    if (getLang() === "en") return "Juz " + juz + " — " + JUZ_EN[juz - 1];
    var names = window.PARAH_NAMES || [];
    return "الجزء " + (names[juz - 1] || "");
  }
  function reciterName(i) {
    var r = (window.RECITERS || [])[i];
    if (!r) return "";
    if (getLang() === "en") return r.en || RECITER_EN[i] || r.name;
    return r.name;
  }

  function applyStatic(root) {
    root = root || document;
    var els, i;
    els = root.querySelectorAll("[data-i18n]");
    for (i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute("data-i18n"));
    els = root.querySelectorAll("[data-i18n-html]");
    for (i = 0; i < els.length; i++) els[i].innerHTML = t(els[i].getAttribute("data-i18n-html"));
    els = root.querySelectorAll("[data-i18n-ph]");
    for (i = 0; i < els.length; i++) els[i].setAttribute("placeholder", t(els[i].getAttribute("data-i18n-ph")));
    els = root.querySelectorAll("[data-i18n-aria]");
    for (i = 0; i < els.length; i++) els[i].setAttribute("aria-label", t(els[i].getAttribute("data-i18n-aria")));
  }

  function applyLang() {
    var lang = getLang();
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle("lang-en", lang === "en");
    document.documentElement.classList.toggle("lang-ur", lang === "ur");
    applyStatic(document);
    if (window.QURAN_TITLE_KEY) document.title = t(window.QURAN_TITLE_KEY);
    updateSwitchers();
  }

  function updateSwitchers() {
    var lang = getLang();
    var groups = document.querySelectorAll("[data-lang-switch]");
    for (var i = 0; i < groups.length; i++) {
      var btns = groups[i].querySelectorAll("button[data-lang]");
      for (var j = 0; j < btns.length; j++) {
        var on = btns[j].getAttribute("data-lang") === lang;
        btns[j].setAttribute("aria-pressed", on ? "true" : "false");
        btns[j].classList.toggle("active", on);
      }
    }
  }

  function buildSwitchers() {
    var groups = document.querySelectorAll("[data-lang-switch]");
    for (var i = 0; i < groups.length; i++) {
      if (groups[i].childNodes.length) continue;
      var bUr = document.createElement("button");
      bUr.type = "button"; bUr.setAttribute("data-lang", "ur"); bUr.textContent = "اردو";
      bUr.setAttribute("aria-label", "Urdu");
      var bEn = document.createElement("button");
      bEn.type = "button"; bEn.setAttribute("data-lang", "en"); bEn.textContent = "English";
      bEn.setAttribute("aria-label", "English");
      groups[i].appendChild(bUr);
      groups[i].appendChild(bEn);
    }
    var btns = document.querySelectorAll("[data-lang-switch] button[data-lang]");
    for (var j = 0; j < btns.length; j++) {
      btns[j].addEventListener("click", function () { setLang(this.getAttribute("data-lang")); });
    }
    updateSwitchers();
  }

  function setLang(l) {
    if (l !== "en" && l !== "ur") return;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    applyLang();
    try { document.dispatchEvent(new CustomEvent("quran-lang-change", { detail: { lang: l } })); } catch (e) {}
  }

  window.QURAN_LANG = {
    get: getLang, set: setLang, t: t, tf: tf, fmtNum: fmtNum,
    surahName: surahName, surahTitle: surahTitle, juzTitle: juzTitle,
    reciterName: reciterName, applyLang: applyLang, applyStatic: applyStatic,
    SURAH_EN: SURAH_EN, JUZ_EN: JUZ_EN, RECITER_EN: RECITER_EN
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { buildSwitchers(); applyLang(); });
  } else {
    buildSwitchers(); applyLang();
  }
})();
