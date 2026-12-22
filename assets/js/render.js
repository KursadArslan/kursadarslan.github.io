/* İçerik verisini (icerik/site.json) HTML sayfalara çevirir.
   Yönetim paneli "Yayınla" denince bu dosyayı kullanır; tasarımın HTML iskeleti burada, renk ve ölçüler assets/css/site.css içindedir. */
(function (root) {
  'use strict';

  var TURLER = [
    ['uluslararasi-makale', 'Uluslararası makaleler', 'Uluslararası makale'],
    ['uluslararasi-bildiri', 'Uluslararası bildiriler', 'Uluslararası bildiri'],
    ['ulusal-makale', 'Ulusal makaleler', 'Ulusal makale'],
    ['ulusal-bildiri', 'Ulusal bildiriler', 'Ulusal bildiri'],
    ['kitap', 'Kitap ve kitap bölümleri', 'Kitap / kitap bölümü'],
    ['tez', 'Tezler', 'Tez'],
    ['diger', 'Diğer çalışmalar', 'Diğer']
  ];
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var AYRILMIS = ['index', 'yayinlar', 'dersler', '404', 'yonetim', 'assets', 'icerik', 'dosyalar'];

  function e(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dolu(s) { return String(s == null ? '' : s).trim() !== ''; }

  // Yalnızca güvenli bağlantılara izin verir; geçersizse '' döner.
  function url(u) {
    u = String(u == null ? '' : u).trim();
    if (!u) return '';
    if (/^(https?:|mailto:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) || /^\/\//.test(u)) return '';
    if (/^www\./i.test(u)) return 'https://' + u;
    return u;
  }
  function disMi(u) { return /^https?:/i.test(u); }
  function bag(u, ic, sinif) {
    var g = url(u);
    if (!g) return ic;
    return '<a href="' + e(g) + '"' + (sinif ? ' class="' + sinif + '"' : '') + (disMi(g) ? ' target="_blank" rel="noopener"' : '') + '>' + ic + '</a>';
  }

  function satir(s) {
    return e(s)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
        return bag(u.replace(/&amp;/g, '&'), t);
      })
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  }
  // Küçük biçimlendirme: "## Başlık", "- madde", **kalın**, *italik*, [metin](adres)
  function metin(s) {
    return String(s || '').replace(/\r/g, '').split(/\n{2,}/).filter(dolu).map(function (b) {
      var cikti = '', liste = [], para = [];
      function bosalt() {
        if (para.length) { cikti += '<p>' + para.map(satir).join('<br>') + '</p>'; para = []; }
        if (liste.length) { cikti += '<ul>' + liste.map(function (x) { return '<li>' + satir(x) + '</li>'; }).join('') + '</ul>'; liste = []; }
      }
      b.split('\n').forEach(function (l) {
        var m;
        if ((m = l.match(/^(#{1,3})\s+(.*)/))) { bosalt(); cikti += m[1].length < 3 ? '<h2>' + satir(m[2]) + '</h2>' : '<h3>' + satir(m[2]) + '</h3>'; }
        else if ((m = l.match(/^\s*[-•]\s+(.*)/))) { if (para.length) bosalt(); liste.push(m[1]); }
        else if (dolu(l)) { if (liste.length) bosalt(); para.push(l); }
      });
      bosalt();
      return cikti;
    }).join('\n');
  }

  function tarih(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? (+m[3]) + ' ' + AYLAR[+m[2] - 1] + ' ' + m[1] : e(iso);
  }
  function boyut(n) {
    if (!n) return '';
    return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
  }
  function kaynak(m) {
    var u = url(m.url);
    if (/drive\.google\.com\/drive\/folders/.test(u)) return 'Drive klasörü';
    if (/drive\.google\.com/.test(u)) return 'Drive';
    if (/docs\.google\.com\/document/.test(u)) return 'Google Dokümanlar';
    if (/docs\.google\.com\/presentation/.test(u)) return 'Google Slaytlar';
    if (/docs\.google\.com\/spreadsheets/.test(u)) return 'Google E-Tablolar';
    if (/youtu\.?be/.test(u)) return 'Video';
    if (disMi(u)) return u.replace(/^https?:\/\/(www\.)?/i, '').split(/[/?#]/)[0];
    var x = u.match(/\.([a-z0-9]{1,5})$/i);
    return [x ? x[1].toUpperCase() : '', boyut(m.boyut)].filter(Boolean).join(', ');
  }

  function donemSira(d) {
    var m = String(d || '').match(/(\d{4})/);
    return (m ? +m[1] : 0) * 10 + (/yaz/i.test(d) ? 3 : /bahar/i.test(d) ? 2 : 1);
  }
  function dersler(c) {
    return c.dersler.filter(function (d) { return !d.gizli; }).map(function (d, i) { return [d, i]; }).sort(function (a, b) {
      return (b[0].guncel ? 1 : 0) - (a[0].guncel ? 1 : 0) || donemSira(b[0].donem) - donemSira(a[0].donem) || a[1] - b[1];
    }).map(function (x) { return x[0]; });
  }
  function yayinlar(c) {
    return c.yayinlar.filter(function (y) { return !y.gizli; }).map(function (y, i) { return [y, i]; }).sort(function (a, b) {
      return (parseInt(b[0].yil, 10) || 9999) - (parseInt(a[0].yil, 10) || 9999) || a[1] - b[1];
    }).map(function (x) { return x[0]; });
  }
  function materyaller(h) { return (h.materyaller || []).filter(function (m) { return url(m.url) && dolu(m.ad); }); }
  // Materyali ve açıklaması olmayan hafta ziyaretçiye gösterilmez.
  function haftalar(d) {
    return d.haftalar.filter(function (h) { return !h.gizli && (materyaller(h).length || dolu(h.aciklama)); });
  }

  /* ---------- Ortak iskelet ---------- */
  function sayfa(c, o) {
    var p = c.profil, tamAd = [p.unvan, p.ad].filter(dolu).join(' ');
    var menu = [['dersler.html', 'Dersler'], ['yayinlar.html', 'Yayınlar']]
      .concat(c.sayfalar.filter(function (s) { return !s.gizli && s.menude; }).map(function (s) { return [s.slug + '.html', s.baslik]; }))
      .concat([['index.html#iletisim', 'İletişim']]);
    var baslik = o.baslik ? o.baslik + ' | ' + p.ad : tamAd + ' | ' + p.kurum;
    var adres = (c.site.adres || '').replace(/\/+$/, '');
    // 404 sayfası her derinlikte açılabildiği için kök adresleri kullanır.
    var k = o.kok || '';
    return '<!DOCTYPE html>\n<html lang="tr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + e(baslik) + '</title>\n' +
      '<meta name="description" content="' + e(o.ozet || '') + '">\n' +
      (o.dosya === '404.html' ? '<meta name="robots" content="noindex">\n' :
        '<link rel="canonical" href="' + e(adres + '/' + (o.dosya === 'index.html' ? '' : o.dosya)) + '">\n' +
        '<meta property="og:title" content="' + e(baslik) + '">\n<meta property="og:type" content="website">\n<meta property="og:locale" content="tr_TR">\n') +
      '<link rel="icon" href="' + k + 'ka_icon.ico">\n<link rel="stylesheet" href="' + k + 'assets/css/site.css">\n<script src="' + k + 'assets/js/site.js" defer></script>\n' +
      (o.ek || '') + '</head>\n<body>\n<a class="atla" href="#icerik">İçeriğe geç</a>\n' +
      '<header class="ust"><div class="sar">\n<a class="marka" href="' + k + 'index.html">' + e(p.ad) + '</a>\n<nav aria-label="Ana menü">' +
      menu.map(function (m) { return '<a href="' + e(k + m[0]) + '"' + (m[0] === o.dosya || m[0] === o.menu ? ' aria-current="page"' : '') + '>' + e(m[1]) + '</a>'; }).join('') +
      '</nav>\n</div></header>\n<main id="icerik">\n' + o.govde + '\n</main>\n' +
      '<footer class="alt"><div class="sar"><p>© ' + new Date(c.guncelleme || Date.now()).getFullYear() + ' ' + e(p.ad) + '. Tüm hakları saklıdır.</p><p>Son güncelleme: ' + tarih(c.guncelleme) + '</p></div></footer>\n</body>\n</html>\n';
  }

  /* ---------- Parçalar ---------- */
  function dersSatirlari(liste) {
    return '<ul class="dersler">' + liste.map(function (d) {
      var n = haftalar(d).reduce(function (t, h) { return t + materyaller(h).length; }, 0);
      return '<li><a href="' + e(d.slug) + '.html"><span class="ad">' + e(d.ad) + '</span><span class="kod">' + e(d.kod) + '</span>' +
        '<span class="donem">' + e(d.donem) + (d.guncel ? ' <em>Bu dönem</em>' : '') + '</span><span class="adet">' + (n ? n + ' materyal' : 'Materyal yok') + '</span></a></li>';
    }).join('\n') + '</ul>';
  }
  function yayinAdres(y) { return dolu(y.doi) ? 'https://doi.org/' + String(y.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim() : y.url; }
  function kunye(y) {
    var v = dolu(y.cilt) ? y.cilt + (dolu(y.sayi) ? '(' + y.sayi + ')' : '') : '';
    return '<cite>' + e(y.yer) + '</cite>' + [v, y.sayfa, y.yil].filter(dolu).map(function (x) { return ', ' + e(x); }).join('');
  }
  function yazarlar(c, y) {
    var ad = e(c.profil.ad);
    return e(y.yazarlar).split(ad).join('<strong>' + ad + '</strong>');
  }
  function bibtex(y) {
    var yz = String(y.yazarlar || '').split(/\s*,\s*/).filter(dolu);
    var harf = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u' };
    var soyad = (yz[0] || 'yayin').split(/\s+/).pop().toLocaleLowerCase('tr').replace(/[çğıöşü]/g, function (x) { return harf[x]; }).replace(/[^a-z]/g, '');
    var cins = String(y.tur || '').split('-').pop();
    var tur = { makale: 'article', bildiri: 'inproceedings', kitap: 'book', tez: 'thesis' }[cins] || 'misc';
    var yer = { makale: 'journal', bildiri: 'booktitle', kitap: 'publisher', tez: 'school' }[cins] || 'howpublished';
    var a = [['title', '{' + y.baslik + '}'], ['author', yz.join(' and ')], [yer, y.yer], ['year', y.yil], ['volume', y.cilt], ['number', y.sayi], ['pages', String(y.sayfa || '').replace(/[-–]+/, '--')], ['doi', y.doi], ['url', dolu(y.doi) ? '' : y.url]];
    return '@' + tur + '{' + soyad + (y.yil || '') + ',\n' + a.filter(function (x) { return dolu(x[1]); }).map(function (x) { return '  ' + x[0] + ' = {' + x[1] + '}'; }).join(',\n') + '\n}';
  }
  function yayin(c, y, uzun) {
    return '<li' + (uzun ? ' id="' + e(y.id) + '"' : '') + '><span class="yil">' + e(y.yil) + '</span><div>' +
      '<h3' + (y.dil && y.dil !== 'tr' ? ' lang="' + e(y.dil) + '"' : '') + '>' + bag(yayinAdres(y), e(y.baslik)) + '</h3>' +
      (dolu(y.yazarlar) ? '<p class="yazar">' + yazarlar(c, y) + '</p>' : '') +
      '<p class="kunye">' + kunye(y) + (dolu(y.indeks) ? ' <span class="indeks">' + e(y.indeks) + '</span>' : '') + (uzun ? '' : ' <span class="indeks">' + (/bildiri$/.test(y.tur) ? 'Bildiri' : 'Makale') + '</span>') + '</p>' +
      (uzun ? (dolu(y.ozet) ? '<details><summary>Özet</summary><p' + (y.dil && y.dil !== 'tr' ? ' lang="' + e(y.dil) + '"' : '') + '>' + e(y.ozet) + '</p></details>' : '') +
        '<details class="bib"><summary>BibTeX</summary><pre>' + e(bibtex(y)) + '</pre></details>' : '') + '</div></li>';
  }
  function eposta(x) { return '<span class="eposta">' + e(x) + '</span>'; }

  /* ---------- Sayfalar ---------- */
  function anaSayfa(c) {
    var p = c.profil, ds = dersler(c), ys = yayinlar(c);
    var du = c.duyurular.filter(function (d) { return !d.gizli && dolu(d.metin); }).sort(function (a, b) { return a.tarih < b.tarih ? 1 : a.tarih > b.tarih ? -1 : 0; });
    var foto = url(p.foto);
    var govde = '<section class="giris' + (foto ? ' fotolu' : '') + '" id="hakkinda"><div class="sar">\n<div><h1>' + e(p.ad) + '</h1>\n' +
      '<p class="gorev">' + e(p.gorev) + '<br><span>' + e(p.kurum) + '</span><br><span>' + e(p.birim) + '</span></p>\n' +
      (dolu(p.tanitim) ? '<div class="tanitim">' + metin(p.tanitim) + '</div>\n' : '') +
      (p.alanlar.length ? '<dl class="alanlar"><dt>Araştırma alanları</dt><dd><ul>' + p.alanlar.filter(dolu).map(function (a) { return '<li>' + e(a) + '</li>'; }).join('') + '</ul></dd></dl>' : '') +
      '</div>\n' + (foto ? '<img src="' + e(foto) + '" alt="' + e(p.ad) + '" width="280" height="340">' : '') + '</div></section>\n';
    govde += '<section class="iletisim" id="iletisim"><div class="sar"><h2>İletişim</h2>\n<div class="iki"><dl>' +
      (p.epostalar.filter(dolu).length ? '<dt>E-posta</dt><dd>' + p.epostalar.filter(dolu).map(eposta).join('<br>') + '</dd>' : '') +
      (dolu(p.ofis) ? '<dt>Ofis</dt><dd>' + e(p.ofis) + '</dd>' : '') + '</dl>\n' +
      '<div><h3>Akademik profiller</h3><ul class="profiller">' + p.baglantilar.filter(function (b) { return url(b.url) && dolu(b.ad); }).map(function (b) { return '<li>' + bag(b.url, e(b.ad)) + '</li>'; }).join('') + '</ul></div></div></div></section>\n';
    govde += '<section class="duyurular" id="duyurular"><div class="sar"><h2>Güncel duyurular</h2>' + (du.length ? '<ul>' + du.slice(0, 5).map(function (d) {
      return '<li><time datetime="' + e(d.tarih) + '">' + tarih(d.tarih) + '</time><p>' + (url(d.url) ? bag(d.url, e(d.metin)) : satir(d.metin)) + '</p></li>';
    }).join('') + '</ul>' : '<p class="bos">Şu anda güncel bir duyuru yok.</p>') + '</div></section>\n';
    // Ana sayfada makale ve bildiriler tek listede; ayrıntı sayfasında türlerine göre ayrılır.
    var mb = ys.filter(function (y) { return /(makale|bildiri)$/.test(y.tur); });
    if (mb.length) govde += '<section id="yayinlar"><div class="sar"><div class="bas"><h2>Yayınlar</h2><a href="yayinlar.html">Türüne göre tüm yayınlar ve özetler</a></div>\n<ol class="yayinlar">' + mb.slice(0, 10).map(function (y) { return yayin(c, y, false); }).join('\n') + '</ol></div></section>\n';
    if (ds.length) govde += '<section id="dersler"><div class="sar"><div class="bas"><h2>Uygulama dersleri</h2>' + (ds.length > 4 ? '<a href="dersler.html">Tüm dersler</a>' : '') + '</div>\n' + dersSatirlari(ds.slice(0, 4)) + '</div></section>\n';
    if (c.egitim.length) govde += '<section id="egitim"><div class="sar"><h2>Eğitim</h2>\n<ul class="egitim">' + c.egitim.map(function (x) {
      return '<li><span class="yil">' + e(x.baslangic) + '–' + (dolu(x.bitis) ? e(x.bitis) : 'devam ediyor') + '</span><div><h3>' + e(x.derece) + ', ' + e(x.kurum) + '</h3>' +
        (dolu(x.birim) ? '<p>' + e(x.birim) + '</p>' : '') + (dolu(x.danisman) ? '<p class="soluk">Danışman: ' + e(x.danisman) + '</p>' : '') + '</div></li>';
    }).join('\n') + '</ul></div></section>\n';
    var ld = { '@context': 'https://schema.org', '@type': 'Person', name: p.ad, jobTitle: p.gorev, worksFor: { '@type': 'CollegeOrUniversity', name: p.kurum }, url: c.site.adres, knowsAbout: p.alanlar, sameAs: p.baglantilar.map(function (b) { return url(b.url); }).filter(Boolean) };
    return sayfa(c, {
      dosya: 'index.html', govde: govde,
      ozet: p.ad + ', ' + p.gorev + ', ' + p.kurum + '. Araştırma alanları: ' + p.alanlar.join(', ') + '.',
      ek: '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>\n'
    });
  }
  function derslerSayfasi(c) {
    var ds = dersler(c);
    return sayfa(c, {
      dosya: 'dersler.html', baslik: 'Dersler', ozet: c.profil.ad + ' tarafından yürütülen uygulama dersleri ve ders materyalleri.',
      govde: '<div class="sar sayfa"><h1>Uygulama dersleri</h1>\n' + (ds.length ? dersSatirlari(ds) : '<p>Henüz ders eklenmedi.</p>') + '</div>'
    });
  }
  function dersSayfasi(c, d) {
    var hs = haftalar(d), du = d.duyurular.filter(function (x) { return dolu(x.metin); });
    var g = '<div class="sar sayfa ders">\n<p class="yol"><a href="dersler.html">Dersler</a></p>\n<h1>' + e(d.ad) + '</h1>\n' +
      '<p class="alt-baslik">' + [d.kod, d.tur, dolu(d.donem) ? d.donem + ' dönemi' : ''].filter(dolu).map(e).join(', ') + '</p>\n' +
      (dolu(d.aciklama) ? '<div class="tanitim">' + metin(d.aciklama) + '</div>\n' : '') +
      (du.length ? '<section class="ders-duyuru"><h2>Duyurular</h2><ul>' + du.map(function (x) { return '<li>' + (url(x.url) ? bag(x.url, e(x.metin)) : satir(x.metin)) + '</li>'; }).join('') + '</ul></section>\n' : '') +
      '<section class="materyaller"><h2>Ders materyalleri</h2>\n' + (hs.length ? '<ol>' + hs.map(function (h) {
        var ms = materyaller(h);
        return '<li><h3>' + e(h.baslik) + '</h3><div>' + (dolu(h.aciklama) ? metin(h.aciklama) : '') +
          (ms.length ? '<ul>' + ms.map(function (m) { return '<li>' + bag(m.url, '<span>' + e(m.ad) + '</span><small>' + e(kaynak(m)) + '</small>') + '</li>'; }).join('') + '</ul>' : '') + '</div></li>';
      }).join('\n') + '</ol>' : '<p class="bos">Bu dersin materyalleri henüz yüklenmedi.</p>') + '</section>\n</div>';
    return sayfa(c, { dosya: d.slug + '.html', menu: 'dersler.html', baslik: d.ad, ozet: d.kod + ' ' + d.ad + ', ' + d.donem + ' dönemi ders materyalleri.', govde: g });
  }
  function yayinSayfasi(c) {
    var ys = yayinlar(c);
    return sayfa(c, {
      dosya: 'yayinlar.html', baslik: 'Yayınlar', ozet: c.profil.ad + ' tarafından yazılan makaleler, bildiriler ve tezler.',
      govde: '<div class="sar sayfa"><h1>Yayınlar</h1>\n' + TURLER.map(function (t) {
        var l = ys.filter(function (y) { return (y.tur || 'diger') === t[0]; });
        return l.length ? '<section class="tur"><h2>' + t[1] + '</h2><ol class="yayinlar">' + l.map(function (y) { return yayin(c, y, true); }).join('\n') + '</ol></section>' : '';
      }).filter(Boolean).join('\n') + '</div>'
    });
  }
  function ekSayfa(c, s) {
    return sayfa(c, { dosya: s.slug + '.html', baslik: s.baslik, ozet: s.baslik + ', ' + c.profil.ad, govde: '<div class="sar sayfa"><h1>' + e(s.baslik) + '</h1>\n<div class="serbest">' + metin(s.metin) + '</div></div>' });
  }

  // Sitedeki bütün dosyaları { "yol": "içerik" } biçiminde üretir.
  function uret(c) {
    var o = { 'index.html': anaSayfa(c), 'dersler.html': derslerSayfasi(c), 'yayinlar.html': yayinSayfasi(c) };
    c.dersler.forEach(function (d) { if (!d.gizli && slugGecerli(d.slug)) o[d.slug + '.html'] = dersSayfasi(c, d); });
    c.sayfalar.forEach(function (s) { if (!s.gizli && slugGecerli(s.slug)) o[s.slug + '.html'] = ekSayfa(c, s); });
    var adres = (c.site.adres || '').replace(/\/+$/, '');
    o['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + Object.keys(o).map(function (k) {
      return '<url><loc>' + e(adres + '/' + (k === 'index.html' ? '' : k)) + '</loc></url>';
    }).join('\n') + '\n</urlset>\n';
    o['404.html'] = sayfa(c, { dosya: '404.html', kok: '/', baslik: 'Sayfa bulunamadı', govde: '<div class="sar sayfa"><h1>Sayfa bulunamadı</h1><p>Aradığınız sayfa taşınmış veya kaldırılmış olabilir. <a href="/dersler.html">Derslere</a> ya da <a href="/index.html">ana sayfaya</a> gidebilirsiniz.</p></div>' });
    return o;
  }
  function slugGecerli(s) { return /^[a-z0-9][a-z0-9-]*$/.test(s || '') && AYRILMIS.indexOf(s) < 0; }
  function slug(s) {
    var h = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
    return String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, function (x) { return h[x]; }).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  root.Site = { uret: uret, url: url, slug: slug, slugGecerli: slugGecerli, kaynak: kaynak, boyut: boyut, tarih: tarih, dolu: dolu, haftalar: haftalar, materyaller: materyaller, dersler: dersler, TURLER: TURLER };
  if (typeof module !== 'undefined') module.exports = root.Site;
})(typeof window !== 'undefined' ? window : globalThis);
