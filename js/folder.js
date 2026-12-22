// Buka dan tutup jendela isi folder, dan tombol panah untuk menggeser kartu
(function () {
  document.querySelectorAll("[data-open]").forEach(function (btn) {
    var dlg = document.getElementById(btn.getAttribute("data-open"));
    if (!dlg || typeof dlg.showModal !== "function") return;
    btn.addEventListener("click", function () { dlg.showModal(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    var x = dlg.querySelector(".vault-close");
    if (x) x.addEventListener("click", function () { dlg.close(); });
    var track = dlg.querySelector(".vault-track");
    dlg.querySelectorAll(".vault-nav").forEach(function (b) {
      b.addEventListener("click", function () {
        var card = track.querySelector(".pcard");
        var gap = parseFloat(getComputedStyle(track).columnGap) || 20;
        var step = (card ? card.getBoundingClientRect().width : 300) + gap;
        track.scrollBy({ left: step * Number(b.getAttribute("data-dir")), behavior: "smooth" });
      });
    });
  });
})();
