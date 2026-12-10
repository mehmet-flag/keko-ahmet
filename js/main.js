/* =========================================================
   KEKO Ahmet İnşaat Malzemeleri — sayfa davranışları
   Hazırlayan: Mehmet Necati Bayrak
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Telefonda açılır menü (iki sayfada da) ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("menu");

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.textContent = open ? "Kapat" : "Menü";
    });

    // Menüden bir bağlantıya basınca menüyü kapat
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.textContent = "Menü";
      }
    });
  }

  /* ---------- Bundan sonrası yalnızca ürünler sayfasında ---------- */
  var products = document.querySelectorAll(".product");
  if (!products.length) return;

  var tl = new Intl.NumberFormat("tr-TR");
  function formatTL(n) { return tl.format(n) + " TL"; }

  /* ---------- Kategori süzgeci ---------- */
  var chips = document.querySelectorAll(".chip");

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var filter = chip.getAttribute("data-filter");

      chips.forEach(function (c) {
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });

      products.forEach(function (p) {
        var show = filter === "hepsi" || p.getAttribute("data-cat") === filter;
        p.hidden = !show;
      });
    });
  });

  /* ---------- Adet seçici (− / +) ---------- */
  function clamp(v, min, max) {
    v = parseInt(v, 10);
    if (isNaN(v)) v = min;
    return Math.min(max, Math.max(min, v));
  }

  products.forEach(function (p) {
    var input = p.querySelector(".qty input");
    var min = parseInt(input.min, 10) || 1;
    var max = parseInt(input.max, 10) || 999;

    p.querySelectorAll(".qty button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var step = parseInt(btn.getAttribute("data-step"), 10);
        input.value = clamp(Number(input.value) + step, min, max);
      });
    });

    input.addEventListener("change", function () {
      input.value = clamp(input.value, min, max);
    });
  });

  /* ---------- Teklif listesi ---------- */
  var list = document.getElementById("quote-list");
  var empty = document.getElementById("quote-empty");
  var totalEl = document.getElementById("quote-total");
  var items = {}; // { urunId: { name, unit, price, qty } }

  var deleteIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  function render() {
    var ids = Object.keys(items);
    var total = 0;
    list.innerHTML = "";

    ids.forEach(function (id) {
      var it = items[id];
      var sum = it.price * it.qty;
      total += sum;

      var li = document.createElement("li");
      li.innerHTML =
        '<span class="q-name"></span>' +
        '<span class="q-sum"></span>' +
        '<button class="q-del" type="button">' + deleteIcon + "</button>";
      li.querySelector(".q-name").innerHTML =
        escapeHtml(it.name) + "<small>" + it.qty + " " + escapeHtml(it.unit) + " × " + formatTL(it.price) + "</small>";
      li.querySelector(".q-sum").textContent = formatTL(sum);

      var del = li.querySelector(".q-del");
      del.setAttribute("aria-label", it.name + " ürününü listeden çıkar");
      del.addEventListener("click", function () {
        delete items[id];
        render();
      });

      list.appendChild(li);
    });

    empty.hidden = ids.length > 0;
    totalEl.textContent = formatTL(total);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  products.forEach(function (p) {
    var addBtn = p.querySelector(".add");
    var input = p.querySelector(".qty input");

    addBtn.addEventListener("click", function () {
      var id = p.id;
      var qty = clamp(input.value, 1, 999);

      if (items[id]) {
        items[id].qty = Math.min(999, items[id].qty + qty);
      } else {
        items[id] = {
          name: p.getAttribute("data-name"),
          unit: p.getAttribute("data-unit"),
          price: Number(p.getAttribute("data-price")),
          qty: qty
        };
      }
      render();

      // Kısa bir onay: buton metni değişir, sonra eski hâline döner
      addBtn.textContent = "Eklendi";
      setTimeout(function () { addBtn.textContent = "Listeye ekle"; }, 1200);
    });
  });

  render();
})();
