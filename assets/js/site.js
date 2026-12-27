/* Ziyaretçi tarafındaki küçük kolaylıklar. JavaScript kapalıyken de sitenin tamamı okunur. */
document.querySelectorAll('.eposta').forEach(function (s) {
  // "ad [at] kurum.edu.tr" yazımını tıklanabilir adrese çevirir; kaynak kodda açık adres kalmaz.
  var adres = s.textContent.replace(/\s*[\[(]\s*at\s*[\])]\s*/i, '@').trim();
  if (!/^[^\s@]+@[^\s@]+$/.test(adres)) return;
  var a = document.createElement('a');
  a.href = 'mailto:' + adres;
  a.textContent = adres;
  s.replaceChildren(a);
});
var TR = document.documentElement.lang === 'tr';
var YAZI = TR ? ['Kopyala', 'Kopyalandı', 'Kopyalanamadı, metni seçin'] : ['Copy', 'Copied', 'Copy failed, select the text'];
document.querySelectorAll('.bib pre').forEach(function (pre) {
  if (!navigator.clipboard) return;
  var b = document.createElement('button');
  b.type = 'button';
  b.textContent = YAZI[0];
  b.addEventListener('click', function () {
    navigator.clipboard.writeText(pre.textContent).then(function () {
      b.textContent = YAZI[1];
      setTimeout(function () { b.textContent = YAZI[0]; }, 1800);
    }, function () { b.textContent = YAZI[2]; });
  });
  pre.after(b);
});
