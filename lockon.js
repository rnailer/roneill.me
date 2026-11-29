/* ============================================================
   lockon.js — lock-on brackets for links.
   Any element with [data-lock] gets the bracket frame on hover
   (fine pointers only) and on keyboard focus. The attribute's value
   is the small label under the frame; leave it empty for no label.
   [data-lockbox] on a child makes the frame hug that child instead.
   Styles live in lockon.css. No dependencies.
   ============================================================ */
(function(){
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var lock = document.createElement('div');
  lock.className = 'lock bk';
  lock.setAttribute('aria-hidden', 'true');
  lock.innerHTML = '<i></i><i></i><i></i><i></i><b></b>';
  document.body.appendChild(lock);
  var label = lock.lastChild;

  var tgt = null, L = {x:0, y:0, w:0, h:0}, fresh = true, running = false;
  document.documentElement.classList.add('haslock');

  function setTarget(el){
    if (el === tgt) return;
    tgt = el;
    if (el){
      label.textContent = el.getAttribute('data-lock') || '';
      lock.classList.add('on');
      if (!running){ running = true; requestAnimationFrame(loop); }
    } else {
      lock.classList.remove('on');
      fresh = true;
    }
  }
  function closest(el){
    while (el && el !== document.body){
      if (el.getAttribute && el.hasAttribute('data-lock')) return el;
      el = el.parentNode;
    }
    return null;
  }

  if (matchMedia('(hover:hover) and (pointer:fine)').matches){
    document.addEventListener('mouseover', function(e){ setTarget(closest(e.target)); });
    document.addEventListener('mouseleave', function(){ setTarget(null); });
  }
  document.addEventListener('focusin', function(e){
    var c = closest(e.target);
    if (c && c.matches(':focus-visible')) setTarget(c);
  });
  document.addEventListener('focusout', function(){ setTarget(null); });
  /* a page restored from the back/forward cache should not show a stale frame */
  addEventListener('pageshow', function(e){ if (e.persisted) setTarget(null); });

  function loop(){
    if (!tgt){ running = false; return; }
    var el = tgt.querySelector('[data-lockbox]') || tgt, b = el.getBoundingClientRect(), pad = 10;
    var k = (RM || fresh) ? 1 : .24;
    var T = {x:b.left - pad, y:b.top - pad, w:b.width + pad*2, h:b.height + pad*2};
    if (fresh){
      /* first frame: start as a small square at the centre, then open out to the target */
      L = RM ? T : {x:T.x + T.w*.5 - 20, y:T.y + T.h*.5 - 20, w:40, h:40};
      fresh = false;
    } else {
      L.x += (T.x - L.x)*k; L.y += (T.y - L.y)*k; L.w += (T.w - L.w)*k; L.h += (T.h - L.h)*k;
    }
    lock.style.transform = 'translate3d(' + L.x.toFixed(1) + 'px,' + L.y.toFixed(1) + 'px,0)';
    lock.style.width = L.w.toFixed(1) + 'px';
    lock.style.height = L.h.toFixed(1) + 'px';
    requestAnimationFrame(loop);
  }
})();
