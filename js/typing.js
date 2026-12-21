// Efek ketik pada baris profesi di bagian hero
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var el = document.getElementById("typed");
  var roles = ["Product Manager", "QA Lead", "Software Tester", "CS Student at UI"]; // ganti sesuai profesimu
  var r = 0, c = roles[0].length, del = true;

  function tick() {
    if (del) {
      c--; el.textContent = roles[r].slice(0, c);
      if (c === 0) { del = false; r = (r + 1) % roles.length; }
      setTimeout(tick, 60);
    } else {
      c++; el.textContent = roles[r].slice(0, c);
      if (c === roles[r].length) { del = true; setTimeout(tick, 1800); }
      else { setTimeout(tick, 90); }
    }
  }
  setTimeout(tick, 1800);
})();
