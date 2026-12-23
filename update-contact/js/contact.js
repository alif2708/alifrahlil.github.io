// Form kirim pesan (Web3Forms) dan buku tamu (Supabase, lewat REST)
(function () {
  var SB_URL = "https://cducnxpjllhktfbcyjve.supabase.co";
  var SB_KEY = "sb_publishable_2ZZq9OKtRBexcZ2am1U3cw_h5X3BdH4"; // kunci publik, aman ditaruh di halaman
  var W3F_KEY = "0125ac57-7607-4b60-81f3-8673161090fc";          // kunci publik Web3Forms

  function $(id) { return document.getElementById(id); }
  function say(el, msg, kind) { el.textContent = msg; el.className = "cstatus" + (kind ? " " + kind : ""); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- Form kirim pesan ---------- */
  var cf = $("contact-form");
  if (cf) cf.addEventListener("submit", function (e) {
    e.preventDefault();
    var st = $("cf-status"), btn = cf.querySelector("button[type=submit]");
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

  /* ---------- Buku tamu ---------- */
  var list = $("cm-list"), count = $("cm-count");
  if (!list) return;

  function initial(n) { return (n.trim().charAt(0) || "?").toUpperCase(); }
  function hue(n) { var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360; return h; }
  function fmt(d) { var x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }

  function item(c) {
    var li = document.createElement("li");
    var av = document.createElement("span"); av.className = "av"; av.style.setProperty("--h", hue(c.name));
    if (typeof c.avatar_url === "string" && c.avatar_url.indexOf("data:image/") === 0) {
      var im = document.createElement("img"); im.src = c.avatar_url; im.alt = ""; av.appendChild(im);
    } else { av.textContent = initial(c.name); }
    var body = document.createElement("div"); body.className = "cbody";
    var row = document.createElement("div"); row.className = "crow";
    var nm = document.createElement("strong"); nm.textContent = c.name;
    var tm = document.createElement("time"); tm.textContent = fmt(c.created_at); tm.setAttribute("datetime", c.created_at || "");
    row.appendChild(nm); row.appendChild(tm);
    var p = document.createElement("p"); p.textContent = c.message;
    body.appendChild(row); body.appendChild(p);
    li.appendChild(av); li.appendChild(body);
    return li;
  }

  function render(rows, total) {
    list.textContent = "";
    if (!rows.length) { var li = document.createElement("li"); li.className = "cempty"; li.textContent = "No comments yet. Be the first!"; list.appendChild(li); }
    rows.forEach(function (c) { list.appendChild(item(c)); });
    count.textContent = "(" + (total != null ? total : rows.length) + ")";
  }

  function load() {
    return fetch(SB_URL + "/rest/v1/comments?select=id,name,message,avatar_url,created_at&approved=eq.true&order=created_at.desc&limit=100",
      { headers: { apikey: SB_KEY, Prefer: "count=exact" } })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        var cr = r.headers.get("Content-Range"), total = cr && cr.indexOf("/") > -1 ? parseInt(cr.split("/")[1], 10) : null;
        return r.json().then(function (rows) { render(rows, isNaN(total) ? null : total); });
      })
      .catch(function () {
        list.textContent = ""; var li = document.createElement("li"); li.className = "cempty";
        li.textContent = "Comments are unavailable right now."; list.appendChild(li);
      });
  }
  load();

  var cm = $("comment-form"), photo = $("cm-photo"), pname = $("cm-photo-name"), pst = $("cm-status");
  var PHOTO_LABEL = "Choose Profile Photo";
  photo.addEventListener("change", function () {
    var f = photo.files[0];
    if (!f) { pname.textContent = PHOTO_LABEL; return; }
    if (!/^image\/(png|jpe?g|webp)$/.test(f.type)) { photo.value = ""; pname.textContent = PHOTO_LABEL; say(pst, "Please choose a PNG, JPG, or WebP image.", "err"); return; }
    if (f.size > 5 * 1024 * 1024) { photo.value = ""; pname.textContent = PHOTO_LABEL; say(pst, "That photo is larger than 5MB.", "err"); return; }
    say(pst, ""); pname.textContent = f.name;
  });

  // perkecil foto jadi 96x96 supaya ringan, lalu simpan sebagai data URL
  function shrink(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var s = Math.min(img.width, img.height), cv = document.createElement("canvas");
        cv.width = cv.height = 96;
        cv.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 96, 96);
        URL.revokeObjectURL(url); resolve(cv.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("img")); };
      img.src = url;
    });
  }

  cm.addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = cm.querySelector("button[type=submit]");
    var name = cm.cname.value.trim(), text = cm.ctext.value.trim();
    if (cm.botcheck.value) return;
    if (!name || !text) { say(pst, "Please enter your name and a comment.", "err"); return; }
    var last = parseInt(store("cm_last") || "0", 10);
    if (Date.now() - last < 20000) { say(pst, "Please wait a few seconds before sending another comment.", "err"); return; }
    btn.disabled = true; say(pst, "Sending…");
    var f = photo.files[0];
    (f ? shrink(f) : Promise.resolve(null)).then(function (avatar) {
      return fetch(SB_URL + "/rest/v1/comments", {
        method: "POST",
        headers: { apikey: SB_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ name: name, message: text, avatar_url: avatar })
      });
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      store("cm_last", String(Date.now()));
      cm.reset(); pname.textContent = PHOTO_LABEL;
      say(pst, "Thanks! Your comment is live.", "ok");
      return load();
    }).catch(function () { say(pst, "Could not send the comment. Please try again.", "err"); })
      .then(function () { btn.disabled = false; });
  });
})();
