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
document.querySelectorAll('.bib pre').forEach(function (pre) {
  if (!navigator.clipboard) return;
  var b = document.createElement('button');
  b.type = 'button';
  b.textContent = 'Kopyala';
  b.addEventListener('click', function () {
    navigator.clipboard.writeText(pre.textContent).then(function () {
      b.textContent = 'Kopyalandı';
      setTimeout(function () { b.textContent = 'Kopyala'; }, 1800);
    }, function () { b.textContent = 'Kopyalanamadı, metni seçin'; });
  });
  pre.after(b);
});
