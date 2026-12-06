(function () {
  "use strict";

  var KEY = "southcliff-theme";
  var root = document.documentElement;

  if (localStorage.getItem(KEY) === "dark") {
    root.classList.add("dark");
  }

  /* Maintenance switch. /settings/maintenance in the announcements database is
     flipped from admin.html. Pages stay hidden until the answer arrives, so a
     closed site never flashes its content, and they open normally if Firebase
     cannot be reached. admin.html is exempt so the switch can be turned off. */
  var MAINTENANCE_URL = "https://southcliff-3352b-default-rtdb.europe-west1.firebasedatabase.app/settings/maintenance.json";
  var EXEMPT = /\/(?:admin|maintenance)(?:\.html)?$/;

  function checkMaintenance() {
    if (EXEMPT.test(window.location.pathname) || !window.fetch) return;

    root.style.visibility = "hidden";

    function open() {
      root.style.visibility = "";
    }

    var controller = null;
    var timer = 0;
    if ("AbortController" in window) {
      controller = new AbortController();
      timer = window.setTimeout(function () { controller.abort(); }, 1200);
    }

    window.fetch(MAINTENANCE_URL, {
      cache: "no-store",
      signal: controller ? controller.signal : undefined
    }).then(function (response) {
      return response.ok ? response.json() : null;
    }).then(function (on) {
      window.clearTimeout(timer);
      if (on === true) {
        window.location.replace("/maintenance.html");
        return;
      }
      open();
    }).catch(function () {
      window.clearTimeout(timer);
      open();
    });
  }

  checkMaintenance();

  function label() {
    return root.classList.contains("dark") ? "Light" : "Dark";
  }

  function syncBody() {
    if (document.body) {
      document.body.classList.toggle("dark", root.classList.contains("dark"));
    }
  }

  function setTheme(dark) {
    root.classList.toggle("dark", dark);
    syncBody();
    var button = document.getElementById("themeToggle");
    if (button) button.textContent = label();
    localStorage.setItem(KEY, dark ? "dark" : "light");
  }

  function build() {
    syncBody();
    if (document.getElementById("themeToggle")) return;

    var button = document.createElement("button");
    button.type = "button";
    button.id = "themeToggle";
    button.className = "theme-toggle-fixed";
    button.textContent = label();
    button.setAttribute("aria-label", "Switch between light and dark mode");

    button.addEventListener("click", function () {
      setTheme(!root.classList.contains("dark"));
    });

    document.body.appendChild(button);
  }

  /* Offline shell. Registered here so every page picks it up without its own
     snippet; silently skipped where service workers are unavailable or the
     page is not on https. */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
