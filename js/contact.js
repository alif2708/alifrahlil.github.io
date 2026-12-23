// Form kirim pesan lewat Web3Forms (pesan masuk ke email)
(function () {
  var W3F_KEY = "0125ac57-7607-4b60-81f3-8673161090fc"; // kunci publik Web3Forms, aman ditaruh di halaman

  function say(el, msg, kind) { el.textContent = msg; el.className = "cstatus" + (kind ? " " + kind : ""); }

  var cf = document.getElementById("contact-form");
  if (!cf) return;
  cf.addEventListener("submit", function (e) {
    e.preventDefault();
    var st = document.getElementById("cf-status"), btn = cf.querySelector("button[type=submit]");
    var name = cf.name.value.trim(), email = cf.email.value.trim(), msg = cf.message.value.trim();
    if (cf.botcheck.value) return;
    if (!name || !email || !msg) { say(st, "Please fill in your name, email, and message.", "err"); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { say(st, "Please enter a valid email address.", "err"); return; }
    btn.disabled = true; say(st, "Sending…");
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ access_key: W3F_KEY, subject: "New message from your portfolio", from_name: name, name: name, email: email, message: msg })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.success) { cf.reset(); say(st, "Message sent. Thank you, I’ll reply soon!", "ok"); }
      else { say(st, "Could not send the message. Please try again.", "err"); }
    }).catch(function () { say(st, "Network error. Please try again.", "err"); })
      .then(function () { btn.disabled = false; });
  });
})();
