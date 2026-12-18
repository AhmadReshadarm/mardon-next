// @ts-nocheck

(function (m, e, t, r, i, k, a) {
  m[i] =
    m[i] ||
    function () {
      (m[i].a = m[i].a || []).push(arguments);
    };
  m[i].l = 1 * new Date();
  for (var j = 0; j < document.scripts.length; j++) {
    if (document.scripts[j].src === r) {
      return;
    }
  }
  (k = e.createElement(t)),
    (a = e.getElementsByTagName(t)[0]),
    (k.async = 1),
    (k.src = r),
    a.parentNode.insertBefore(k, a);
})(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');

// ym(96632717, 'init', {
//   clickmap: true,
//   trackLinks: true,
//   // ecommerce: true,
//   webvisor: true,
//   accurateTrackBounce: true,
//   childIframe: true,
//   trackHash: true,
//   triggerEvent: true,
//   // ecommerce: 'dataLayer',
// });
// ======================================
//         👆 Old tracking code 👆
// ======================================

ym(96632717, 'init', {
  webvisor: true,
  clickmap: true,
  referrer: document.referrer,
  url: location.href,
  accurateTrackBounce: true,
  trackLinks: true,
});
