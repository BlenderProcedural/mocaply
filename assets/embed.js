/* When the page stands in the frame of a shop: links open in a tab of their own, places on this page open the full page,
   and the frame is told how high the page is. */
(function () {
  'use strict';
  if (!document.documentElement.classList.contains('framed')) return;
  [].forEach.call(document.querySelectorAll('a[href]'), function (a) {
    if (a.getAttribute('href').charAt(0) === '#') a.href = location.pathname + a.getAttribute('href');
    a.target = '_blank'; a.rel = 'noopener';
  });
  function tell() { parent.postMessage({ type: 'mocaply-height', height: Math.ceil(document.body.getBoundingClientRect().height) }, '*'); }
  if (window.self !== window.top) { addEventListener('load', tell); addEventListener('resize', tell); if (document.fonts) document.fonts.ready.then(tell); }
})();
