/* ============================================================
   home.js — scroll-driven motion for the homepage (index.html).
   Built from designRef/motion-prototype.html. Vanilla, no dependencies.

   One requestAnimationFrame pass per scroll or resize draws three things:
     drawScene    hero iris, then the three stats on the instrument
     drawProc     the process gauge: rolling step number, step name, ruler
     drawContact  the email address sliding in
   With prefers-reduced-motion, <html> gets .rm: nothing is pinned or
   scroll-linked (see the fallbacks in home.css) and each scene shows
   its finished state.
   ============================================================ */
(function(){
var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (RM) document.documentElement.classList.add('rm');
var $ = function(id){return document.getElementById(id)};
var clamp = function(v,a,b){return Math.max(a===undefined?0:a, Math.min(b===undefined?1:b, v))};
var ease = function(t){return 1-Math.pow(1-t,3)};
/* 0 to 1 across a tall section that holds a sticky, viewport-high stage */
function prog(el){var r=el.getBoundingClientRect();var d=r.height-innerHeight;return d>0?clamp(-r.top/d):0}

/* ---------- instrument ticks ---------- */
var tk=$('ticks'),s='';
for(var i=0;i<72;i++){var a=i*5*Math.PI/180,r1=306,r2=(i%6===0)?322:314;
  s+='<line x1="'+(Math.cos(a)*r1).toFixed(1)+'" y1="'+(Math.sin(a)*r1).toFixed(1)+'" x2="'+(Math.cos(a)*r2).toFixed(1)+'" y2="'+(Math.sin(a)*r2).toFixed(1)+'" stroke="rgba(236,234,228,'+((i%6===0)?.5:.22)+')"/>'}
tk.innerHTML=s;

/* ---------- scene 1: iris, then stats ----------
   Real numbers only. The +64% is the team's result; the 9 is after handoff. The same three
   lines are in the .statlist in index.html: change both together. */
var STATS=[
 {pre:'+',v:64,unit:'%',l:'award acceptance',s:"Guided Tracker pilot at Fidelity. My team's result.",arc:.64},
 {pre:'',v:9,unit:'',l:'guided journeys',s:'Built on the framework I designed, after handoff.',arc:.36},
 {pre:'',v:4,unit:'',l:'products shipped',s:'Of my own: Sonarchy, 3 Letter Daily, Exit·0 and Spoken For.',arc:.16}
];
var scene=$('scene'),inst=scene.querySelector('.inst'),orange=$('orange'),num=$('num'),arc=$('arc'),sl=$('sl'),ss=$('ss'),si=$('si'),ghost=$('ghost'),claimb=$('claimb'),hint=$('hint');
var lastStat=-1,lastNum='';
function pad(n){return n<10?'0'+n:''+n}
function drawScene(){
  var p=RM?0:prog(scene);   /* reduced motion: hold on the first stat; all three are listed beside it */
  /* iris: the orange field closes onto the ring centre between .03 and .24 */
  var st=inst.getBoundingClientRect(), ob=orange.getBoundingClientRect();   /* on phones the orange runs past .inst, under Safari's toolbar */
  var cs=getComputedStyle(document.documentElement);
  var cx=parseFloat(cs.getPropertyValue('--cx'))/100*st.width, cy=parseFloat(cs.getPropertyValue('--cy'))/100*st.height;
  var maxR=Math.hypot(Math.max(cx,ob.width-cx),Math.max(cy,ob.height-cy))+4;
  var k=clamp((p-.03)/.21); var R=maxR*(1-ease(k));
  orange.style.clipPath='circle('+R.toFixed(1)+'px at '+cx.toFixed(1)+'px '+cy.toFixed(1)+'px)';
  orange.style.visibility=R<1?'hidden':'visible';
  scene.style.setProperty('--k',k.toFixed(3));   /* iris progress, used by the phone layout in home.css */
  if(!RM){
    ghost.style.transform='translate3d('+(-p*40)+'vw,'+(-k*6)+'vw,0)';
    claimb.style.transform='translate3d(0,'+(-k*5)+'vh,0)';
  }
  hint.style.opacity=p>.97?0:1;
  /* the three stats share .24 to 1; each counts up over the first 55% of its third */
  var q=clamp((p-.24)/.76); var idx=Math.min(2,Math.floor(q*3)); var local=clamp(q*3-idx);
  var S=STATS[idx]; var e=RM?1:ease(clamp(local/.55));
  var val=Math.round(S.v*e);
  var html=S.pre+(S.unit?val:pad(val))+(S.unit?'<small>'+S.unit+'</small>':'');
  if(html!==lastNum){lastNum=html;num.innerHTML=html}
  arc.setAttribute('stroke-dashoffset',(1885*(1-S.arc*e)).toFixed(1));
  tk.setAttribute('transform','rotate('+(p*140).toFixed(2)+')');
  if(idx!==lastStat){lastStat=idx;sl.textContent=S.l;ss.textContent=S.s;si.textContent='00'+(idx+1)}
}

/* ---------- scene 2: work ----------
   Every project link (the four rows and the five strip columns) has data-k, its image in the panel.
   Hovering or focusing one swaps the panel to it and it stays there until another is chosen; Guided
   Tracker is the default. The caption under the panel repeats the link's data-meta (client and year)
   and its own line. Each new image starts in the orange duotone and fades once to full colour over
   300ms (.duo on the card); reduced motion swaps instantly with no orange. */
var picks=[].slice.call(document.querySelectorAll('#work [data-k]:not(img)')),
    card=$('card'),cimgs=[].slice.call(card.querySelectorAll('img')),current=0;
function show(k){ if(k===current) return; current=k;
  var a=picks.filter(function(p){return +p.getAttribute('data-k')===k})[0];
  picks.forEach(function(p){var on=p===a;p.classList.toggle(p.classList.contains('row')?'lit':'on',on)});
  cimgs.forEach(function(m){m.classList.toggle('on',+m.getAttribute('data-k')===k)});
  card.href=a.getAttribute('href'); card.setAttribute('aria-label',a.querySelector('.nm').textContent);
  $('pmeta').textContent=a.getAttribute('data-meta'); $('pline').textContent=a.querySelector('p').textContent;
  /* start in the duotone with no transition, then let it fade (home.css) */
  card.classList.remove('duo'); if(RM) return;
  card.classList.add('duo'); void card.offsetWidth; card.classList.remove('duo');
}
picks.forEach(function(p){
  var k=+p.getAttribute('data-k');
  p.addEventListener('mouseenter',function(){show(k)});
  p.addEventListener('focus',function(){show(k)});
});
/* [data-vt] links lead to a page that names its title "case-title": naming the clicked project's name
   the same lets the browser carry it across. The panel link borrows the name of the project it shows.
   Ignored where cross-document view transitions are unsupported, and off for reduced motion in the CSS. */
function vt(a){var n=a.querySelector('.nm'); if(n) n.style.viewTransitionName='case-title'}
picks.forEach(function(p){p.addEventListener('click',function(){vt(p)})});
card.addEventListener('click',function(){vt(picks.filter(function(p){return +p.getAttribute('data-k')===current})[0])});
/* The in-progress links have no panel image, so they are not picks, but their names cross the same way. */
var wips=[].slice.call(document.querySelectorAll('#work .wip a[data-vt]'));
wips.forEach(function(p){p.addEventListener('click',function(){vt(p)})});
addEventListener('pageshow',function(){picks.concat(wips).forEach(function(p){p.querySelector('.nm').style.viewTransitionName=''})});

/* ---------- scene 3: process gauge ----------
   The scroll is split into four equal parts, one per step. The number holds for the first 62% of
   each part, then rolls to the next. Names and lines come from the ruler's list in index.html. */
var proc=$('process'),reel=$('reel'),gstep=$('gstep'),fill=$('fill'),mk=$('mk'),mkv=$('mkv'),sts=[].slice.call(document.querySelectorAll('.st')),lastC=-1;
var NM=sts.map(function(s){return s.querySelector('b').textContent.replace(/^\d+\s*/,'')}),LN=sts.map(function(s){return s.querySelector('small').textContent});
var GD=[].slice.call(document.querySelectorAll('#gd span'));
var io=function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
function drawProc(){
  var p=RM?1:prog(proc),q=p*4,idx=Math.min(3,Math.floor(q)),local=clamp(q-idx);
  var r=idx<3?idx+io(clamp((local-.62)/.38)):3;
  reel.style.transform='translate3d(0,'+(-r)+'em,0)';
  fill.style.width=(p*100)+'%';mk.style.left=(p*100)+'%';mkv.textContent=Math.round(p*100)+'%';
  sts.forEach(function(s,i){if(RM||i<=idx)s.classList.add('seen')});
  var shown=Math.round(r); if(shown!==lastC){lastC=shown;$('gt').textContent=NM[shown];$('gl').textContent=LN[shown];GD.forEach(function(g,i){g.classList.toggle('on',i===shown)});gstep.classList.remove('sw');void gstep.offsetWidth;if(!RM)gstep.classList.add('sw');}
}

/* ---------- contact ---------- */
var mail=$('mail'),contact=$('contact');
function drawContact(){ if(RM) return; var b=contact.getBoundingClientRect(); var v=clamp((innerHeight-b.top)/(innerHeight*.9)); mail.style.transform='translate3d('+((1-ease(v))*22).toFixed(2)+'vw,0,0)'; }

var ticking=false;
function frame(){ticking=false;drawScene();drawProc();drawContact();}
function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);
frame();
})();
