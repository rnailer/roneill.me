/* ============================================================
   case-study.js — scroll behaviour shared by every case study page.
   Built from designRef/case-study-prototype.html. Vanilla, no dependencies.
   Each part runs only if its elements are on the page.

     reveals    one-shot: text rises in, figure brackets close, gauges fill
     progress   the fixed ruler under the nav; each section owns an equal share
     parallax   figures drift a few pixels inside their plates
     outcome    a count-up tied to scroll, for a page that has #big with data-count
     nextp      the next-project name slides in and lights up
   With prefers-reduced-motion, <html> gets .rm: everything is shown in its
   finished state and only the ruler still follows scroll.
   ============================================================ */
(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches; if(RM) document.documentElement.classList.add('rm');
var $=function(id){return document.getElementById(id)};
var clamp=function(v){return Math.max(0,Math.min(1,v))};
var ease=function(t){return 1-Math.pow(1-t,3)};

/* reveals */
var watch=[].slice.call(document.querySelectorAll('.rv,.fig,.call,.ug'));
if(RM||!('IntersectionObserver' in window)){watch.forEach(function(el){el.classList.add('in')})}
else{var ob=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');ob.unobserve(e.target)}})},{rootMargin:'0px 0px -14% 0px',threshold:.12});watch.forEach(function(el){ob.observe(el)})}

/* reading-progress ruler */
var links=[].slice.call(document.querySelectorAll('#rst a')),secs=links.map(function(l){return $(l.getAttribute('href').slice(1))});
var rfill=$('rfill'),rmk=$('rmk'),rpc=$('rpc'),article=$('article');
function progress(){
  if(!links.length||!article) return;
  /* the reading line sits 35% down the screen, below the fixed chrome */
  var line=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top'))+innerHeight*.35,idx=-1,frac=0;
  for(var i=0;i<secs.length;i++){var r=secs[i].getBoundingClientRect();if(r.top<=line){idx=i;var end=(i<secs.length-1)?secs[i+1].getBoundingClientRect().top:article.getBoundingClientRect().bottom;frac=clamp((line-r.top)/Math.max(1,end-r.top));}}
  var p=idx<0?0:(idx+frac)/secs.length; var a=article.getBoundingClientRect(); if(a.bottom<=line) p=1;
  rfill.style.width=(p*100)+'%';rmk.style.left=(p*100)+'%';rpc.textContent=Math.round(p*100)+'%';
  links.forEach(function(l,i){l.classList.toggle('seen',i<=idx);l.classList.toggle('cur',i===idx);if(i===idx)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')});
}

/* figure parallax */
var pars=[].slice.call(document.querySelectorAll('[data-par]'));
function parallax(){ if(RM) return; pars.forEach(function(el){var r=el.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var c=(r.top+r.height/2-innerHeight/2)/innerHeight;el.style.transform='translate3d(0,'+(c*-26).toFixed(1)+'px,0)';}); }

/* outcome: the count follows scroll. The target and prefix come from the page (data-count, data-prefix on #big),
   so a number is only ever counted up to what the page itself states. No gauge: these are not rates out of 100. */
var big=$('big'),outL=$('outL'),lastBig=-1,bigTo=big?+big.getAttribute('data-count'):0,bigPre=big?(big.getAttribute('data-prefix')||''):'';
function outcome(){ if(!big||!outL) return; var r=outL.getBoundingClientRect(); var k=RM?1:ease(clamp((innerHeight*.86-r.top)/(innerHeight*.5)));
  var n=Math.round(bigTo*k); if(n!==lastBig){lastBig=n;big.firstChild.nodeValue=bigPre+n} }

/* next project */
var next=$('next'),nrow=$('nrow');
function nextp(){ if(!next||!nrow) return; var r=next.getBoundingClientRect(); var v=clamp((innerHeight-r.top)/(innerHeight*.75)); next.classList.toggle('lit',RM||v>.5);
  if(!RM) nrow.style.transform='translate3d('+((1-ease(v))*-16).toFixed(2)+'vw,0,0)'; }

var ticking=false;
function frame(){ticking=false;progress();parallax();outcome();nextp();}
addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',frame);frame();
})();
