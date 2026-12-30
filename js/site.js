(function () {
  "use strict";
  var d = window.APU || {};
  var $ = function (id) { return document.getElementById(id); };
  var text = function (v) { return String(v == null ? "" : v).trim(); };
  // "Goes here" boxes only show on your own computer, never on the public site.
  var draft = location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  function el(tag, cls, content) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (content) n.textContent = content;
    return n;
  }
  function say(message) { $("status").textContent = message; }

  function copy(value, button) {
    function done(ok) {
      var label = button.dataset.label || (button.dataset.label = button.textContent);
      button.textContent = ok ? "Copied" : "Press and hold to copy";
      say(button.textContent);
      clearTimeout(button._t);
      button._t = setTimeout(function () { button.textContent = label; }, 2000);
    }
    function old() {
      var a = el("textarea"); a.value = value; a.style.position = "fixed"; a.style.opacity = "0";
      document.body.appendChild(a); a.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      a.remove(); done(ok);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(value).then(function () { done(true); }, old);
    } else { old(); }
  }

  function qrCode(value, label) {
    if (typeof qrcode !== "function") return null; // the number still shows without its QR code
    var q = qrcode(0, "M"); q.addData(value); q.make();
    var box = el("div", "qr");
    box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    box.setAttribute("role", "img"); box.setAttribute("aria-label", label);
    return box;
  }

  function copyButton(value, label) {
    var b = el("button", "button", label); b.type = "button";
    b.addEventListener("click", function () { copy(value, b); });
    return b;
  }

  // A mistyped address could lose someone's money, so the shape is checked first.
  var BTC = /^(bc1[02-9ac-hj-np-z]{11,71}|[13][1-9A-HJ-NP-Za-km-z]{25,34})$/;
  var TRON = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;
  var EVM = /^0x[0-9a-fA-F]{40}$/;
  function usdtOk(address, network) {
    if (/tron|trc/i.test(network)) return TRON.test(address);
    if (/ethereum|erc|bnb|bep|polygon|arbitrum|optimism|base|avalanche/i.test(network)) return EVM.test(address);
    return false;
  }

  var methods = $("methods"), live = 0;

  function addMethod(title, parts, ready) {
    if (!ready && !draft) return;
    if (ready) live++;
    var box = el("details", "method"), body = el("div", "method-body");
    box.name = "ways";
    box.appendChild(el("summary", "", title));
    parts.forEach(function (p) {
      if (!p) return;
      if (p.classList.contains("qr")) body.classList.add("has-qr");
      body.appendChild(p);
    });
    box.appendChild(body); methods.appendChild(box);
  }

  function app(title, info) {
    info = info || {};
    var phone = text(info.phone), name = text(info.name), link = text(info.link);
    if (link && !/^https:\/\//.test(link)) link = "";
    var open = null;
    if (link) { open = el("a", "button on-phone", "Open " + title); open.href = link; }
    addMethod(title, [
      phone ? el("p", "value", phone) : (!link && draft ? el("span", "todo", "The phone number or " + title + " link goes here") : null),
      link ? el("p", "on-phone", "For people who have " + title + ", the Israeli payment app.") : null,
      link ? el("p", "on-computer", "For people who have " + title + ", the Israeli payment app. The link only opens on a phone, so scan this code with yours.") : null,
      name ? el("p", "", "The account is in the name of " + name + ".") : null,
      open,
      phone ? copyButton(phone, "Copy number") : null,
      link ? qrCode(link, "QR code that opens " + title) : null
    ], Boolean(phone || link));
  }

  function coin(title, info, options) {
    info = info || {};
    var address = text(info.address), name = text(info.name), ok = address && options.ok;
    addMethod(title, [
      ok ? el("p", "value value-long", address)
         : (draft ? el("span", "todo", address ? options.wrong : options.missing) : null),
      ok ? el("p", "warning", options.warning) : null,
      name ? el("p", "", "The wallet belongs to " + name + ".") : null,
      ok ? copyButton(address, "Copy address") : null,
      ok ? qrCode(options.qr, "QR code with the " + title + " address") : null
    ], Boolean(ok));
  }

  if (d.bit) app("Bit", d.bit);
  if (d.paybox) app("PayBox", d.paybox);

  var btc = text(d.btc && d.btc.address);
  if (d.btc) coin("Bitcoin (BTC)", d.btc, {
    ok: BTC.test(btc), qr: "bitcoin:" + btc,
    missing: "The Bitcoin address goes here",
    wrong: "This doesn't look like a Bitcoin address, so it is hidden on the public site. Check details.js",
    warning: "Send only Bitcoin, on the Bitcoin network."
  });

  var usdt = text(d.usdt && d.usdt.address), net = text(d.usdt && d.usdt.network);
  if (d.usdt) coin("USDT", d.usdt, {
    ok: usdtOk(usdt, net), qr: usdt,
    missing: "The USDT address and its network go here",
    wrong: "The USDT address and network don't match, so they are hidden on the public site. Check details.js",
    warning: "Send only USDT, on the " + net + " network. USDT sent on another network can be lost."
  });

  $("other-ways-link").hidden = !(live || draft);

  if (text(d.gofundme)) {
    document.querySelectorAll("[data-gofundme]").forEach(function (a) { a.href = d.gofundme; });
  }

  var goal = Number(d.goal) || 9000, raised = Number(d.raised);
  var usd = function (n) { return "US$" + n.toLocaleString("en-US"); };
  if (text(d.raised) && raised > 0) {
    $("goal").textContent = usd(raised) + " raised of " + usd(goal) + (text(d.raisedDate) ? ", as of " + text(d.raisedDate) + "." : ".");
  }

  if (Array.isArray(d.updates) && d.updates.length) {
    var list = $("updates"); list.textContent = "";
    d.updates.forEach(function (u) {
      var li = el("li"); li.appendChild(el("b", "", text(u.date))); li.appendChild(el("span", "", text(u.text)));
      if (text(u.image)) { var i = el("img"); i.src = u.image; i.alt = text(u.alt); i.loading = "lazy"; li.appendChild(i); }
      list.appendChild(li);
    });
  }

  var page = location.href.split("#")[0];
  var message = "Apu was found starving on the street in Peru with a dislocated hip. Help him get a new one: ";
  $("whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(message + page);
  $("share").addEventListener("click", function () { copy(page, this); });

  var bar = $("donate-bar"), hidden = new Set();
  if ("IntersectionObserver" in window) {
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) hidden.add(e.target); else hidden.delete(e.target);
      });
      var show = hidden.size === 0;
      bar.classList.toggle("show", show); bar.inert = !show;
    });
    [$("hero-actions"), $("give"), document.querySelector(".closing")].forEach(function (n) { watch.observe(n); });
  }
})();
