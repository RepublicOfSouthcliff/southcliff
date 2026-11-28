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

  function build() {
    if (document.getElementById("themeToggle")) return;

    var button = document.createElement("button");
    button.type = "button";
    button.id = "themeToggle";
    button.className = "theme-toggle-fixed";
    button.textContent = label();
    button.setAttribute("aria-label", "Switch between light and dark mode");

    button.addEventListener("click", function () {
      var dark = !root.classList.contains("dark");
      if (dark) root.classList.add("dark");
      else root.classList.remove("dark");
      button.textContent = label();
      localStorage.setItem(KEY, dark ? "dark" : "light");
    });

    document.body.appendChild(button);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
