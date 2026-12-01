/* ZNC Solutions site script: catalog, search, quote list, quote form, hero rotation. */
(function () {
  "use strict";
  var CAT = window.__ZNC || {};
  var CATS = window.__ZNC_CATS || [];
  var LABELS = {}, CSLUG = {}, ORDER = [];
  CATS.forEach(function (c) { LABELS[c.key] = c.label; CSLUG[c.key] = c.slug; ORDER.push(c.key); });
  Object.keys(CAT).forEach(function (k) { if (ORDER.indexOf(k) < 0) { ORDER.push(k); LABELS[k] = LABELS[k] || k; } });
  var SPEC_KEYS = [["dimensions", ""], ["seats", ""], ["colors", "Colors: "], ["material", ""], ["stackable", ""], ["minOrder", "Min. order: "], ["notes", ""]];
  function $(id) { return document.getElementById(id); }
  /* Prefer locally compressed WebP (assets/img/opt); otherwise Wix resize/WebP. */
  var OPT = {
    "0106c021e2c14f15b461266350e248d0":[200,400,800,1080],
    "02f59d73fbf9457dba055a8068c3f364":[200,400,800,1080],
    "032199a8ab624bc0a09498ea02a51f30":[200,400,800,1080],
    "0c692e3bbfce4d26998b0e5d0e218bc6":[200,400,800,1080],
    "137e8ec1160445ebb52143fe0283b110":[200,400,800,1080],
    "13ed649552224522b478579085823879":[200,400,800,1080],
    "1542d6f40c9c400796826f03aed6bde0":[200,400,800,1080],
    "1a2399030cca488d97ac4915501c23fa":[200,400,800,1080],
    "258faaeeec0149f88be6afd5eed743bb":[200,400,800,1080],
    "27f272bf89b8467687ac8431e2edbe90":[200,400,800,1080],
    "2a97ffe9fc3440dea236fce849584509":[200,400,800,1080],
    "2ca17ed1597e4f738015cab1f334d81d":[200,400,800,1080],
    "2f4eaacdbf534c63872c1907c55e1ef4":[200,400,800,1080],
    "3061850a6e0246fbb8a4dcbb0b65d986":[200,400,800,1080],
    "370db1b55e7741fc959fc269b84b2ab9":[200,400,800,1080],
    "376e1eecd33f44c1852e29a1b64a3611":[200,400,800,1080],
    "3f5616c5118549de9ad9d51c6adec989":[200,400,800,1080],
    "41d34d6ffea94df09db5d3c72218cd87":[200,400,800,1080],
    "43074cfa6677487b8115be11d9908bfa":[200,400,800,1080,1400],
    "45f0d01e3f454df3a3a419bd8b550f92":[200,400,800,1080],
    "49ef4321f732495d85b2cb42bf3f835e":[200,400,800,1080],
    "5224e107a28b45219c183f5fe198a248":[200,400,800,1080],
    "52424a7e1d974db59db3b3800f44a473":[200,400,800,1080],
    "52b68a2c54a74e50b46cb94f39c13390":[200,400,800,1080],
    "54d32ea103f44579a30c6b393ed08260":[200,400,800,1080],
    "5bee45dc74884ea980826f93ec4097cb":[200,400,800,1080],
    "631e74836ece4602babc9c67005eac31":[200,400,800,1080],
    "6413a13b8d3d455b83c63008900a033f":[200,400,800,1080],
    "664511a6d58f4aa08fe35dd8f9d11071":[200,400,800,1080],
    "679b181572d64393890a2f129534d6e8":[200,400,800,1080],
    "73422eca6d434dd695fe516b9c77b75a":[200,400,800,1080],
    "78b15118162647d2b5edddcfc2fe08ab":[200,400,800,1080],
    "78dfad9aca3a416ab48b921e8814d1a5":[200,400,800,1080],
    "7da7bb254ff049d2bbc7542a88c34694":[200,400,800,1080],
    "7ef1745210d94eceb9da900a3315935b":[200,400,800,1080],
    "81f97538377744ffaa976da8000f7522":[200,400,800,1080],
    "82748e6267fa4a60a578a693c7e6b79f":[200,400,800,1080],
    "83772d7ea87a4612ba086592849ac1df":[200,400,800,1080],
    "85abbcf879d94bdc88eb028fc4c7044e":[200,400,800,1080],
    "8a04fcfbb7564747aca7d1344524e226":[200,400,800,1080],
    "8a162b9f4a2e49708cf391b7e241e84c":[200,400,800,1080],
    "8a2059f55dec4eea82cc6e43ab48fc60":[200,400,800,1080,1400],
    "8e6c6505e6d54fa08a6697212aed50fd":[200,400,800,1080],
    "913ff447d01a44fdb471b1571cf850d0":[200,400,800,1080],
    "922b62bdb9d94bb881e46c3e36e42b4e":[200,400,800,1080],
    "9416a14f499047428d04a8b3d1182d5f":[200,400,800,1080],
    "95d61b95afeb4a6d95d1a18fb86e7a3a":[200,400,800,1080],
    "9621c251ced2432189b666cfb511bc7b":[200,400,800,1080],
    "9947b859c9564aa1b937649c0263f012":[200,400,800,1080],
    "9b7dfea7c85c415588ff98de21560623":[200,400,800,1080],
    "a29f9f36fe5c4e45b1d4969c3a2ab235":[200,400,800,1080],
    "a44e8eadc90d4e2f9b8e31731c37178d":[200,400,800,1080],
    "a549faadcc4642b4b22db1636e053c9a":[200,400,800,1080],
    "a5a6c3998ba443b1a0114f0e74f4ba17":[200,400,800,1080],
    "aa7f5d42a1a244e4bb26c9fd4c3b1d7e":[200,400,800,1080],
    "ad4541447a11481c87086ed68c0aa382":[200,400,800,1080],
    "ae619608cbf44670830fcf2fb1887ee5":[200,400,800,1080],
    "ae7e504f84ec4d7b8ab7d4dc83099daa":[200,400,800,1080],
    "b2a934e5cb134d0abdf303d1b0ec9a58":[200,400,800,1080],
    "b44e7e87c9474d3f8c59ec76a86eee78":[200,400,800,1080],
    "b4b4d945cc43487fa62720df49c3ff6e":[200,400,800,1080],
    "b4f591d670464642a2799965675b7591":[200,400,800,1080],
    "bac685a940624f0bb83461479387399d":[200,400,800,1080],
    "bbba71eec96f4bec842418a79189b67e":[640,800,1080],
    "bf8c27bfa99a433e8ec7f6623e09cb36":[200,400,800,1080],
    "c1a2e81cf48f4c3c80133c429018c599":[200,400,800,1080],
    "c1d71f2c0c2946c99f3ffe8889aaa359":[200,400,800,1080],
    "c230813222bd4c88b0f5f856ae12890f":[200,400,800,1080],
    "c53800f70bf74ef6b8c49cc0651039dd":[200,400,800,1080],
    "c5bb34a6d9fc4bcd93ff1cbd39285a56":[200,400,800,1080],
    "c98e401f0bd64773b32d91d3b7c19add":[200,400,800,1080],
    "c9ebeafdee9a44ba83a9af097f523699":[200,400,800,1080],
    "cca2c51e3ce5404ebfa6a7421747221a":[200,400,800,1080],
    "cd370ee359e1439292809de8263e44bb":[200,400,800,1080],
    "cee67b65a06d4943b5a35a005b91c03a":[200,400,800,1080],
    "d2bb76065b2241e6b32cb365107f0a0f":[200,400,800,1080],
    "d30f99eca83046338173b488c8a14fe1":[200,400,800,1080],
    "d6749b4108704a2995da600ac34cd104":[200,400,800,1080],
    "d938b5d4c322461897eeacff0dc697b5":[200,400,800,1080],
    "e05ec4ea36464f4ca1d2f0cc5a490893":[200,400,800,1080],
    "f14e16cca6244128a77735d5942920df":[200,400,800,1080],
    "f4497bf0db244a1eafa9b4e5112e1fd2":[200,400,800,1080],
    "f505d3161b0d4d96970592a60322398c":[200,400,800,1080],
    "f66dffcbce504871a6b7c8a3a42b19cc":[200,400,800,1080],
    "f8d4604a48a643b388e7a27c42253e73":[200,400,800,1080],
    "faa82c490cd14a93822aafa83bf09dd0":[200,400,800,1080],
    "fe2f6271d2474dd88315d9e3ce490e91":[200,400,800,1080,1400],
    "fe3a504cd4644d88b0ecd0c3ee54a27b":[200,400,800,1080,1400]
  };
  function optUrl(id, w) {
    var m = String(id || "").match(/([a-f0-9]{32})/i);
    if (!m) return null;
    var sizes = OPT[m[1].toLowerCase()];
    if (!sizes) return null;
    var pick = sizes[0], i;
    for (i = 0; i < sizes.length; i++) if (sizes[i] >= w) { pick = sizes[i]; break; }
    if (w > sizes[sizes.length - 1]) pick = sizes[sizes.length - 1];
    return "/assets/img/opt/" + m[1].toLowerCase() + "/" + pick + ".webp";
  }
  function img(id, w) { if (id.charAt(0) === "/") return id.replace(/\.webp$/, "-800.webp"); w = w || 600; var local = optUrl(id, w); if (local) return local; return "https://static.wixstatic.com/media/e06c28_" + id + "/v1/fit/w_" + w + ",h_" + w + ",q_80/rental.webp"; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function fullName(it) { return it.name + (it.variant ? " (" + it.variant + ")" : ""); }
  function specLines(it) {
    var s = it.specs || {}, out = [];
    SPEC_KEYS.forEach(function (p) { var v = s[p[0]]; if (v === undefined || v === null || v === "") return; if (p[0] === "stackable") v = v === true ? "Stackable" : v === false ? "Not stackable" : v; out.push(p[1] + v); });
    return out;
  }

  /* Item index from catalog.js (each item has an explicit, unique slug). */
  var ITEMS = [], BY_SLUG = {};
  Object.keys(CAT).forEach(function (k) {
    (CAT[k] || []).forEach(function (row) {
      var it = Array.isArray(row) ? { name: row[0], img: row[1] } : Object.assign({}, row);
      it.cat = k; it.slug = it.slug || it.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      it.url = CSLUG[k] ? "/rentals/" + CSLUG[k] + "/" + it.slug + ".html" : "";
      BY_SLUG[it.slug] = it; if (!it.hidden) ITEMS.push(it);
    });
  });
  function itemsIn(k) { return ITEMS.filter(function (it) { return it.cat === k; }); }

  /* ---------- Quote cart (localStorage) ---------- */
  var QKEY = "znc_quote_list_v1";
  var pill, qpanel, qbody, quoteStep = 1, formLocked = false, quoteCatalogCache = null;
  var POLICY = [
    "$200 merchandise minimum, plus delivery",
    "NYC sales tax 8.875% when applicable",
    "4% card processing fee",
    "Additional fee for stairs, quoted per job",
    "Delivery and pickup windows (8 AM–2 PM or 12 PM–6 PM); a specific time costs extra",
    "Tax-exempt forms are reviewed before tax is removed"
  ];

  function qLoad() { try { var v = JSON.parse(localStorage.getItem(QKEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function qSave(list) { try { localStorage.setItem(QKEY, JSON.stringify(list)); } catch (e) {} qRender(); }
  function qLineCount(list) { return (list || qLoad()).length; }
  function qLineId(item) {
    var id = item.id || "";
    if (item.linenShape || item.linenSize) id += "::" + (item.linenShape || "") + "::" + (item.linenSize || "");
    if (item.custom && item.name) id = item.id || ("custom:" + String(item.name).toLowerCase());
    return id;
  }
  function qAdd(item, qty, opts) {
    opts = opts || {};
    var list = qLoad(), q = Math.max(1, Math.min(9999, parseInt(qty, 10) || 1));
    var line = {
      id: qLineId(item),
      name: item.name,
      cat: item.cat || "",
      url: item.url || "",
      img: item.img || "",
      qty: q,
      custom: !!item.custom,
      pack: item.pack || "",
      note: item.note || "",
      linenShape: item.linenShape || "",
      linenSize: item.linenSize || "",
      linenColor: item.linenColor || ""
    };
    var hit = list.filter(function (it) { return it.id === line.id; })[0];
    if (hit) {
      hit.qty = Math.min(9999, (parseInt(hit.qty, 10) || 0) + q);
      if (line.img && !hit.img) hit.img = line.img;
    } else list.push(line);
    qSave(list);
    if (!opts.silent) qToast("Added to quote cart");
  }
  function qAddCustom(name, qty) {
    var n = String(name || "").replace(/\s+/g, " ").trim();
    if (!n) return false;
    qAdd({ id: "custom:" + n.toLowerCase(), name: n, custom: true }, qty, { silent: true });
    return true;
  }
  function qSetQty(id, qty) {
    var list = qLoad(), q = Math.max(1, Math.min(9999, parseInt(qty, 10) || 1));
    list.forEach(function (it) { if (it.id === id) it.qty = q; });
    qSave(list);
  }
  function qSetNote(id, note) {
    var list = qLoad();
    list.forEach(function (it) { if (it.id === id) it.note = String(note || "").replace(/\s+/g, " ").trim(); });
    qSave(list);
  }
  function qRemove(id) { qSave(qLoad().filter(function (it) { return it.id !== id; })); }
  function qDisplayName(it) {
    var n = it.name || "";
    var extra = [];
    if (it.linenShape) extra.push(it.linenShape);
    if (it.linenSize) extra.push(it.linenSize);
    if (it.linenColor) extra.push(it.linenColor);
    if (extra.length) n += " — " + extra.join(", ");
    return n;
  }
  function qText(list) {
    return (list || qLoad()).map(function (it) {
      var line = it.qty + " × " + qDisplayName(it);
      if (it.custom) line += " (not in catalog)";
      if (it.note) line += " — note: " + it.note;
      return line;
    }).join("\n");
  }

  function qtyStepper(val, onChange, ariaName) {
    var wrap = el("div", "qp-step");
    var minus = el("button", "qp-step-btn", "−"); minus.type = "button";
    minus.setAttribute("aria-label", "Decrease quantity" + (ariaName ? " for " + ariaName : ""));
    var input = el("input"); input.type = "number"; input.min = "1"; input.max = "9999"; input.value = String(val || 1);
    input.setAttribute("aria-label", "Quantity" + (ariaName ? " for " + ariaName : ""));
    input.inputMode = "numeric";
    var plus = el("button", "qp-step-btn", "+"); plus.type = "button";
    plus.setAttribute("aria-label", "Increase quantity" + (ariaName ? " for " + ariaName : ""));
    function setv(v, notify) {
      v = Math.max(1, Math.min(9999, parseInt(v, 10) || 1));
      input.value = String(v);
      if (notify && onChange) onChange(v);
    }
    minus.onclick = function () { setv((parseInt(input.value, 10) || 1) - 1, true); };
    plus.onclick = function () { setv((parseInt(input.value, 10) || 1) + 1, true); };
    input.addEventListener("change", function () { setv(input.value, true); });
    wrap.append(minus, input, plus);
    wrap.input = input;
    return wrap;
  }

  function qToast(msg) {
    var t = $("qToast");
    if (!t) {
      t = el("div", "q-toast"); t.id = "qToast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(qToast._t);
    qToast._t = setTimeout(function () { t.classList.remove("on"); }, 2200);
  }

  function qEnsureNav() {
    var nav = document.querySelector("header .nav");
    if (!nav) return;
    var a = $("navQuoteCart");
    if (a) return a;
    a = document.createElement("a");
    a.id = "navQuoteCart";
    a.className = "nav-cart";
    a.href = "/contact.html#quoteCart";
    a.setAttribute("data-track", "quote_click");
    a.innerHTML = 'Quote cart <span class="nav-cart-count" id="navCartCount">0</span>';
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if ($("quoteStep1")) {
        showStep(qLineCount() ? 2 : 1, true);
        return;
      }
      if (qLineCount()) qOpen();
      else location.href = "/contact.html#quoteCart";
    });
    var quoteBtn = nav.querySelector("a.btn");
    if (quoteBtn) nav.insertBefore(a, quoteBtn);
    else nav.appendChild(a);
    return a;
  }

  function qBumpBadges() {
    var list = qLoad(), n = qLineCount(list);
    var label = "Quote cart (" + n + ")";
    if (pill) {
      pill.textContent = label;
      pill.setAttribute("aria-label", label);
      if (n && !$("quoteStep1")) pill.classList.add("on");
      else pill.classList.remove("on");
    }
    var nc = $("navCartCount");
    if (nc) nc.textContent = String(n);
    var nav = $("navQuoteCart");
    if (nav) nav.setAttribute("aria-label", label);
    document.querySelectorAll("[data-qcart-count]").forEach(function (node) { node.textContent = String(n); });
    var bar = $("qcartBarBtn");
    if (bar) bar.disabled = !n;
    var cont = $("qContinue");
    if (cont) cont.disabled = !n;
    var pcont = $("qlPanelContinue");
    if (pcont) pcont.disabled = !n;
  }

  function qClose() { if (qpanel) { qpanel.classList.remove("on"); qpanel.setAttribute("aria-hidden", "true"); } document.removeEventListener("keydown", qEsc); }
  function qEsc(e) { if (e.key === "Escape") qClose(); }
  function qOpen() {
    if (!qpanel) return;
    qpanel.classList.add("on");
    qpanel.setAttribute("aria-hidden", "false");
    document.addEventListener("keydown", qEsc);
    var x = qpanel.querySelector(".ql-close"); if (x) x.focus();
  }
  function qGoToCartReview() {
    qClose();
    if ($("quoteStep2")) {
      showStep(2, true);
    } else {
      location.href = "/contact.html#cartReview";
    }
  }
  function qGoToDetails() {
    if (!qLineCount()) return;
    qClose();
    if ($("quoteStep3")) {
      showStep(3, true);
    } else {
      location.href = "/contact.html#eventDetails";
    }
  }
  function stepFromHash() {
    var h = (location.hash || "").replace(/^#/, "");
    if (h === "cartReview" || h === "cart") return 2;
    if (h === "eventDetails" || h === "event") return 3;
    if (h === "review") return 4;
    return 1;
  }
  function showStep(n, push) {
    if (formLocked) return;
    n = n === 4 ? 4 : n === 3 ? 3 : n === 2 ? 2 : 1;
    if (n > 2 && !qLineCount()) n = 2;
    quoteStep = n;
    var s1 = $("quoteStep1"), s2 = $("quoteStep2"), s3 = $("quoteStep3"), s4 = $("quoteStep4");
    if (!s1) return;
    if (s1) s1.hidden = n !== 1;
    if (s2) s2.hidden = n !== 2;
    if (s3) s3.hidden = n !== 3;
    if (s4) s4.hidden = n !== 4;
    var hashes = { 1: "quoteCart", 2: "cartReview", 3: "eventDetails", 4: "review" };
    var hash = hashes[n];
    if (push && location.hash.replace(/^#/, "") !== hash) {
      try { history.pushState({ qstep: n }, "", "#" + hash); } catch (e) { location.hash = hash; }
    }
    if (n === 2) qRender();
    if (n === 4) renderReview();
    var bar = $("qcartBar");
    if (bar) bar.hidden = n !== 1;
    var sec = $("contact") || s1;
    if (push && sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function qBuildUI() {
    qEnsureNav();
    if ($("qlPill") || $("qlPanel")) return;
    pill = el("button", "ql-pill"); pill.type = "button"; pill.id = "qlPill";
    pill.setAttribute("aria-haspopup", "dialog"); pill.setAttribute("aria-controls", "qlPanel");
    pill.onclick = function () { if (qpanel && qpanel.classList.contains("on")) qClose(); else qOpen(); };
    qpanel = el("div", "ql-panel"); qpanel.id = "qlPanel"; qpanel.setAttribute("role", "dialog");
    qpanel.setAttribute("aria-label", "Quote cart"); qpanel.setAttribute("aria-hidden", "true");
    var head = el("div", "ql-head"); head.appendChild(el("strong", null, "Quote cart"));
    var close = el("button", "ql-close", "Close"); close.type = "button"; close.onclick = qClose; head.appendChild(close);
    qbody = el("div", "ql-body");
    var foot = el("div", "ql-foot");
    var send = el("button", "btn ql-send", "Review quote cart"); send.type = "button"; send.id = "qlPanelContinue";
    send.onclick = function () { if ($("quoteStep2")) showStep(2, true); else qGoToCartReview(); };
    var clear = el("button", "ql-clear", "Clear cart"); clear.type = "button";
    clear.onclick = function () { if (qLineCount() && confirm("Clear all items from your quote cart?")) qSave([]); };
    foot.append(send, clear);
    qpanel.append(head, qbody, foot);
    document.body.append(pill, qpanel);
  }

  function qThumb(src, name) {
    var ph = el("div", "ql-ph");
    if (!src) return ph;
    var im = document.createElement("img");
    im.alt = name || "";
    im.loading = "lazy";
    im.decoding = "async";
    im.width = 72; im.height = 72;
    im.src = img(src, 200);
    ph.appendChild(im);
    return ph;
  }

  function qLineRow(it, opts) {
    opts = opts || {};
    var row = el("div", "ql-row" + (opts.review ? " ql-row-review" : ""));
    row.appendChild(qThumb(it.img, qDisplayName(it)));
    var meta = el("div", "ql-meta");
    meta.appendChild(el("div", "ql-name", qDisplayName(it)));
    if (it.custom) meta.appendChild(el("span", "ql-tag", "Not in catalog"));
    if (it.pack) meta.appendChild(el("div", "qp-pack", it.pack));
    if (opts.notes) {
      var note = el("input"); note.type = "text"; note.className = "ql-line-note";
      note.placeholder = "Note for this item (optional)";
      note.value = it.note || "";
      note.maxLength = 200;
      note.setAttribute("aria-label", "Note for " + qDisplayName(it));
      note.addEventListener("change", function () { qSetNote(it.id, note.value); });
      meta.appendChild(note);
    }
    var step = qtyStepper(it.qty, function (v) { qSetQty(it.id, v); }, qDisplayName(it));
    var rm = el("button", "ql-rm", "Remove"); rm.type = "button"; rm.onclick = function () { qRemove(it.id); };
    row.append(meta, step, rm);
    return row;
  }

  function qRender() {
    var list = qLoad(), n = qLineCount(list);
    qBumpBadges();
    if (qbody) {
      qbody.innerHTML = "";
      if (!n) qbody.appendChild(el("p", "empty", "Your quote cart is empty. Browse the catalog and add items."));
      else list.forEach(function (it) { qbody.appendChild(qLineRow(it, { notes: false })); });
    }
    var fl = $("qlFormList");
    if (fl) {
      fl.innerHTML = "";
      if (!n) fl.appendChild(el("p", "empty", "Your quote cart is empty. Add items from the catalog, then review them here."));
      else list.forEach(function (it) { fl.appendChild(qLineRow(it, { review: true, notes: true })); });
    }
  }

  /* "Add to quote cart" control, used by catalog cards and static item pages. */
  function addControl(item) {
    var box = el("div", "ql-add");
    var step = qtyStepper(1, null, item.name);
    step.input.setAttribute("data-ql-qty", "");
    var b = el("button", "ql-btn", "Add to quote cart"); b.type = "button";
    b.setAttribute("data-ql-add", ""); b.dataset.qlId = item.id; b.dataset.qlName = item.name; b.dataset.qlCat = item.cat || ""; if (item.url) b.dataset.qlUrl = item.url;
    if (item.pack) b.dataset.qlPack = item.pack;
    if (item.img) b.dataset.qlImg = item.img;
    if (item.unavailable) {
      b.disabled = true; b.textContent = "Currently unavailable";
      box.classList.add("ql-unavail");
    }
    box.append(step, b); return box;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-ql-add]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.disabled) return;
    var box = b.closest(".ql-add"), qi = box && box.querySelector("[data-ql-qty]");
    var card = box && box.closest(".p, article, .item, .qp-tile");
    var imgEl = card && card.querySelector("img");
    qAdd({
      id: b.dataset.qlId,
      name: b.dataset.qlName,
      cat: b.dataset.qlCat,
      url: b.dataset.qlUrl,
      pack: b.dataset.qlPack || "",
      img: b.dataset.qlImg || (imgEl && (imgEl.getAttribute("data-img") || imgEl.getAttribute("data-src") || "")) || ""
    }, qi ? qi.value : 1);
    var t = b.textContent; b.textContent = "Added ✓"; b.disabled = true;
    setTimeout(function () { b.textContent = t; b.disabled = false; }, 1400);
    if (pill) { pill.classList.remove("bump"); void pill.offsetWidth; pill.classList.add("bump"); }
  }, true);

  window.ZNCQuote = {
    load: qLoad,
    add: qAdd,
    addCustom: qAddCustom,
    text: function () { return qText(qLoad()); },
    clear: function () { qSave([]); },
    open: qOpen,
    count: function () { return qLineCount(); }
  };

  /* ---------- Catalog photo grid (quote cart step 1) ---------- */
  function qpThumb(src, name, eager) {
    var ph = el("div", "qp-ph");
    if (!src) return ph;
    var im = document.createElement("img");
    im.alt = name || "";
    im.loading = eager ? "eager" : "lazy";
    im.decoding = "async";
    im.width = 400; im.height = 400;
    im.src = img(src, 400);
    ph.appendChild(im);
    return ph;
  }
  function fillSelect(sel, opts, placeholder) {
    sel.innerHTML = "";
    var z = document.createElement("option"); z.value = ""; z.textContent = placeholder; sel.appendChild(z);
    (opts || []).forEach(function (o) {
      var op = document.createElement("option");
      op.value = typeof o === "string" ? o : o.id;
      op.textContent = typeof o === "string" ? o : o.label;
      sel.appendChild(op);
    });
  }
  function qpTile(it, eager) {
    var tile = el("div", "qp-tile" + (it.unavailable ? " qp-unavail" : ""));
    tile.setAttribute("data-qp-name", ((it.name || "") + " " + (it.cat || "")).toLowerCase());
    tile.appendChild(qpThumb(it.img, it.name, eager));
    tile.appendChild(el("div", "qp-name", it.name));
    if (it.pack) tile.appendChild(el("div", "qp-pack", it.pack));
    if (it.unavailable) {
      tile.appendChild(el("p", "qp-unavail-msg", "Currently unavailable"));
      var dead = el("button", "qp-add", "Currently unavailable"); dead.type = "button"; dead.disabled = true;
      tile.appendChild(dead);
      return tile;
    }
    var shapeSel, sizeSel, colorInp;
    if (it.linen && it.shapes && it.shapes.length) {
      var linen = el("div", "qp-linen");
      shapeSel = document.createElement("select");
      shapeSel.setAttribute("aria-label", "Shape for " + it.name);
      fillSelect(shapeSel, it.shapes, "Shape");
      sizeSel = document.createElement("select");
      sizeSel.setAttribute("aria-label", "Size for " + it.name);
      fillSelect(sizeSel, [], "Size");
      sizeSel.disabled = true;
      shapeSel.addEventListener("change", function () {
        var sh = it.shapes.filter(function (s) { return s.id === shapeSel.value || s.label === shapeSel.value; })[0];
        fillSelect(sizeSel, sh ? sh.sizes : [], "Size");
        sizeSel.disabled = !sh;
      });
      if (it.shapes.length === 1) {
        shapeSel.value = it.shapes[0].id;
        fillSelect(sizeSel, it.shapes[0].sizes, "Size");
        sizeSel.disabled = false;
      }
      colorInp = document.createElement("input");
      colorInp.type = "text";
      colorInp.placeholder = "Color (optional)";
      colorInp.maxLength = 80;
      colorInp.setAttribute("aria-label", "Color for " + it.name);
      linen.append(shapeSel, sizeSel, colorInp);
      tile.appendChild(linen);
    }
    var addrow = el("div", "qp-addrow");
    var step = qtyStepper(1, null, it.name);
    var add = el("button", "qp-add", "Add to quote cart"); add.type = "button";
    add.onclick = function () {
      var payload = { id: it.id, name: it.name, cat: it.cat || "", url: it.url || "", pack: it.pack || "", img: it.img || "" };
      if (it.linen) {
        var shape = shapeSel && shapeSel.value;
        var size = sizeSel && sizeSel.value;
        if (!shape || !size) {
          qToast("Choose a size and shape first");
          if (shapeSel && !shape) shapeSel.focus();
          else if (sizeSel) sizeSel.focus();
          return;
        }
        var shObj = it.shapes.filter(function (s) { return s.id === shape || s.label === shape; })[0];
        payload.linenShape = shObj ? shObj.label : shape;
        payload.linenSize = size;
        payload.linenColor = colorInp && colorInp.value ? colorInp.value.replace(/\s+/g, " ").trim() : "";
        payload.img = (shObj && /round/i.test(shObj.id) && it.id === "cotton-tablecloth") ? "/assets/img/linens/round.svg"
          : (shObj && /square/i.test(shObj.id) && it.id === "cotton-tablecloth") ? "/assets/img/linens/square.svg"
          : (shObj && /rect/i.test(shObj.id)) ? "/assets/img/linens/rectangle.svg"
          : it.img;
      }
      qpAddStay(payload, step.input.value, add);
    };
    addrow.append(step, add);
    tile.appendChild(addrow);
    return tile;
  }
  function qpAddStay(payload, qty, btn) {
    qAdd(payload, qty);
    if (btn) {
      btn.textContent = "Added ✓";
      setTimeout(function () { btn.textContent = "Add to quote cart"; }, 1200);
    }
  }
  function qpBuild() {
    var root = $("quotePicker"), cats = $("qpCats"), grid = $("qpGrid");
    if (!root || !cats || cats.getAttribute("data-built")) return;
    fetch("/quote-catalog.json").then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (data) {
      quoteCatalogCache = data;
      var groups = (data && data.groups) || [];
      cats.innerHTML = "";
      if (grid) grid.innerHTML = "";
      var active = 0;
      function showGroup(i) {
        active = i;
        cats.querySelectorAll(".qp-cat-btn").forEach(function (b, j) {
          b.classList.toggle("on", j === i);
          b.setAttribute("aria-selected", j === i ? "true" : "false");
        });
        if (!grid) return;
        grid.innerHTML = "";
        var g = groups[i];
        if (!g) return;
        if (g.note) grid.appendChild(el("p", "qp-note", g.note));
        var wrap = el("div", "qp-grid");
        (g.items || []).forEach(function (it, k) { wrap.appendChild(qpTile(it, k < 2)); });
        grid.appendChild(wrap);
        if (!(g.items || []).length) grid.appendChild(el("p", "qp-empty", "No items in this group."));
      }
      groups.forEach(function (g, i) {
        var btn = el("button", "qp-cat-btn" + (i === 0 ? " on" : ""), g.label);
        btn.type = "button";
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", i === 0 ? "true" : "false");
        btn.onclick = function () { showGroup(i); };
        cats.appendChild(btn);
      });
      cats.setAttribute("role", "tablist");
      cats.setAttribute("data-built", "1");
      showGroup(0);
      var search = $("qpSearch");
      if (search) {
        search.addEventListener("input", function () {
          var q = search.value.toLowerCase().replace(/\s+/g, " ").trim();
          if (!q) { showGroup(active); var empty = $("qpEmpty"); if (empty) empty.hidden = true; return; }
          if (grid) {
            grid.innerHTML = "";
            var wrap = el("div", "qp-grid");
            var hits = 0;
            groups.forEach(function (g) {
              (g.items || []).forEach(function (it) {
                var hay = ((it.name || "") + " " + (g.label || "") + " " + (it.cat || "")).toLowerCase();
                if (hay.indexOf(q) !== -1) { wrap.appendChild(qpTile(it, false)); hits++; }
              });
            });
            grid.appendChild(wrap);
            var empty = $("qpEmpty");
            if (empty) { empty.hidden = !!hits; }
            else if (!hits) grid.appendChild(el("p", "qp-empty", "No items match that search."));
          }
          cats.querySelectorAll(".qp-cat-btn").forEach(function (b) { b.classList.remove("on"); b.setAttribute("aria-selected", "false"); });
        });
      }
    }).catch(function () {
      cats.innerHTML = "<p class='qp-empty'>The catalog could not load. You can still add an item that is not listed in the quote cart, or call 917-536-1245.</p>";
    });
  }

  /* ---------- Quote form (catalog → cart review → event details → recap) ---------- */
  function fmtDate(ymd) {
    if (!ymd) return "";
    var p = ymd.split("-");
    if (p.length !== 3) return ymd;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    if (isNaN(d.getTime())) return ymd;
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  }
  function fmtTime(t) {
    var p = String(t || "").split(":");
    if (p.length < 2) return t || "";
    var h = parseInt(p[0], 10), m = p[1];
    if (isNaN(h)) return t;
    var ap = h >= 12 ? "PM" : "AM";
    h = h % 12; if (!h) h = 12;
    return h + ":" + m + " " + ap;
  }
  function isSpecific(w) { return w === "specific" || /specific time|extra cost/i.test(w || ""); }
  function windowLine(sel, timeId) {
    var w = sel && sel.value ? sel.value : "";
    if (!w) return "";
    if (isSpecific(w)) {
      var t = ($(timeId) && $(timeId).value) || "";
      return t ? "Request a specific time (extra cost add-on): " + fmtTime(t) : "Request a specific time (extra cost add-on)";
    }
    return w;
  }
  function toggleTimes() {
    var dw = $("delivery_window"), pw = $("pickup_window");
    var dt = $("deliveryTimeWrap"), pt = $("pickupTimeWrap");
    var dti = $("delivery_time"), pti = $("pickup_time");
    if (dt) dt.hidden = !(dw && isSpecific(dw.value));
    if (pt) pt.hidden = !(pw && isSpecific(pw.value));
    if (dti) dti.required = !!(dw && isSpecific(dw.value));
    if (pti) pti.required = !!(pw && isSpecific(pw.value));
  }
  function toggleStairs() {
    var on = $("stairs") && $("stairs").checked;
    var wrap = $("stairsFloorsWrap");
    if (wrap) wrap.hidden = !on;
    var fl = $("stairs_floors");
    if (fl) fl.required = !!on;
  }
  function val(id) { var n = $(id); return n ? String(n.value || "").replace(/\s+/g, " ").trim() : ""; }
  function ymdOk(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s); }

  function clientValidate() {
    if (!val("n")) return "Name is required.";
    if (!val("e") && !val("p")) return "Email or phone is required.";
    var em = val("e");
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return "Please enter a valid email.";
    if (!val("d") || !ymdOk(val("d"))) return "Event date is required.";
    if (!val("venue_street")) return "Venue street address is required.";
    if (!val("venue_city")) return "Venue city is required.";
    if (!val("delivery_date") || !ymdOk(val("delivery_date"))) return "Delivery date is required.";
    if (!val("delivery_window")) return "Delivery window is required.";
    if (isSpecific(val("delivery_window")) && !val("delivery_time")) return "Please enter the requested delivery time.";
    if (!val("pickup_date") || !ymdOk(val("pickup_date"))) return "Pickup date is required.";
    if (!val("pickup_window")) return "Pickup window is required.";
    if (isSpecific(val("pickup_window")) && !val("pickup_time")) return "Please enter the requested pickup time.";
    if (val("delivery_date") > val("d")) return "Delivery date must be on or before the event date.";
    if (val("pickup_date") < val("d")) return "Pickup date must be on or after the event date.";
    if (val("pickup_date") < val("delivery_date")) return "Pickup date must be on or after the delivery date.";
    if ($("stairs") && $("stairs").checked && !val("stairs_floors")) return "Enter the number of floors for stairs.";
    var file = $("tax_form") && $("tax_form").files && $("tax_form").files[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) return "Tax-exempt form must be 4 MB or smaller.";
      if (!/\.(pdf|jpe?g|png)$/i.test(file.name || "") && !/^(application\/pdf|image\/(jpeg|png))$/.test(file.type || "")) return "Tax-exempt form must be a PDF, JPG, or PNG.";
    }
    return "";
  }

  function accessText() {
    var parts = [];
    if ($("stairs") && $("stairs").checked) {
      var fl = val("stairs_floors");
      parts.push("Stairs at delivery/pickup (additional fee)" + (fl ? ": " + fl + " floor" + (fl === "1" ? "" : "s") : ""));
    }
    if ($("elevator") && $("elevator").checked) parts.push("Elevator available");
    if ($("ground_floor") && $("ground_floor").checked) parts.push("Ground floor");
    return parts.join("; ");
  }

  function recapRows() {
    var list = qLoad();
    var items = list.length ? qText(list) : "";
    var dw = windowLine($("delivery_window"), "delivery_time");
    var pw = windowLine($("pickup_window"), "pickup_time");
    var file = $("tax_form") && $("tax_form").files && $("tax_form").files[0];
    return [
      ["Name", val("n")],
      ["Email", val("e")],
      ["Phone", val("p")],
      ["Event name", val("event_name")],
      ["Event date", fmtDate(val("d"))],
      ["Event type", val("t")],
      ["Guest count", val("g")],
      ["Venue street", val("venue_street")],
      ["Venue city", val("venue_city")],
      ["Delivery", fmtDate(val("delivery_date")) + (dw ? " · " + dw : "")],
      ["Pickup", fmtDate(val("pickup_date")) + (pw ? " · " + pw : "")],
      ["Access", accessText()],
      ["Items", items],
      ["Event notes", val("x")],
      ["Tax-exempt form", file ? file.name : ""]
    ].filter(function (r) { return r[1]; });
  }

  function policyBox() {
    var box = el("div", "qf-policy");
    box.appendChild(el("strong", null, "Quote policy"));
    var ul = el("ul");
    POLICY.forEach(function (line) { ul.appendChild(el("li", null, line)); });
    box.appendChild(ul);
    return box;
  }

  function renderReview() {
    var box = $("quoteReview");
    if (!box) return;
    box.innerHTML = "";
    box.appendChild(el("p", "qp-head", "Review your quote request"));
    box.appendChild(el("p", "qf-hold", "A quote request does not reserve items until ZNC confirms."));
    var dl = el("dl", "qf-recap-list");
    recapRows().forEach(function (r) {
      dl.appendChild(el("dt", null, r[0]));
      var dd = el("dd"); dd.textContent = r[1]; dl.appendChild(dd);
    });
    box.appendChild(dl);
    box.appendChild(policyBox());
  }

  function showThanks(rows) {
    var form = $("quoteForm");
    var d = $("formDone");
    if (!d) {
      d = el("div", "qf-recap"); d.id = "formDone"; d.tabIndex = -1;
      form.parentNode.insertBefore(d, form.nextSibling);
    }
    d.innerHTML = "";
    d.appendChild(el("p", null, "Thanks. We received your quote request and will call or email you back."));
    d.appendChild(el("p", "qf-hold", "A quote request does not reserve items until ZNC confirms."));
    var dl = el("dl", "qf-recap-list");
    (rows || recapRows()).forEach(function (r) {
      dl.appendChild(el("dt", null, r[0]));
      var dd = el("dd"); dd.textContent = r[1]; dl.appendChild(dd);
    });
    d.appendChild(dl);
    d.appendChild(policyBox());
    var again = el("button", "btn btn-o", "Start another quote request"); again.type = "button";
    again.onclick = function () {
      formLocked = false;
      d.style.display = "none";
      form.style.display = "";
      showStep(1, true);
    };
    d.appendChild(again);
    form.style.display = "none";
    d.style.display = "";
    d.focus();
  }

  function payloadFields() {
    var list = qLoad();
    return {
      name: val("n"),
      email: val("e"),
      phone: val("p"),
      event_name: val("event_name"),
      date: val("d"),
      event_type: val("t"),
      guests: val("g"),
      venue_street: val("venue_street"),
      venue_city: val("venue_city"),
      location: val("venue_city"),
      delivery_date: val("delivery_date"),
      delivery_window: val("delivery_window"),
      delivery_time: val("delivery_time"),
      pickup_date: val("pickup_date"),
      pickup_window: val("pickup_window"),
      pickup_time: val("pickup_time"),
      stairs: ($("stairs") && $("stairs").checked) ? "yes" : "",
      stairs_floors: val("stairs_floors"),
      elevator: ($("elevator") && $("elevator").checked) ? "yes" : "",
      ground_floor: ($("ground_floor") && $("ground_floor").checked) ? "yes" : "",
      items: qText(list),
      quote_list: qText(list),
      quote_list_count: String(qLineCount(list)),
      needs: val("x"),
      _form: "quote-cart"
    };
  }

  function formSubmitFallback(statusEl, btn, snapshot) {
    var fd = new FormData();
    var fields = payloadFields();
    Object.keys(fields).forEach(function (k) { if (fields[k]) fd.append(k, fields[k]); });
    fd.append("_subject", "Website quote request");
    fd.append("_template", "table");
    fd.append("_captcha", "false");
    fetch("https://formsubmit.co/ajax/info@zncsolutions.com", { method: "POST", body: fd, headers: { Accept: "application/json" } })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || (res.j && String(res.j.success) === "false")) throw 0;
        if (statusEl) statusEl.textContent = "Thanks. We got your quote request and will call or email you back.";
        showThanks(snapshot);
        $("quoteForm").reset();
        if (qLineCount()) qSave([]);
        toggleTimes(); toggleStairs();
      })
      .catch(function () {
        if (statusEl) statusEl.textContent = "The form could not be sent. Please email info@zncsolutions.com or call 917-536-1245.";
        if (btn) btn.disabled = false;
      });
  }

  function bootQuoteForm() {
    var quoteForm = $("quoteForm");
    if (!quoteForm) return;
    var status = $("formStatusGlobal") || $("formStatus");
    var dw = $("delivery_window"), pw = $("pickup_window");
    if (dw) dw.addEventListener("change", toggleTimes);
    if (pw) pw.addEventListener("change", toggleTimes);
    if ($("stairs")) $("stairs").addEventListener("change", toggleStairs);
    toggleTimes(); toggleStairs();

    var customAdd = $("customAdd");
    if (customAdd) {
      customAdd.addEventListener("click", function () {
        var inp = $("customItem");
        var qtyEl = $("customQty");
        var qv = qtyEl && (qtyEl.input ? qtyEl.input.value : qtyEl.value);
        if (inp && qAddCustom(inp.value, qv || 1)) { inp.value = ""; qToast("Added to quote cart"); }
      });
    }
    var customItem = $("customItem");
    if (customItem) customItem.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); if (customAdd) customAdd.click(); }
    });
    var customWrap = $("customQtyWrap");
    if (customWrap && !customWrap.getAttribute("data-built")) {
      var step = qtyStepper(1, null, "item not listed");
      step.input.id = "customQty";
      customWrap.appendChild(step);
      customWrap.setAttribute("data-built", "1");
    }

    var barBtn = $("qcartBarBtn");
    if (barBtn) barBtn.addEventListener("click", function () { if (qLineCount()) showStep(2, true); });
    var toReview = $("qToReview");
    if (toReview) toReview.addEventListener("click", function () {
      if (!qLineCount()) { if (status) status.textContent = "Add at least one item to your quote cart to continue."; return; }
      if (status) status.textContent = "";
      showStep(2, true);
    });
    var cont = $("qContinue");
    if (cont) cont.addEventListener("click", function () {
      if (!qLineCount()) {
        if (status) status.textContent = "Add at least one item to your quote cart to continue.";
        return;
      }
      if (status) status.textContent = "";
      showStep(3, true);
    });
    var back1 = $("qBack");
    if (back1) back1.addEventListener("click", function () { showStep(1, true); });
    var back2 = $("qBackDetails");
    if (back2) back2.addEventListener("click", function () { showStep(2, true); });
    var back3 = $("qBackReview");
    if (back3) back3.addEventListener("click", function () { showStep(3, true); });
    var reviewBtn = $("qReview");
    if (reviewBtn) reviewBtn.addEventListener("click", function () {
      var err = clientValidate();
      if (err) { if (status) status.textContent = err; return; }
      if (status) status.textContent = "";
      showStep(4, true);
    });

    quoteForm.addEventListener("input", function () { if (status && status.textContent) status.textContent = ""; });
    quoteForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (formLocked) return;
      if (quoteStep < 2) { if (qLineCount()) showStep(2, true); return; }
      if (quoteStep === 2) { if (qLineCount()) showStep(3, true); return; }
      var err = clientValidate();
      if (err) { if (status) status.textContent = err; if (quoteStep !== 3) showStep(3, true); return; }
      if (quoteStep < 4) { showStep(4, true); return; }
      var btn = quoteForm.querySelector("[type=submit]");
      if (btn) btn.disabled = true;
      if (status) status.textContent = "Sending your quote request…";
      var snapshot = recapRows();
      var fd = new FormData();
      var fields = payloadFields();
      Object.keys(fields).forEach(function (k) { if (fields[k]) fd.append(k, fields[k]); });
      var file = $("tax_form") && $("tax_form").files && $("tax_form").files[0];
      if (file) fd.append("tax_form", file, file.name);
      fetch("/api/quote", { method: "POST", body: fd })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && res.j && res.j.ok) {
            formLocked = true;
            if (status) status.textContent = "Thanks. We got your quote request and will call or email you back.";
            showThanks(snapshot);
            quoteForm.reset();
            if (qLineCount()) qSave([]);
            toggleTimes(); toggleStairs();
            return;
          }
          formSubmitFallback(status, btn, snapshot);
        })
        .catch(function () { formSubmitFallback(status, btn, snapshot); });
    });

    window.addEventListener("popstate", function () { if (!formLocked) showStep(stepFromHash(), false); });
    showStep(stepFromHash(), false);
  }

  function boot() {
    qBuildUI();
    qRender();
    qpBuild();
    bootQuoteForm();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.addEventListener("storage", function (e) { if (e.key === QKEY) qRender(); });

  /* ---------- Catalog (homepage) ---------- */
  var cats = $("cats"), grid = $("grid"), panel = $("panel"), pt = $("pt");
  function openPanel(title, k) {
    if (!panel) return; pt.textContent = title;
    if (k && CSLUG[k]) { pt.appendChild(document.createTextNode(" ")); var va = el("a", "pt-all", "View all " + LABELS[k] + " →"); va.href = "/rentals/" + CSLUG[k] + "/"; pt.appendChild(va); } panel.classList.add("on"); panel.scrollIntoView({ behavior: "smooth", block: "start" }); }
  function card(it, opts) {
    opts = opts || {};
    var d = el("div", "p"), gal = !opts.gallery && it.gallery && it.gallery.length;
    var im = el("img"); im.loading = "lazy"; im.decoding = "async"; im.src = img(opts.img || it.img, 500); im.alt = fullName(it) + (LABELS[it.cat] ? " (" + LABELS[it.cat] + ")" : "") + " rental from ZNC Solutions";
    var nm = el("b", null, fullName(it));
    if (/wall-styling/.test(opts.img || "")) { nm = el("b", null, fullName(it) + " (styling concept)"); }
    if (it.url && !gal && !opts.gallery) { var a = el("a", "p-link"); a.href = it.url; a.append(im, nm); d.appendChild(a); } else d.append(im, nm);
    var lines = specLines(it);
    if (lines.length) { var sp = el("span"); lines.forEach(function (l, i) { if (i) sp.appendChild(el("br")); sp.appendChild(document.createTextNode(l)); }); d.appendChild(sp); }
    else if (opts.showCat) d.appendChild(el("span", null, LABELS[it.cat]));
    var pairs = (it.pairsWith || []).map(function (s) { return BY_SLUG[s]; }).filter(function (p) { return p && !p.hidden; });
    if (pairs.length) { var pw = el("span", "p-pairs", "Pairs well with: "); pairs.forEach(function (p, i) { if (i) pw.appendChild(document.createTextNode(", ")); var a2 = el("a", null, fullName(p)); a2.href = p.url; pw.appendChild(a2); }); d.appendChild(pw); }
    if (!opts.noAdd) d.appendChild(addControl({ id: it.slug, name: fullName(it), cat: LABELS[it.cat], url: it.url }));
    if (it.url && !opts.noAdd) { var more = el("a", "p-more", "View details"); more.href = it.url; d.appendChild(more); }
    if (gal) {
      d.style.cursor = "pointer";
      d.onclick = function (e) {
        if (e.target.closest(".ql-add,a")) return;
        grid.innerHTML = "";
        it.gallery.forEach(function (g, i) { grid.appendChild(card(it, { img: g, gallery: true, noAdd: i > 0 })); });
        openPanel(fullName(it));
      };
    }
    return d;
  }
  function showCat(k) {
    if (!grid) return;
    grid.innerHTML = "";
    var list = itemsIn(k);
    if (k === "walls") list = list.slice().sort(function (a, b) { return (a.name === "Wall Panel System" ? 0 : 1) - (b.name === "Wall Panel System" ? 0 : 1); });
    list.forEach(function (it) { grid.appendChild(card(it)); });
    openPanel(LABELS[k], k);
  }
  if (cats) {
    ORDER.forEach(function (k) {
      var list = CAT[k]; if (!list || !list.length) return;
      var t = el("div", "cat" + (k === "walls" ? " walls" : "")); t.tabIndex = 0;
      var im = el("img"); im.alt = LABELS[k] + " rentals from ZNC Solutions"; im.loading = "lazy"; im.decoding = "async"; im.width = 44; im.height = 44;
      var vis = itemsIn(k); if (!vis.length) return;
      var src = vis[0].img; if (k === "walls") { var w = vis.filter(function (r) { return r.name === "Wall Panel System"; })[0]; if (w) src = w.img; }
      im.src = img(src, 120);
      t.append(im, el("strong", null, LABELS[k]));
      t.onclick = function () { showCat(k); };
      t.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showCat(k); } };
      cats.appendChild(t);
    });
    var LS = "https://rentallinenswatches.com/fabrics/texture/rattan/";
    var lt = el("div", "cat"); lt.tabIndex = 0;
    var li = el("img"); li.loading = "lazy"; li.decoding = "async"; li.width = 44; li.height = 44; li.alt = "Rattan mint linen swatch sample for event table linens"; li.src = "/assets/img/opt/rattan-mint/88.webp"; li.srcset = "/assets/img/opt/rattan-mint/88.webp 88w, /assets/img/opt/rattan-mint/176.webp 176w"; li.sizes = "44px";
    lt.append(li, el("strong", null, "Linen Swatches"));
    lt.onclick = function () { location.href = LS; };
    lt.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); location.href = LS; } };
    cats.appendChild(lt);
    if (!Object.keys(CAT).length) cats.innerHTML = "<p>Catalog failed to load. Call 917-536-1245.</p>";
  }

  /* ---------- Search ---------- */
  var searchForm = $("searchForm"), searchInput = $("searchInput"), resetSearch = $("resetSearch");
  if (searchForm && searchInput && grid) searchForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = searchInput.value.trim().toLowerCase(); if (!q) return;
    grid.innerHTML = "";
    var hits = [];
    ORDER.forEach(function (k) { itemsIn(k).forEach(function (it) { if ((it.name + " " + LABELS[k]).toLowerCase().indexOf(q) > -1) hits.push(it); }); });
    hits.forEach(function (it) { grid.appendChild(card(it, { showCat: true })); });
    if (!hits.length) grid.appendChild(el("p", "empty", "No rentals match that search."));
    if (resetSearch) resetSearch.classList.add("on");
    openPanel("Search Results");
  });
  if (resetSearch) resetSearch.addEventListener("click", function () { if (searchInput) searchInput.value = ""; resetSearch.classList.remove("on"); if (panel) panel.classList.remove("on"); if (grid) grid.innerHTML = ""; });


  /* ---------- Footer year + hero rotation ---------- */
  var y = $("year"); if (y) y.textContent = new Date().getFullYear();
  var hero = document.querySelector(".hero img");
  if (hero && ["/", "/index.html"].indexOf(location.pathname) > -1) {
    var HERO_SIZES = "(max-width:850px) 100vw, 50vw";
    var slideOf = function (hash, widths, alt) {
      return ["/assets/img/opt/" + hash + "/800.webp", alt, widths.map(function (w) { return "/assets/img/opt/" + hash + "/" + w + ".webp " + w + "w"; }).join(", ")];
    };
    var slides = [
      slideOf("bbba71eec96f4bec842418a79189b67e", [640, 800, 1080], "Wooden bar and event rental setting by ZNC Solutions"),
      slideOf("fe3a504cd4644d88b0ecd0c3ee54a27b", [200, 400, 800, 1080, 1400], "Gallery walls with lighting by ZNC Solutions"),
      slideOf("fe2f6271d2474dd88315d9e3ce490e91", [200, 400, 800, 1080, 1400], "Modular gallery wall panels by ZNC Solutions"),
      slideOf("8a2059f55dec4eea82cc6e43ab48fc60", [200, 400, 800, 1080, 1400], "Gallery wall panels set up by ZNC Solutions"),
      slideOf("43074cfa6677487b8115be11d9908bfa", [200, 400, 800, 1080, 1400], "Stationary gallery walls by ZNC Solutions")
    ];
    var si = 0, warmed = false;
    var applySlide = function (i) {
      hero.setAttribute("srcset", slides[i][2]);
      hero.setAttribute("sizes", HERO_SIZES);
      hero.src = slides[i][0];
      hero.alt = slides[i][1];
    };
    /* Warm the next slide only after the page has loaded, one image at a time, so slide images never compete with the first paint. */
    var warm = function (i) { new Image().src = slides[i][0]; };
    window.addEventListener("load", function () { setTimeout(function () { warmed = true; warm(1); }, 2500); });
    setInterval(function () { if (!warmed) return; si = (si + 1) % slides.length; warm((si + 1) % slides.length); hero.style.opacity = "0"; setTimeout(function () { applySlide(si); hero.style.opacity = "1"; }, 400); }, 5000);
  }
})();

/* Conversion tracking hook: tel: clicks and quote submits. Sends to Vercel Web Analytics (window.va) or GA4 (window.gtag)
   only if one is installed; otherwise it is a no-op apart from tagging the formsubmit email with _source. */
(function () {
  function track(name, data) {
    try { if (window.va) window.va("event", { name: name, data: data }); if (window.gtag) window.gtag("event", name, data); } catch (e) {}
  }
  window.zncTrack = track;
  document.addEventListener("click", function (e) {
    var q = e.target.closest && e.target.closest("a.quotebar");
    if (q) { track("quote_click", { page: location.pathname, place: "quotebar" }); return; }
    var a = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (!a) return;
    try { sessionStorage.setItem("znc_call_click", "1"); } catch (x) {}
    track("call_click", { page: location.pathname, place: a.className || "inline" });
  }, true);
  var f = document.getElementById("quoteForm");
  if (f) f.addEventListener("submit", function () { track("quote_submit", { page: location.pathname }); });
})();
