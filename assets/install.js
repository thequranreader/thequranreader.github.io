/* ---------------------------------------------------------------
   Home-screen install — add this page on the phone like a normal app.

   The core problem, in plain words: this page runs inside Muse's
   frame (iframe). The browser's "Install app" / "Add to Home
   screen" always applies to the top-level page — the Muse app or
   the Muse link page — so adding from there makes a Muse shortcut.
   The Quran's own shortcut is only made when this page itself is
   open at the top in Chrome — then its own manifest
   (manifest.webmanifest), name «القرآن الكريم» and Quran icon apply.
   So this banner:
   • inside a host app, it opens by itself and shows the reason and
     the correct route, plus how to spot/delete the wrong Muse
     shortcut;
   • in Chrome at the top, it runs the real install prompt.
   All text goes through QURAN_LANG so the banner follows the
   Urdu / English switch (choice saved in localStorage).
   --------------------------------------------------------------- */
(function () {
  "use strict";
  var L = window.QURAN_LANG || null;
  function t(key) { return L ? L.t(key) : key; }

  var banner = document.getElementById("installBanner");
  if (!banner) return;
  var installBtn = document.getElementById("installBtn");
  var closeBtn = document.getElementById("installClose");
  var stepsBox = document.getElementById("installSteps");

  /* If already installed (opened from the home screen), never show */
  var standalone =
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true;
  if (standalone) return;

  /* Are we trapped inside an app/frame? Then the browser install
     makes a shortcut for the top app (Muse), not for this page. */
  var embedded = false;
  try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  var ua = window.navigator.userAgent || "";
  var inAppBrowser = /; wv\)/.test(ua) || /\bMuse\b/i.test(ua);
  var insideHostApp = embedded || inAppBrowser;

  var ios = /iphone|ipad|ipod/i.test(ua) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);

  /* ---------- Real install prompt (only when this page is on top) ---------- */
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    /* When the real prompt is available, the button promises what it can do */
    installBtn.textContent = t("installAdd");
  });
  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    banner.classList.remove("show");
  });

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }

  function stepsHtml() {
    if (insideHostApp) {
      /* Adding from inside Muse makes a Muse shortcut — explain why
         plainly and show the route that gives the Quran icon/name:
         open this same page alone in Chrome first. */
      return (
        "<strong>" + esc(t("installStepsHostTitle")) + "</strong>" +
        "<p style=\"margin:4px 0 0\">" + esc(t("installStepsHostBody")) + "</p>" +
        "<ol>" +
        "<li>" + esc(t("installStepsHost1")) + "</li>" +
        "<li>" + esc(t("installStepsHost2")) + "</li>" +
        "<li>" + esc(t("installStepsHost3")) + "</li>" +
        "<li>" + esc(t("installStepsHost4")) + "</li>" +
        "</ol>"
      );
    }
    if (ios) {
      return (
        "<strong>" + esc(t("installStepsIosTitle")) + "</strong>" +
        "<ol>" +
        "<li>" + esc(t("installStepsIos1")) + "</li>" +
        "<li>" + esc(t("installStepsIos2")) + "</li>" +
        "<li>" + esc(t("installStepsIos3")) + "</li>" +
        "</ol>"
      );
    }
    return (
      "<strong>" + esc(t("installStepsChromeTitle")) + "</strong>" +
      "<ol>" +
      "<li>" + esc(t("installStepsChrome1")) + "</li>" +
      "<li>" + esc(t("installStepsChrome2")) + "</li>" +
      "<li>" + esc(t("installStepsChrome3")) + "</li>" +
      "</ol>"
    );
  }

  function showSteps() {
    stepsBox.innerHTML = stepsHtml();
    stepsBox.classList.add("show");
  }

  installBtn.addEventListener("click", function () {
    if (deferredPrompt && !insideHostApp) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function (choice) {
        if (choice && choice.outcome === "accepted") {
          banner.classList.remove("show");
        } else {
          showSteps();
        }
        deferredPrompt = null;
      }).catch(function () { showSteps(); });
    } else {
      showSteps();
    }
  });
  closeBtn.addEventListener("click", function () {
    banner.classList.remove("show");
  });

  /* If the language changes while the steps are open, re-render them
     in the new language; keep the button's promise honest. */
  document.addEventListener("quran-lang-change", function () {
    installBtn.textContent = deferredPrompt && !insideHostApp ? t("installAdd") : t("installHow");
    if (stepsBox.classList.contains("show")) showSteps();
  });

  banner.classList.add("show");
  /* Inside a host app, open the explanation by itself — that is the
     case where the wrong (Muse) shortcut is made, and the user should
     see the reason and the correct route without tapping first. */
  if (insideHostApp) showSteps();
})();
