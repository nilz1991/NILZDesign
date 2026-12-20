/* Image protection for every page: no right-click / long-press save, no
   dragging images out, no save / print / view-source shortcuts, no printing,
   no video download button, and pictures blur while the page is not in front
   (a screen-capture tool usually takes the focus first). A browser cannot fully
   stop screenshots; this only makes copying the work harder.
   The portfolio PDF link stays downloadable (a[download] keeps working). */
(function () {
  var css =
    'img,video,picture,canvas,.pd-render,.pd-lightbox{-webkit-user-drag:none;user-drag:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    'html.nz-guard img,html.nz-guard video,html.nz-guard canvas,html.nz-guard [style*="background-image"]{filter:blur(28px)!important;transition:none!important}' +
    '@media print{html,body{display:none!important}}';
  var st = document.createElement('style');
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var editable = function (el) {
    return el && el.closest && el.closest('input,textarea,select,[contenteditable="true"]');
  };

  document.addEventListener('contextmenu', function (e) {
    if (!editable(e.target)) e.preventDefault();
  }, true);

  document.addEventListener('dragstart', function (e) {
    if (e.target && e.target.closest && e.target.closest('img,video,picture,canvas,a')) e.preventDefault();
  }, true);

  var root = document.documentElement;
  var guard = function (on) { root.classList.toggle('nz-guard', on); };

  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (k === 'printscreen') { guard(true); setTimeout(function () { guard(false); }, 1500); }
    if ((mod && (k === 's' || k === 'p' || k === 'u')) ||
        (mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c' || k === 's' || k === '3' || k === '4' || k === '5')) ||
        k === 'f12') {
      e.preventDefault();
      e.stopPropagation();
    }
    if (e.metaKey && e.shiftKey) guard(true);
  }, true);

  document.addEventListener('keyup', function (e) {
    if ((e.key || '').toLowerCase() === 'printscreen') {
      try { navigator.clipboard && navigator.clipboard.writeText(''); } catch (err) {}
    }
    if (!e.metaKey || !e.shiftKey) { if (document.hasFocus()) guard(false); }
  }, true);

  window.addEventListener('blur', function () { guard(true); });
  window.addEventListener('focus', function () { guard(false); });
  document.addEventListener('visibilitychange', function () { guard(document.hidden); });
  window.addEventListener('beforeprint', function () { guard(true); });
  window.addEventListener('afterprint', function () { guard(false); });

  var lockVideo = function (v) {
    var cl = v.getAttribute('controlslist') || '';
    if (!/\bnodownload\b/.test(cl)) v.setAttribute('controlslist', (cl + ' nodownload').trim());
    v.setAttribute('disablepictureinpicture', '');
    v.disablePictureInPicture = true;
  };
  var scan = function (node) {
    if (!node || node.nodeType !== 1) return;
    if (node.tagName === 'VIDEO') lockVideo(node);
    if (node.querySelectorAll) Array.prototype.forEach.call(node.querySelectorAll('video'), lockVideo);
    if (node.tagName === 'IMG') node.setAttribute('draggable', 'false');
    if (node.querySelectorAll) Array.prototype.forEach.call(node.querySelectorAll('img'), function (i) { i.setAttribute('draggable', 'false'); });
  };
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, scan); });
  }).observe(root, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', function () { scan(document.body); });
})();
