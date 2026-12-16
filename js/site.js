/* =========================================================
   KEKO Ahmet İnşaat Malzemeleri — sayfa davranışları
   Hazırlayan: Mehmet Necati Bayrak (260051056)
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Ürün bilgileri ---------- */
  var URUNLER = {
    "cimento":    { ad: "Portland çimento CEM I 42,5 R",   birim: "torba", kisa: "torba çimento", fiyat: 285,  resim: "img/cimento-400.webp" },
    "gazbeton":   { ad: "Gazbeton duvar bloğu",            birim: "adet",  kisa: "adet gazbeton", fiyat: 68,   resim: "img/gazbeton-400.webp" },
    "su-yalitim": { ad: "Çift bileşenli su yalıtım seti",  birim: "set",   kisa: "set su yalıtımı", fiyat: 1450, resim: "img/su-yalitim-400.webp" },
    "tas-yunu":   { ad: "Taş yünü levha 5 cm",             birim: "paket", kisa: "paket taş yünü", fiyat: 410,  resim: "img/tas-yunu-400.webp" },
    "seramik":    { ad: "Esnek seramik yapıştırıcısı C2TE", birim: "torba", kisa: "torba yapıştırıcı", fiyat: 245,  resim: "img/seramik-yapistirici-400.webp" }
  };

  var sayiBicim = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });
  function tl(n) { return new Intl.NumberFormat("tr-TR").format(Math.round(n)) + " TL"; }
  function sayi(n) { return sayiBicim.format(n); }
  function sinirla(v, en, cok) { v = parseInt(v, 10); if (isNaN(v)) v = en; return Math.min(cok, Math.max(en, v)); }
  function $(s, k) { return (k || document).querySelector(s); }
  function $$(s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); }

  /* ---------- Hangi sayfadayız: menüde işaretle ---------- */
  var dosya = location.pathname.split("/").pop() || "index.html";
  var sayfaAd = { "index.html": "ana", "urunler.html": "urunler", "hesapla.html": "hesapla", "hakkimizda.html": "hakkimizda", "iletisim.html": "iletisim" }[dosya] || "ana";
  $$('[data-s="' + sayfaAd + '"]').forEach(function (a) { a.setAttribute("aria-current", "page"); });

  /* ---------- Mobil menü ve kayan üst çubuk ---------- */
  var menuDugme = $(".menu-ac"), menu = $("#menu"), ust = $(".ust");
  function menuKapat() { if (!menu) return; menu.classList.remove("acik"); menuDugme.setAttribute("aria-expanded", "false"); menuDugme.setAttribute("aria-label", "Menüyü aç"); }
  if (menuDugme && menu) {
    menuDugme.addEventListener("click", function () {
      var ac = !menu.classList.contains("acik");
      menu.classList.toggle("acik", ac);
      menuDugme.setAttribute("aria-expanded", ac ? "true" : "false");
      menuDugme.setAttribute("aria-label", ac ? "Menüyü kapat" : "Menüyü aç");
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("acik")) { menuKapat(); menuDugme.focus(); } });
    document.addEventListener("click", function (e) { if (menu.classList.contains("acik") && !ust.contains(e.target)) menuKapat(); });
  }
  function kaydir() { if (ust) ust.classList.toggle("kaydi", window.scrollY > 40); }
  window.addEventListener("scroll", kaydir, { passive: true }); kaydir();

  /* ---------- Teklif listesi (tarayıcıda saklanır) ---------- */
  var ANAHTAR = "keko-ahmet-liste";
  var liste = {};
  try { liste = JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { liste = {}; }
  Object.keys(liste).forEach(function (id) { if (!URUNLER[id] || !(liste[id] > 0)) delete liste[id]; });

  function kaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify(liste)); } catch (e) { /* gizli sekme */ } }
  function toplam() { return Object.keys(liste).reduce(function (t, id) { return t + URUNLER[id].fiyat * liste[id]; }, 0); }

  function listeyeEkle(id, adet) {
    liste[id] = Math.min(9999, (liste[id] || 0) + adet);
    kaydet(); ciz();
    $$("[data-liste-sayi]").forEach(function (s) { s.classList.remove("zipla"); void s.offsetWidth; s.classList.add("zipla"); });
  }

  var pencere = $("#liste-pencere");
  var silIkon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  function ciz() {
    var ids = Object.keys(liste);
    $$("[data-liste-sayi]").forEach(function (el) { el.textContent = ids.length; el.hidden = ids.length === 0; });
    $$("[data-liste-ac]").forEach(function (b) {
      if (b.classList.contains("mobil-liste")) b.setAttribute("aria-label", "Teklif listesi, " + ids.length + " çeşit ürün");
    });
    $$("[data-liste-tutar]").forEach(function (el) { el.textContent = ids.length ? ids.length + " çeşit · " + tl(toplam()) : "Henüz ürün yok"; });

    var ul = $("[data-liste-kalemler]");
    if (ul) {
      ul.innerHTML = "";
      ids.forEach(function (id) {
        var u = URUNLER[id], li = document.createElement("li");
        li.dataset.id = id;
        li.innerHTML =
          '<img alt="" width="56" height="56">' +
          '<div><span class="k-ad"></span><span class="k-birim"></span></div>' +
          '<div class="adet adet-k"><button type="button" data-k="-1">−</button>' +
          '<input type="number" min="1" max="9999" inputmode="numeric"><button type="button" data-k="1">+</button></div>' +
          '<span class="k-tutar"></span>' +
          '<button class="k-sil" type="button">' + silIkon + '</button>';
        li.querySelector("img").src = u.resim;
        li.querySelector(".k-ad").textContent = u.ad;
        li.querySelector(".k-birim").textContent = tl(u.fiyat) + " / " + u.birim;
        li.querySelector(".k-tutar").textContent = tl(u.fiyat * liste[id]);
        var girdi = li.querySelector("input");
        girdi.value = liste[id];
        girdi.setAttribute("aria-label", u.ad + " miktarı");
        li.querySelector('[data-k="-1"]').setAttribute("aria-label", u.ad + " azalt");
        li.querySelector('[data-k="1"]').setAttribute("aria-label", u.ad + " arttır");
        li.querySelector(".k-sil").setAttribute("aria-label", u.ad + " ürününü listeden çıkar");

        $$("[data-k]", li).forEach(function (b) {
          b.addEventListener("click", function () {
            liste[id] = sinirla(liste[id] + Number(b.dataset.k), 1, 9999); kaydet(); ciz();
            var ayni = ul.querySelector('li[data-id="' + id + '"] [data-k="' + b.dataset.k + '"]'); if (ayni) ayni.focus();
          });
        });
        girdi.addEventListener("change", function () { liste[id] = sinirla(girdi.value, 1, 9999); kaydet(); ciz(); });
        li.querySelector(".k-sil").addEventListener("click", function () {
          delete liste[id]; kaydet(); ciz();
          var odak = ul.querySelector(".k-sil") || $("[data-liste-kapat]"); odak.focus();
        });
        ul.appendChild(li);
      });
      ul.hidden = ids.length === 0;
    }
    var bos = $("[data-liste-bos]"); if (bos) bos.hidden = ids.length > 0;
    var alt = $("[data-liste-alt]"); if (alt) alt.hidden = ids.length === 0;
    var top = $("[data-liste-toplam]"); if (top) top.textContent = tl(toplam());
    formListesi();
  }

  function pencereAc() {
    if (!pencere) return;
    if (typeof pencere.showModal === "function") pencere.showModal(); else pencere.setAttribute("open", "");
  }
  function pencereKapat() { if (pencere.close) pencere.close(); else pencere.removeAttribute("open"); }

  if (pencere) {
    $$("[data-liste-ac]").forEach(function (b) { b.addEventListener("click", pencereAc); });
    $("[data-liste-kapat]").addEventListener("click", pencereKapat);
    // Pencerenin dışına (karartılmış alana) tıklayınca kapansın
    pencere.addEventListener("click", function (e) { if (e.target === pencere) pencereKapat(); });
    $("[data-liste-temizle]").addEventListener("click", function () { liste = {}; kaydet(); ciz(); $("[data-liste-kapat]").focus(); });
  }

  /* ---------- Kısa bildirim ---------- */
  var bildirim = $("[data-bildirim]"), bildirimZaman;
  function bildir(metin) {
    if (!bildirim) return;
    bildirim.innerHTML = '<span></span><button type="button">Listeyi aç</button>';
    bildirim.firstChild.textContent = metin;
    bildirim.querySelector("button").addEventListener("click", function () { bildirim.classList.remove("gorunur"); pencereAc(); });
    bildirim.classList.add("gorunur");
    clearTimeout(bildirimZaman);
    bildirimZaman = setTimeout(function () { bildirim.classList.remove("gorunur"); }, 3400);
  }

  /* ---------- Depo şu an açık mı? (ray + iletişim sayfası) ---------- */
  var simdi = new Date(), gun = simdi.getDay(), saat = simdi.getHours() + simdi.getMinutes() / 60;
  var acik = (gun >= 1 && gun <= 5 && saat >= 8 && saat < 18) || (gun === 6 && saat >= 8 && saat < 13);
  $$("[data-acik-durum]").forEach(function (d) {
    d.textContent = acik ? "Depo şu an açık" : "Depo şu an kapalı";
    d.classList.toggle("acik", acik);
  });
  $$('.saatler tr[data-gun="' + gun + '"]').forEach(function (tr) { tr.classList.add("bugun"); });

  /* =========================================================
     ÜRÜNLER SAYFASI
     ========================================================= */
  $$(".urun-satir").forEach(function (k) {
      var girdi = $(".adet input", k), ekle = $(".ekle", k), eski = ekle.innerHTML, zaman;
      $$(".adet button", k).forEach(function (b) {
        b.addEventListener("click", function () { girdi.value = sinirla(Number(girdi.value) + Number(b.dataset.adim), 1, 999); });
      });
      girdi.addEventListener("change", function () { girdi.value = sinirla(girdi.value, 1, 999); });
      ekle.addEventListener("click", function () {
        var adet = sinirla(girdi.value, 1, 999), u = URUNLER[k.dataset.id];
        listeyeEkle(k.dataset.id, adet);
        bildir(adet + " " + u.birim + " eklendi: " + u.ad);
        ekle.classList.add("eklendi"); ekle.textContent = "Listede ✓";
        clearTimeout(zaman);
        zaman = setTimeout(function () { ekle.classList.remove("eklendi"); ekle.innerHTML = eski; }, 1500);
      });
  });

  /* =========================================================
     HESAPLA SAYFASI
     ========================================================= */
  function oku(form, ad) { var el = form.elements[ad]; return Math.max(0, Math.min(10000, parseFloat(String(el.value).replace(",", ".")) || 0)); }
  var HESAPLAR = {
    duvar: function (f) {
      var net = Math.max(0, oku(f, "uzunluk") * oku(f, "yukseklik") - oku(f, "bosluk"));
      var ham = Math.ceil(net / (0.6 * 0.25)), miktar = Math.ceil(ham * 1.05);
      return { urun: "gazbeton", miktar: miktar, satirlar: [
        ["Net duvar alanı", sayi(net) + " m²"], ["Blok (m² başına 6,67)", ham + " adet"],
        ["%5 fire", "+" + (miktar - ham) + " adet"], ["Palet karşılığı (80 adet)", sayi(miktar / 80) + " palet"]] };
    },
    sap: function (f) {
      var hacim = oku(f, "alan") * oku(f, "kalinlik") / 100, kg = hacim * 350, miktar = Math.ceil(kg / 50);
      return { urun: "cimento", miktar: miktar, satirlar: [
        ["Şap hacmi", sayi(hacim) + " m³"], ["Çimento (350 kg/m³)", sayi(kg) + " kg"], ["Torba (50 kg)", miktar + " torba"]] };
    },
    su: function (f) {
      var alan = oku(f, "alan"), kg = alan * 3, miktar = Math.ceil(kg / 20);
      return { urun: "su-yalitim", miktar: miktar, satirlar: [
        ["Yalıtılacak alan", sayi(alan) + " m²"], ["Tüketim (2 kat, 3 kg/m²)", sayi(kg) + " kg"], ["Set (20 kg)", miktar + " set"]] };
    },
    isi: function (f) {
      var alan = oku(f, "alan"), fireli = alan * 1.05, miktar = Math.ceil(fireli / 3.6);
      return { urun: "tas-yunu", miktar: miktar, satirlar: [
        ["Kaplanacak alan", sayi(alan) + " m²"], ["%5 kesim payıyla", sayi(fireli) + " m²"], ["Paket (3,6 m²)", miktar + " paket"]] };
    },
    seramik: function (f) {
      var alan = oku(f, "alan"), k = Number(f.querySelector('input[name="ebat"]:checked').value), kg = alan * k * 1.05, miktar = Math.ceil(kg / 25);
      return { urun: "seramik", miktar: miktar, satirlar: [
        ["Döşenecek alan", sayi(alan) + " m²"], ["Tüketim", k + " kg/m²"], ["%5 fireyle", sayi(kg) + " kg"], ["Torba (25 kg)", miktar + " torba"]] };
    }
  };

  $$("form[data-hesap]").forEach(function (form) {
    var hesapla = HESAPLAR[form.dataset.hesap], son;
    function guncelle() {
      son = hesapla(form);
      var u = URUNLER[son.urun], dl = $("[data-satirlar]", form);
      dl.innerHTML = "";
      son.satirlar.forEach(function (s) {
        var d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
        dt.textContent = s[0]; dd.textContent = s[1]; d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
      });
      $("[data-miktar]", form).textContent = son.miktar;
      $("[data-birim]", form).textContent = u.kisa;
      $("[data-tutar]", form).textContent = tl(son.miktar * u.fiyat);
    }
    form.addEventListener("input", guncelle);
    form.addEventListener("submit", function (e) {
      e.preventDefault(); guncelle();
      if (!son.miktar) { var ilk = form.querySelector("input"); ilk.focus(); bildir("Önce ölçüleri girin"); return; }
      listeyeEkle(son.urun, son.miktar);
      bildir(son.miktar + " " + URUNLER[son.urun].birim + " eklendi: " + URUNLER[son.urun].ad);
    });
    guncelle();
  });

  // Sekmeler: ok tuşlarıyla gezilebilir
  var sekmeler = $$('[role="tab"]');
  if (sekmeler.length) {
    function sekmeSec(sekme, odakla) {
      sekmeler.forEach(function (s) {
        var secili = s === sekme;
        s.setAttribute("aria-selected", secili ? "true" : "false");
        s.tabIndex = secili ? 0 : -1;
        document.getElementById(s.getAttribute("aria-controls")).hidden = !secili;
      });
      if (odakla) sekme.focus();
      sekme.scrollIntoView({ block: "nearest", inline: "nearest" });
      history.replaceState(null, "", "?hesap=" + sekme.id.slice(2));
    }
    sekmeler.forEach(function (s, i) {
      s.addEventListener("click", function () { sekmeSec(s, false); });
      s.addEventListener("keydown", function (e) {
        var yeni = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") yeni = sekmeler[(i + 1) % sekmeler.length];
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") yeni = sekmeler[(i - 1 + sekmeler.length) % sekmeler.length];
        else if (e.key === "Home") yeni = sekmeler[0];
        else if (e.key === "End") yeni = sekmeler[sekmeler.length - 1];
        if (yeni) { e.preventDefault(); sekmeSec(yeni, true); }
      });
    });
    var istenen = document.getElementById("t-" + new URLSearchParams(location.search).get("hesap"));
    if (istenen) sekmeSec(istenen, false);
  }

  /* =========================================================
     İLETİŞİM SAYFASI
     ========================================================= */
  function formListesi() {
    var kutu = $("[data-form-liste]"); if (!kutu) return;
    var ids = Object.keys(liste), ul = $("[data-form-kalemler]");
    ul.innerHTML = "";
    ids.forEach(function (id) {
      var li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span");
      a.textContent = liste[id] + " " + URUNLER[id].birim + " · " + URUNLER[id].ad;
      b.textContent = tl(URUNLER[id].fiyat * liste[id]);
      li.appendChild(a); li.appendChild(b); ul.appendChild(li);
    });
    $("[data-form-toplam]").textContent = tl(toplam());
    kutu.hidden = ids.length === 0;
  }

  var form = $("#teklif-formu");
  if (form) {
    var ad = $("#f-ad"), tel = $("#f-tel"), sonuc = $("#form-sonuc");
    function denetle(alan, hataId, gecerli) {
      alan.setAttribute("aria-invalid", gecerli ? "false" : "true");
      if (gecerli) alan.removeAttribute("aria-describedby"); else alan.setAttribute("aria-describedby", hataId);
      $("#" + hataId).hidden = gecerli; return gecerli;
    }
    ad.addEventListener("input", function () { if (ad.getAttribute("aria-invalid") === "true") denetle(ad, "f-ad-hata", ad.value.trim().length >= 2); });
    tel.addEventListener("input", function () { if (tel.getAttribute("aria-invalid") === "true") { var r = tel.value.replace(/\D/g, ""); denetle(tel, "f-tel-hata", r.length >= 10 && r.length <= 12); } });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var rakam = tel.value.replace(/\D/g, "");
      var adTamam = denetle(ad, "f-ad-hata", ad.value.trim().length >= 2);
      var telTamam = denetle(tel, "f-tel-hata", rakam.length >= 10 && rakam.length <= 12);
      if (!adTamam) { ad.focus(); return; }
      if (!telTamam) { tel.focus(); return; }
      var cesit = Object.keys(liste).length;
      sonuc.innerHTML = "<strong></strong><span></span>";
      sonuc.firstChild.textContent = "Teşekkürler " + ad.value.trim() + ", mesajınız alındı. ";
      sonuc.lastChild.textContent = (cesit ? cesit + " çeşit ürün için " : "") + "bugün içinde " + tel.value.trim() + " numarasından size dönüyoruz.";
      sonuc.hidden = false;
      form.reset(); liste = {}; kaydet(); ciz();
      sonuc.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  ciz();
})();
