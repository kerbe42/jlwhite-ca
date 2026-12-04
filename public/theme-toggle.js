// Light/dark theme toggle. Kept as a static file (served from 'self') rather than
// an Astro-processed inline <script>, so the CSP needs no per-build script hash:
// the hash of the inlined+minified version drifts between build toolchains and
// silently breaks under script-src. The pre-paint theme bootstrap stays inline
// (is:inline) in BaseHead.astro and is hashed there.
(function () {
  var btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var cur = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch (e) {}
  });
})();
