/* İçerik verisini (icerik/site.json) HTML sayfalara çevirir.
   Varsayılan dil İngilizcedir (vy.html); Türkçe sayfalar tr/ klasöründedir (tr/vy.html).
   Metinlerin İngilizcesi aynı kayıttaki "..._en" alanındadır; boşsa Türkçesi gösterilir.
   Yönetim paneli "Yayınla" denince bu dosyayı kullanır; tasarımın HTML iskeleti burada, renk ve ölçüler assets/css/site.css içindedir. */
(function (root) {
  'use strict';

  var TURLER = [
    ['uluslararasi-makale', 'Uluslararası makaleler', 'Uluslararası makale', 'International journal articles'],
    ['uluslararasi-bildiri', 'Uluslararası bildiriler', 'Uluslararası bildiri', 'International conference papers'],
    ['ulusal-makale', 'Ulusal makaleler', 'Ulusal makale', 'National journal articles'],
    ['ulusal-bildiri', 'Ulusal bildiriler', 'Ulusal bildiri', 'National conference papers'],
    ['kitap', 'Kitap ve kitap bölümleri', 'Kitap / kitap bölümü', 'Books and book chapters'],
    ['tez', 'Tezler', 'Tez', 'Theses'],
    ['diger', 'Diğer çalışmalar', 'Diğer', 'Other work']
  ];
  var AYRILMIS = ['index', 'yayinlar', 'dersler', '404', 'yonetim', 'assets', 'icerik', 'dosyalar', 'tr'];

  /* ---------- Diller ---------- */
  var M = {
    tr: {
      aylar: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
      ana: 'Anasayfa', dersler: 'Dersler', yayinlar: 'Yayınlar', iletisim: 'İletişim', menu: 'Ana menü', atla: 'İçeriğe geç', otekiDil: 'English', hak: 'Tüm hakları saklıdır.',
      alanlar: 'Araştırma alanları', eposta: 'E-posta', telefon: 'Telefon', ofis: 'Ofis', profiller: 'Akademik profiller',
      duyurular: 'Güncel duyurular', duyuruYok: 'Şu anda güncel bir duyuru yok.', tumYayin: 'Türüne göre tüm yayınlar ve özetler',
      uygulama: 'Uygulama dersleri', tumDers: 'Tüm dersler', egitim: 'Eğitim', suruyor: 'devam ediyor', danisman: 'Danışman', buDonem: 'Bu dönem',
      materyal: function (n) { return n + ' materyal'; }, materyalYok: 'Materyal yok', dersYok: 'Henüz ders eklenmedi.',
      dersDuyuru: 'Duyurular', materyaller: 'Ders materyalleri', materyalBos: 'Bu dersin materyalleri henüz yüklenmedi.', donem: function (d) { return d + ' dönemi'; },
      makale: 'Makale', bildiri: 'Bildiri', ozet: 'Özet', yayinGit: 'Yayına git',
      klasor: 'Drive klasörü', dokuman: 'Google Dokümanlar', slayt: 'Google Slaytlar', tablo: 'Google E-Tablolar',
      dersOzet: function (a) { return a + ' tarafından yürütülen uygulama dersleri ve ders materyalleri.'; }, yayinOzet: function (a) { return a + ' tarafından yazılan makaleler, bildiriler ve tezler.'; }
    },
    en: {
      aylar: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      ana: 'Home', dersler: 'Courses', yayinlar: 'Publications', iletisim: 'Contact', menu: 'Main menu', atla: 'Skip to content', otekiDil: 'Türkçe', hak: 'All rights reserved.',
      alanlar: 'Research interests', eposta: 'Email', telefon: 'Phone', ofis: 'Office', profiller: 'Academic profiles',
      duyurular: 'Announcements', duyuruYok: 'There are no current announcements.', tumYayin: 'All publications by type, with abstracts',
      uygulama: 'Lab courses', tumDers: 'All courses', egitim: 'Education', suruyor: 'present', danisman: 'Advisor', buDonem: 'This term',
      materyal: function (n) { return n + (n === 1 ? ' resource' : ' resources'); }, materyalYok: 'No resources', dersYok: 'No courses yet.',
      dersDuyuru: 'Announcements', materyaller: 'Course materials', materyalBos: 'The materials for this course have not been uploaded yet.', donem: function (d) { return d; },
      makale: 'Article', bildiri: 'Conference paper', ozet: 'Abstract', yayinGit: 'View publication',
      klasor: 'Drive folder', dokuman: 'Google Docs', slayt: 'Google Slides', tablo: 'Google Sheets',
      dersOzet: function (a) { return 'Lab courses taught by ' + a + ', with course materials.'; }, yayinOzet: function (a) { return 'Journal articles, conference papers and theses by ' + a + '.'; }
    }
  };
  var D = 'tr', K = '';   // çizilen sayfanın dili ve site köküne göreli yolu
  function t(k) { return M[D][k]; }
  // Sık geçen kalıpların İngilizcesi; panelde ayrıca yazılmasına gerek kalmaz.
  function oto(s) {
    return String(s == null ? '' : s).replace(/\bGüz\b/, 'Fall').replace(/\bBahar\b/, 'Spring').replace(/\bYaz$/, 'Summer')
      .replace(/^Hafta (?=\d)/, 'Week ').replace(/^Uygulama (?=\d)/, 'Lab ').replace(/^Laboratuvar dersi$/i, 'Lab course');
  }
  function cev(o, k) { return D === 'en' ? (dolu(o[k + '_en']) ? o[k + '_en'] : oto(o[k])) : o[k]; }
  function alanlari(p) { return (D === 'en' && (p.alanlar_en || []).length ? p.alanlar_en : p.alanlar).filter(dolu); }

  /* ---------- Simgeler (24x24, çizgi) ---------- */
  var SIMGE = {
    posta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    telefon: '<path d="M5 3.5h3.6l1.7 4.4-2.2 1.6a12.5 12.5 0 0 0 6.4 6.4l1.6-2.2 4.4 1.7V19a2 2 0 0 1-2.2 2C10.200 20.300 3.700 13.800 3 5.700A2 2 0 0 1 5 3.500Z"/>',
    konum: '<path d="M12 21.500S5 15.200 5 10a7 7 0 0 1 14 0c0 5.200-7 11.500-7 11.500Z"/><circle cx="12" cy="10" r="2.500"/>',
    profil: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.800-4 3.700-6 7.500-6s6.700 2 7.500 6"/>',
    duyuru: '<path d="M4 10v4h3l9 4.500v-13L7 10H4Z"/><path d="M8 14.200 9.500 20H12M19 9.500a4 4 0 0 1 0 5"/>',
    yayin: '<path d="M6 3h8l5 5v13H6V3Z"/><path d="M14 3v5h5M9 13h7M9 16.500h7"/>',
    ders: '<path d="M12 6.500C10 5 7 4.500 3 4.500v14c4 0 7 .500 9 2 2-1.500 5-2 9-2v-14c-4 0-7 .500-9 2Z"/><path d="M12 6.500v14"/>',
    egitim: '<path d="M12 4.500 1.500 9.500 12 14.500l10.500-5L12 4.500Z"/><path d="M6 12v5c1.700 1.600 3.700 2.300 6 2.300s4.300-.700 6-2.300v-5M22.500 9.500V15"/>',
    dil: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.700 2.700 4 5.700 4 9s-1.300 6.300-4 9c-2.700-2.700-4-5.700-4-9s1.300-6.300 4-9Z"/>',
    klasor: '<path d="M3 6h6l2 2.500h10V19H3V6Z"/>',
    dosya: '<path d="M6 3h8l5 5v13H6V3Z"/><path d="M14 3v5h5"/>',
    dis: '<path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"/>',
    ileri: '<path d="m9 5 7 7-7 7"/>'
  };
  function ik(ad) { return '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + SIMGE[ad] + '</svg>'; }
  // Akademik profillerin sitede zaten bulunan logoları
  var LOGO = [[/yok\.gov\.tr/, 'yok.png'], [/webofscience|publons/, 'wos.png'], [/scopus\.com/, 'scopus.png'], [/scholar\.google/, 'sc.svg'], [/researchgate/, 'rg.png'], [/dergipark/, 'dp.png'], [/bandirma\.edu\.tr/, 'logo_tr.png'], [/github\.com/, 'github.png'], [/orcid\.org/, 'orcid.png'], [/linkedin/, 'linkedin.png'], [/academia\.edu/, 'academia.png']];
  function logo(u) {
    var l = LOGO.filter(function (x) { return x[0].test(u); })[0];
    return '<span class="logo">' + (l ? '<img src="' + K + 'assets/img/' + l[1] + '" alt="" loading="lazy">' : ik('dis')) + '</span>';
  }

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
    if (/^(dosyalar|assets)\//.test(g)) g = K + g;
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
    return m ? (+m[3]) + ' ' + t('aylar')[+m[2] - 1] + ' ' + m[1] : e(iso);
  }
  function boyut(n) {
    if (!n) return '';
    return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1).replace('.', D === 'tr' ? ',' : '.') + ' MB';
  }
  function kaynak(m) {
    var u = url(m.url);
    if (/drive\.google\.com\/drive\/folders/.test(u)) return t('klasor');
    if (/drive\.google\.com/.test(u)) return 'Drive';
    if (/docs\.google\.com\/document/.test(u)) return t('dokuman');
    if (/docs\.google\.com\/presentation/.test(u)) return t('slayt');
    if (/docs\.google\.com\/spreadsheets/.test(u)) return t('tablo');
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
    var p = c.profil, tamAd = [cev(p, 'unvan'), p.ad].filter(dolu).join(' ');
    var menu = [['index.html', t('ana')], ['dersler.html', t('dersler')], ['yayinlar.html', t('yayinlar')]]
      .concat(c.sayfalar.filter(function (s) { return !s.gizli && s.menude; }).map(function (s) { return [s.slug + '.html', cev(s, 'baslik')]; }))
      .concat([['index.html#iletisim', t('iletisim')]]);
    var baslik = o.baslik ? o.baslik + ' | ' + p.ad : tamAd + ' | ' + cev(p, 'kurum');
    var adres = (c.site.adres || '').replace(/\/+$/, ''), son = o.dosya === 'index.html' ? '' : o.dosya;
    var hata = o.dosya === '404.html', k = hata ? '/' : K, ic = hata ? '/' : '';   // 404 her derinlikte açılabilir
    var oteki = hata ? '/tr/index.html' : D === 'en' ? 'tr/' + o.dosya : '../' + o.dosya, od = D === 'en' ? 'tr' : 'en';
    return '<!DOCTYPE html>\n<html lang="' + D + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + e(baslik) + '</title>\n' +
      '<meta name="description" content="' + e(o.ozet || '') + '">\n' +
      (hata ? '<meta name="robots" content="noindex">\n' :
        '<link rel="canonical" href="' + e(adres + (D === 'tr' ? '/tr/' : '/') + son) + '">\n' +
        '<link rel="alternate" hreflang="en" href="' + e(adres + '/' + son) + '">\n<link rel="alternate" hreflang="tr" href="' + e(adres + '/tr/' + son) + '">\n<link rel="alternate" hreflang="x-default" href="' + e(adres + '/' + son) + '">\n' +
        '<meta property="og:title" content="' + e(baslik) + '">\n<meta property="og:type" content="website">\n<meta property="og:locale" content="' + (D === 'tr' ? 'tr_TR' : 'en_US') + '">\n') +
      '<meta name="theme-color" content="#0b2f63">\n<link rel="icon" href="' + k + 'ka_icon.ico">\n<link rel="stylesheet" href="' + k + 'assets/css/site.css">\n<script src="' + k + 'assets/js/site.js" defer></script>\n' +
      (o.ek || '') + '</head>\n<body>\n<a class="atla" href="#icerik">' + t('atla') + '</a>\n' +
      '<header class="ust"><div class="sar">\n<nav aria-label="' + t('menu') + '">' +
      menu.map(function (m) { return '<a href="' + e(ic + m[0]) + '"' + (m[0] === o.dosya || m[0] === o.menu ? ' aria-current="page"' : '') + '>' + e(m[1]) + '</a>'; }).join('') +
      '</nav>\n<a class="dil" href="' + e(oteki) + '" hreflang="' + od + '" lang="' + od + '">' + ik('dil') + t('otekiDil') + '</a>\n</div></header>\n<main id="icerik">\n' + o.govde + '\n</main>\n' +
      '<footer class="alt"><div class="sar"><p>© ' + new Date(c.guncelleme || Date.now()).getFullYear() + ' ' + e(p.ad) + '. ' + t('hak') + '</p></div></footer>\n</body>\n</html>\n';
  }
  function icBaslik(b, alt, yol) {
    return '<div class="ic-bas"><div class="sar">' + (yol ? '<p class="yol"><a href="' + yol[0] + '">' + e(yol[1]) + '</a></p>' : '') + '<h1>' + e(b) + '</h1>' + (alt ? '<p class="alt-baslik">' + alt + '</p>' : '') + '</div></div>\n';
  }
  function bas(simge, b, ek) { return '<div class="bas"><h2>' + ik(simge) + b + '</h2>' + (ek || '') + '</div>\n'; }
  function devam(u, b) { return '<a class="devam" href="' + u + '">' + b + ik('ileri') + '</a>'; }

  /* ---------- Parçalar ---------- */
  function dersSatirlari(liste) {
    return '<ul class="dersler">' + liste.map(function (d) {
      var n = haftalar(d).reduce(function (x, h) { return x + materyaller(h).length; }, 0);
      return '<li><a href="' + e(d.slug) + '.html"><span class="kod">' + e(d.kod) + (d.guncel ? ' <em>' + t('buDonem') + '</em>' : '') + '</span><span class="ad">' + e(cev(d, 'ad')) + '</span>' +
        '<span class="donem">' + e(cev(d, 'donem')) + '</span><span class="adet">' + (n ? t('materyal')(n) : t('materyalYok')) + '</span></a></li>';
    }).join('\n') + '</ul>';
  }
  function yayinAdres(y) { return dolu(y.doi) ? 'https://doi.org/' + String(y.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim() : y.url; }
  function kunye(y) {
    var v = dolu(y.cilt) ? y.cilt + (dolu(y.sayi) ? '(' + y.sayi + ')' : '') : '';
    return '<cite>' + e(cev(y, 'yer')) + '</cite>' + [v, y.sayfa, y.yil].filter(dolu).map(function (x) { return ', ' + e(x); }).join('');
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
    // Başlık yayının kendi dilinde kalır; İngilizce sayfada varsa İngilizce başlık öne geçer.
    var en = D === 'en' && dolu(y.baslik_en), dil = en ? 'en' : (y.dil || 'tr'), oz = D === 'en' && dolu(y.ozet_en), ozDil = oz ? 'en' : (y.dil || 'tr');
    function lg(x) { return x !== D ? ' lang="' + e(x) + '"' : ''; }
    var adr = url(yayinAdres(y));
    return '<li' + (uzun ? ' id="' + e(y.id) + '"' : '') + '><span class="yil">' + e(y.yil) + '</span><div>' +
      '<h3' + lg(dil) + '>' + bag(adr, e(en ? y.baslik_en : y.baslik)) + '</h3>' +
      (dolu(y.yazarlar) ? '<p class="yazar">' + yazarlar(c, y) + '</p>' : '') +
      '<p class="kunye">' + kunye(y) + '</p><p class="etiketler">' + (uzun || !/(makale|bildiri)$/.test(y.tur) ? '' : '<span class="etiket">' + (/bildiri$/.test(y.tur) ? t('bildiri') : t('makale')) + '</span>') +
      (dolu(y.indeks) ? '<span class="etiket cizgili">' + e(y.indeks) + '</span>' : '') + '</p>' +
      (uzun ? '<div class="eylem">' + (dolu(y.ozet) || oz ? '<details><summary>' + t('ozet') + '</summary><p' + lg(ozDil) + '>' + e(oz ? y.ozet_en : y.ozet) + '</p></details>' : '') +
        '<details class="bib"><summary>BibTeX</summary><pre>' + e(bibtex(y)) + '</pre></details>' + (adr ? bag(adr, (dolu(y.doi) ? 'DOI' : t('yayinGit')) + ik('dis'), 'git') : '') + '</div>' : '') + '</div></li>';
  }
  function eposta(x) { return '<span class="eposta">' + e(x) + '</span>'; }
  function telefon(x) {
    var n = String(x).replace(/\D/g, '').replace(/^(0090|90|0)(?=\d{10}$)/, '');
    if (n.length !== 10) return e(x);
    return '<a href="tel:+90' + n + '">' + (D === 'tr' ? '0' : '+90') + ' ' + n.slice(0, 3) + ' ' + n.slice(3, 6) + ' ' + n.slice(6) + '</a>';
  }

  /* Giriş alanındaki çizim: gözlenen bir zaman serisi, kesik çizgiyle tahmini ve güven aralığı (araştırma konusu). */
  var CIZIM = (function () {
    var n = 46, kes = 31, yol = '', tah = '', ust = [], alt = [];
    function y(i) { return 150 - i * 1.15 - 46 * Math.sin(i * .52) * (.75 + .25 * Math.sin(i * .13)) - (i < kes ? 9 * Math.sin(i * 2.7) + 6 * Math.sin(i * 4.1) : 0); }
    for (var i = 0; i <= n; i++) {
      var x = (i * 11).toFixed(0), v = y(i);
      if (i <= kes) yol += (i ? 'L' : 'M') + x + ' ' + v.toFixed(1);
      if (i >= kes) { var g = (i - kes) * 2.6; if (i === kes) v = y(kes); tah += (i === kes ? 'M' : 'L') + x + ' ' + v.toFixed(1); ust.push(x + ' ' + (v - g).toFixed(1)); alt.unshift(x + ' ' + (v + g).toFixed(1)); }
    }
    return '<svg class="cizim" viewBox="0 0 506 240" aria-hidden="true" focusable="false"><path class="izgara" d="M0 40H506M0 90H506M0 140H506M0 190H506"/><path class="bant" d="M' + ust.concat(alt).join('L') + 'Z"/><path class="simdi" d="M341 14V226"/><path class="gozlem" d="' + yol + '"/><path class="tahmin" d="' + tah + '"/></svg>';
  })();

  /* ---------- Sayfalar ---------- */
  function anaSayfa(c) {
    var p = c.profil, ds = dersler(c), ys = yayinlar(c), al = alanlari(p);
    var du = c.duyurular.filter(function (d) { return !d.gizli && dolu(d.metin); }).sort(function (a, b) { return a.tarih < b.tarih ? 1 : a.tarih > b.tarih ? -1 : 0; });
    var foto = url(p.foto), ep = p.epostalar.filter(dolu);
    var govde = '<section class="giris" id="hakkinda"><div class="sar">\n<div><h1>' + e(p.ad) + '</h1>\n' +
      '<p class="gorev">' + e(cev(p, 'gorev')) + '</p><p class="kurum">' + e(cev(p, 'kurum')) + '<br>' + e(cev(p, 'birim')) + '</p>\n' +
      (dolu(p.tanitim) ? '<div class="tanitim">' + metin(cev(p, 'tanitim')) + '</div>\n' : '') +
      (al.length ? '<h2 class="gz">' + t('alanlar') + '</h2><ul class="alanlar">' + al.map(function (a) { return '<li>' + e(a) + '</li>'; }).join('') + '</ul>' : '') +
      '</div>\n' + (foto ? '<img src="' + e(/^https?:/.test(foto) ? foto : K + foto) + '" alt="' + e(p.ad) + '" width="280" height="336">' : CIZIM) + '</div></section>\n';
    function kart(simge, ad, ic) { return '<li><span class="yuvar">' + ik(simge) + '</span><div><h3>' + ad + '</h3><p>' + ic + '</p></div></li>'; }
    govde += '<section class="iletisim" id="iletisim"><div class="sar"><h2 class="gz">' + t('iletisim') + '</h2>\n<ul class="kartlar">' +
      (ep.length ? kart('posta', t('eposta'), ep.map(eposta).join('<br>')) : '') + (dolu(p.telefon) ? kart('telefon', t('telefon'), telefon(p.telefon)) : '') +
      (dolu(p.ofis) ? kart('konum', t('ofis'), e(cev(p, 'ofis'))) : '') + '</ul>\n' +
      '<h3 class="gz">' + t('profiller') + '</h3><ul class="profiller">' + p.baglantilar.filter(function (b) { return url(b.url) && dolu(b.ad); }).map(function (b) { return '<li>' + bag(b.url, logo(b.url) + '<span>' + e(cev(b, 'ad')) + '</span>') + '</li>'; }).join('') + '</ul></div></section>\n';
    govde += '<section class="duyurular koyu" id="duyurular"><div class="sar">' + bas('duyuru', t('duyurular')) + (du.length ? '<ul>' + du.slice(0, 5).map(function (d) {
      return '<li><time datetime="' + e(d.tarih) + '">' + tarih(d.tarih) + '</time><p>' + (url(d.url) ? bag(d.url, e(cev(d, 'metin'))) : satir(cev(d, 'metin'))) + '</p></li>';
    }).join('') + '</ul>' : '<p class="bos">' + t('duyuruYok') + '</p>') + '</div></section>\n';
    // Ana sayfada makale ve bildiriler tek listede; ayrıntı sayfasında türlerine göre ayrılır.
    var mb = ys.filter(function (y) { return /(makale|bildiri)$/.test(y.tur); });
    if (mb.length) govde += '<section id="yayinlar"><div class="sar">' + bas('yayin', t('yayinlar'), devam('yayinlar.html', t('tumYayin'))) + '<ol class="yayinlar">' + mb.slice(0, 10).map(function (y) { return yayin(c, y, false); }).join('\n') + '</ol></div></section>\n';
    if (ds.length) govde += '<section class="koyu" id="dersler"><div class="sar">' + bas('ders', t('uygulama'), ds.length > 4 ? devam('dersler.html', t('tumDers')) : '') + dersSatirlari(ds.slice(0, 4)) + '</div></section>\n';
    if (c.egitim.length) govde += '<section id="egitim"><div class="sar">' + bas('egitim', t('egitim')) + '<ul class="egitim">' + c.egitim.map(function (x) {
      return '<li><span class="yil">' + e(x.baslangic) + '–' + (dolu(x.bitis) ? e(x.bitis) : t('suruyor')) + '</span><div><h3>' + e(cev(x, 'derece')) + ', ' + e(cev(x, 'kurum')) + '</h3>' +
        (dolu(x.birim) ? '<p>' + e(cev(x, 'birim')) + '</p>' : '') + (dolu(x.danisman) ? '<p class="soluk">' + t('danisman') + ': ' + e(x.danisman) + '</p>' : '') + '</div></li>';
    }).join('\n') + '</ul></div></section>\n';
    var ld = { '@context': 'https://schema.org', '@type': 'Person', name: p.ad, jobTitle: cev(p, 'gorev'), worksFor: { '@type': 'CollegeOrUniversity', name: cev(p, 'kurum') }, url: c.site.adres, knowsAbout: al, sameAs: p.baglantilar.map(function (b) { return url(b.url); }).filter(Boolean) };
    return sayfa(c, {
      dosya: 'index.html', govde: govde,
      ozet: p.ad + ', ' + cev(p, 'gorev') + ', ' + cev(p, 'kurum') + '. ' + t('alanlar') + ': ' + al.join(', ') + '.',
      ek: '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>\n'
    });
  }
  function derslerSayfasi(c) {
    var ds = dersler(c);
    return sayfa(c, {
      dosya: 'dersler.html', baslik: t('dersler'), ozet: t('dersOzet')(c.profil.ad),
      govde: icBaslik(t('uygulama')) + '<div class="sar sayfa">' + (ds.length ? dersSatirlari(ds) : '<p>' + t('dersYok') + '</p>') + '</div>'
    });
  }
  function dersSayfasi(c, d) {
    var hs = haftalar(d), du = d.duyurular.filter(function (x) { return dolu(x.metin); }), ad = cev(d, 'ad'), dn = cev(d, 'donem');
    var g = icBaslik(ad, [d.kod, cev(d, 'tur'), dolu(dn) ? t('donem')(dn) : ''].filter(dolu).map(e).join(', '), ['dersler.html', t('dersler')]) + '<div class="sar sayfa ders">\n' +
      (dolu(d.aciklama) ? '<div class="tanitim">' + metin(cev(d, 'aciklama')) + '</div>\n' : '') +
      (du.length ? '<section class="ders-duyuru"><h2>' + ik('duyuru') + t('dersDuyuru') + '</h2><ul>' + du.map(function (x) { return '<li>' + (url(x.url) ? bag(x.url, e(cev(x, 'metin'))) : satir(cev(x, 'metin'))) + '</li>'; }).join('') + '</ul></section>\n' : '') +
      '<section class="materyaller"><h2>' + ik('ders') + t('materyaller') + '</h2>\n' + (hs.length ? '<ol>' + hs.map(function (h) {
        var ms = materyaller(h);
        return '<li><h3>' + e(cev(h, 'baslik')) + '</h3><div>' + (dolu(h.aciklama) ? metin(cev(h, 'aciklama')) : '') +
          (ms.length ? '<ul>' + ms.map(function (m) { return '<li>' + bag(m.url, ik(/\/folders\//.test(m.url) ? 'klasor' : disMi(url(m.url)) && !/google\.com/.test(m.url) ? 'dis' : 'dosya') + '<span>' + e(cev(m, 'ad')) + '</span><small>' + e(kaynak(m)) + '</small>') + '</li>'; }).join('') + '</ul>' : '') + '</div></li>';
      }).join('\n') + '</ol>' : '<p class="bos">' + t('materyalBos') + '</p>') + '</section>\n</div>';
    return sayfa(c, { dosya: d.slug + '.html', menu: 'dersler.html', baslik: ad, ozet: d.kod + ' ' + ad + ', ' + dn + '. ' + t('materyaller') + '.', govde: g });
  }
  function yayinSayfasi(c) {
    var ys = yayinlar(c);
    return sayfa(c, {
      dosya: 'yayinlar.html', baslik: t('yayinlar'), ozet: t('yayinOzet')(c.profil.ad),
      govde: icBaslik(t('yayinlar')) + '<div class="sar sayfa">' + TURLER.map(function (x) {
        var l = ys.filter(function (y) { return (y.tur || 'diger') === x[0]; });
        return l.length ? '<section class="tur"><h2>' + (D === 'en' ? x[3] : x[1]) + '</h2><ol class="yayinlar">' + l.map(function (y) { return yayin(c, y, true); }).join('\n') + '</ol></section>' : '';
      }).filter(Boolean).join('\n') + '</div>'
    });
  }
  function ekSayfa(c, s) {
    var b = cev(s, 'baslik');
    return sayfa(c, { dosya: s.slug + '.html', baslik: b, ozet: b + ', ' + c.profil.ad, govde: icBaslik(b) + '<div class="sar sayfa"><div class="serbest">' + metin(cev(s, 'metin')) + '</div></div>' });
  }

  // Sitedeki bütün dosyaları { "yol": "içerik" } biçiminde üretir: kökte İngilizce, tr/ altında Türkçe.
  function uret(c) {
    var o = {}, adres = (c.site.adres || '').replace(/\/+$/, '');
    try {
      ['en', 'tr'].forEach(function (dil) {
        D = dil; K = dil === 'tr' ? '../' : ''; var b = dil === 'tr' ? 'tr/' : '';
        o[b + 'index.html'] = anaSayfa(c); o[b + 'dersler.html'] = derslerSayfasi(c); o[b + 'yayinlar.html'] = yayinSayfasi(c);
        c.dersler.forEach(function (d) { if (!d.gizli && slugGecerli(d.slug)) o[b + d.slug + '.html'] = dersSayfasi(c, d); });
        c.sayfalar.forEach(function (s) { if (!s.gizli && slugGecerli(s.slug)) o[b + s.slug + '.html'] = ekSayfa(c, s); });
      });
      o['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + Object.keys(o).map(function (k) {
        return '<url><loc>' + e(adres + '/' + k.replace(/index\.html$/, '')) + '</loc></url>';
      }).join('\n') + '\n</urlset>\n';
      D = 'en'; K = '';
      o['404.html'] = sayfa(c, { dosya: '404.html', baslik: 'Page not found', govde: icBaslik('Page not found') + '<div class="sar sayfa"><p>This page may have been moved or removed. Go to the <a href="/dersler.html">courses</a> or the <a href="/index.html">home page</a>.</p><p lang="tr">Aradığınız sayfa taşınmış veya kaldırılmış olabilir. <a href="/tr/dersler.html">Derslere</a> ya da <a href="/tr/index.html">anasayfaya</a> gidebilirsiniz.</p></div>' });
    } finally { D = 'tr'; K = ''; }
    return o;
  }
  function slugGecerli(s) { return /^[a-z0-9][a-z0-9-]*$/.test(s || '') && AYRILMIS.indexOf(s) < 0; }
  function slug(s) {
    var h = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
    return String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, function (x) { return h[x]; }).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  root.Site = { uret: uret, oto: oto, url: url, slug: slug, slugGecerli: slugGecerli, kaynak: kaynak, boyut: boyut, tarih: tarih, dolu: dolu, haftalar: haftalar, materyaller: materyaller, dersler: dersler, TURLER: TURLER };
  if (typeof module !== 'undefined') module.exports = root.Site;
})(typeof window !== 'undefined' ? window : globalThis);
