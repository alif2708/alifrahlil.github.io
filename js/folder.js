// Buka dan tutup jendela isi folder
(function () {
  document.querySelectorAll("[data-open]").forEach(function (btn) {
    var dlg = document.getElementById(btn.getAttribute("data-open"));
    if (!dlg || typeof dlg.showModal !== "function") return;
    btn.addEventListener("click", function () { dlg.showModal(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    var x = dlg.querySelector(".vault-close");
    if (x) x.addEventListener("click", function () { dlg.close(); });
  });
})();
