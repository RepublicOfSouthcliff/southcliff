(function () {
  "use strict";

  var KEY = "southcliff-theme";
  var root = document.documentElement;

  if (localStorage.getItem(KEY) === "dark") {
    root.classList.add("dark");
  }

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
