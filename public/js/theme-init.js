(function () {
  var metaScheme = document.querySelector('meta[name="color-scheme"]');
  var metaTheme = document.getElementById("meta-theme-color");
  var scheme = "light dark";
  try {
    var saved = localStorage.getItem("color-scheme");
    if (saved === "dark" || saved === "light") scheme = saved;
  } catch (e) {}
  if (metaScheme) metaScheme.content = scheme;
  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  var isDark = scheme === "dark" || (scheme === "light dark" && prefersDark);
  if (metaTheme) metaTheme.setAttribute("content", isDark ? "#0b111b" : "#ebf5ff");
})();
