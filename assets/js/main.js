/* STRATEGIS — Draft v2 · vanilla JS, no dependencies */
(function(){
  var $ = function(s,c){return (c||document).querySelector(s);};
  var $$ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s));};

  /* ---------- Nav dropdowns (hover on desktop, click for keyboard/touch) ---------- */
  $$('.lx-menu>li.has-dd').forEach(function(li){
    var btn = $('button',li), t;
    li.addEventListener('mouseenter',function(){clearTimeout(t);li.classList.add('is-open');btn.setAttribute('aria-expanded','true');});
    li.addEventListener('mouseleave',function(){t=setTimeout(function(){li.classList.remove('is-open');btn.setAttribute('aria-expanded','false');},120);});
    btn.addEventListener('click',function(){var o=li.classList.toggle('is-open');btn.setAttribute('aria-expanded',o);});
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ $$('.lx-menu>li.is-open').forEach(function(l){l.classList.remove('is-open');}); var m=$('.lx-mnav'); if(m) m.classList.remove('is-open'); }});

  /* ---------- Mobile menu ---------- */
  var mnav = $('.lx-mnav');
  if(mnav){
    $$('.lx-burger').forEach(function(b){b.addEventListener('click',function(){mnav.classList.add('is-open');});});
    $('.lx-mnav__close').addEventListener('click',function(){mnav.classList.remove('is-open');});
    $$('a',mnav).forEach(function(a){a.addEventListener('click',function(){mnav.classList.remove('is-open');});});
  }

  /* ---------- Page scrolled flag (WordPress fixed header uses it) ---------- */
  var scq=false; function scFlag(){document.documentElement.classList.toggle('lx-scrolled',window.scrollY>40);scq=false;}
  window.addEventListener('scroll',function(){if(!scq){scq=true;requestAnimationFrame(scFlag);}},{passive:true}); scFlag();

  /* ---------- Split headings into words ---------- */
  $$('.lx-words').forEach(function(el){
    el.innerHTML = el.textContent.trim().split(/\s+/).map(function(w){return '<span class="w"><span>'+w+'</span></span>';}).join(' ');
    $$('.w>span',el).forEach(function(s,i){s.style.transitionDelay=(i*0.07)+'s';});
  });

  /* ---------- Failsafe for old browsers ---------- */
  if(!('IntersectionObserver' in window)){
    $$('.lx-rv,.lx-words').forEach(function(el){el.classList.add('is-in');});
    window.IntersectionObserver=function(){return {observe:function(){},unobserve:function(){},disconnect:function(){}};};
  }

  /* ---------- Reveal on scroll ---------- */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('is-in'); io.unobserve(e.target);} });
  },{threshold:.15});
  $$('.lx-rv,.lx-words').forEach(function(el){
    if(el.classList.contains('lx-rv')){ var i = Array.prototype.indexOf.call(el.parentNode.children,el); el.style.transitionDelay = Math.min(i,4)*0.08+'s'; }
    io.observe(el);
  });

  /* ---------- Hero crowd (drawn placeholder until real photo is added) ---------- */
  var hero = document.getElementById('lxHero');
  if(hero){
    var base = $('.lx-hero__img',hero), lit = $('.lx-hero__lit',hero);
    if(!hero.dataset.photo){
      var rnd=function(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};};
      var draw=function(color){
        var W=1600,H=1000,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),r=rnd(42);
        g.fillStyle=color?'#b9b3a8':'#9a9a9a';g.fillRect(0,0,W,H);
        g.strokeStyle=color?'rgba(70,60,50,.18)':'rgba(0,0,0,.14)';g.lineWidth=2;
        g.save();g.translate(W/2,H/2);g.rotate(-0.5);
        for(var x=-1400;x<1400;x+=46){g.beginPath();g.moveTo(x,-1200);g.lineTo(x,1200);g.stroke();}
        g.restore();
        var hues=['#d9483b','#2f6fd6','#f2b632','#3aa36a','#e8e3d8','#7b4fd1','#1f2328','#e06aa0','#2b9bb8'];
        for(var i=0;i<170;i++){
          var px=r()*W,py=r()*H,a=r()*Math.PI*2,s=0.9+r()*0.4,
              coat=color?hues[Math.floor(r()*hues.length)]:['#2b2b2b','#3a3a3a','#4a4a4a','#5c5c5c','#333'][Math.floor(r()*5)];
          g.save();g.translate(px,py);g.scale(s,s);
          var sh=g.createLinearGradient(0,0,70,40);sh.addColorStop(0,'rgba(0,0,0,.35)');sh.addColorStop(1,'rgba(0,0,0,0)');
          g.fillStyle=sh;g.beginPath();g.moveTo(-10,-6);g.lineTo(70,30);g.lineTo(60,46);g.lineTo(-8,10);g.closePath();g.fill();
          g.rotate(a);
          g.fillStyle=coat;g.beginPath();g.ellipse(0,0,22,12,0,0,7);g.fill();
          g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(-4,-3,14,6,0,0,7);g.fill();
          g.fillStyle=color?'#2e2119':'#151515';g.beginPath();g.arc(2,0,8,0,7);g.fill();
          g.restore();
        }
        return c.toDataURL('image/jpeg',.82);
      };
      base.style.backgroundImage='url('+draw(false)+')';
      lit.style.backgroundImage='url('+draw(true)+')';
    }
    setTimeout(function(){hero.classList.add('is-in');},150);
    var ring = $('.lx-hero__ring',hero);
    function spot(x,y){hero.style.setProperty('--mx',x+'px');hero.style.setProperty('--my',y+'px');ring.style.setProperty('--rx',x+'px');ring.style.setProperty('--ry',y+'px');}
    /* Default spotlight on a focus point of the photo (data-focus="x,y" as 0–1 of the image).
       Maps image coords to the hero box, respecting background-size:cover. Image ratio from data-ratio or 1672/941. */
    function focus(){
      var f=(hero.dataset.focus||'0.5,0.5').split(',').map(Number), R=+(hero.dataset.ratio||1672/941);
      var W=hero.clientWidth,H=hero.clientHeight,s=Math.max(W/R,H)*1.0,iw=s*R,ih=s;
      spot((W-iw)/2+f[0]*iw,(H-ih)/2+f[1]*ih);
    }
    focus(); setTimeout(function(){hero.classList.add('is-ready');},900);
    window.addEventListener('resize',focus);
    var mq=null; /* one update per frame, no layout reads while scrolling */
    hero.addEventListener('mousemove',function(e){var r=hero.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
      if(mq) return; mq=requestAnimationFrame(function(){spot(x,y);mq=null;});},{passive:true});
    hero.addEventListener('mouseleave',focus);
    hero.addEventListener('click',function(e){
      if(e.target.closest('a')) return;
      var r=hero.getBoundingClientRect(),p=document.createElement('span');
      p.className='lx-pulse';p.style.left=(e.clientX-r.left)+'px';p.style.top=(e.clientY-r.top)+'px';
      hero.appendChild(p);setTimeout(function(){p.remove();},1500);
    });
  }


  /* ---------- Hero B: orbit frame with comets + floating service nodes ---------- */
  var h2 = document.getElementById('lxHero2');
  if(h2){
    var svg=$('.lx-hero2__svg',h2), track=$('.track',svg), comets=$$('.comet',svg), nodes=$$('.lx-node',h2), inner=$('.lx-hero2__inner',h2);
    var cometAnims=[];
    /* node spots, clockwise: top 3, right 2, bottom 3, left 2 */
    var spots=[['t',.18],['t',.5],['t',.82],['r',.34],['r',.68],['b',.8],['b',.5],['b',.2],['l',.68],['l',.34]];
    var mobileShow=[0,2,5,7]; /* on phones keep the four corner-ish nodes */
    function layout(){
      var W=h2.clientWidth,H=h2.clientHeight,m=innerWidth<768;
      var x0=m?12:Math.max(36,W*.04),x1=W-x0,y0=m?118:Math.min(150,H*.17),y1=H-(m?22:Math.max(40,H*.05)),r=m?22:Math.min(70,(y1-y0)/5);
      var d='M'+(x0+r)+' '+y0+'H'+(x1-r)+'Q'+x1+' '+y0+' '+x1+' '+(y0+r)+'V'+(y1-r)+'Q'+x1+' '+y1+' '+(x1-r)+' '+y1+'H'+(x0+r)+'Q'+x0+' '+y1+' '+x0+' '+(y1-r)+'V'+(y0+r)+'Q'+x0+' '+y0+' '+(x0+r)+' '+y0+'Z';
      svg.setAttribute('viewBox','0 0 '+W+' '+H);
      [track].concat(comets).forEach(function(p){p.setAttribute('d',d);});
      var L=track.getTotalLength(); svg.style.setProperty('--P',Math.round(L)+'px');
      cometAnims.forEach(function(x){x.cancel();}); cometAnims=[];
      comets.forEach(function(c,k){
        var seg=L*(k?0.03:0.07), dur=k?7500:5000;
        c.style.strokeDasharray=seg+' '+L; c.style.strokeDashoffset='0';
        if(c.animate){ var an=c.animate([{strokeDashoffset:0},{strokeDashoffset:-L}],{duration:dur,iterations:Infinity,easing:'linear',delay:k?-3500:0});
          if(h2.classList.contains('is-off')) an.pause(); cometAnims.push(an); }
      });
      nodes.forEach(function(n,i){var s=spots[i]; if(!s) return; var e=s[0],f=s[1],x,y;
        if(e==='t'){x=x0+(x1-x0)*f;y=y0;} else if(e==='b'){x=x0+(x1-x0)*f;y=y1;} else if(e==='r'){x=x1;y=y0+(y1-y0)*f;} else {x=x0;y=y0+(y1-y0)*f;}
        n.style.setProperty('--x',x+'px');n.style.setProperty('--y',y+'px');n.style.setProperty('--d',(1+i*.08)+'s');
        n.classList.toggle('tip-up',e==='b'); n.classList.toggle('m-hide',m&&mobileShow.indexOf(i)<0);});
    }
    layout();
    if(window.ResizeObserver){ var h2ro=new ResizeObserver(layout); h2ro.observe(h2); } else { window.addEventListener('resize',layout); }
    if(window.IntersectionObserver){ var h2vis=new IntersectionObserver(function(en){var off=!en[0].isIntersecting;h2.classList.toggle('is-off',off);cometAnims.forEach(function(x){off?x.pause():x.play();});}); h2vis.observe(h2); }
    requestAnimationFrame(function(){setTimeout(function(){h2.classList.add('is-in');},80);});
    /* scroll: content drifts up and fades as the hero leaves */
    var reduceB=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!reduceB){ var h2q=false; window.addEventListener('scroll',function(){
      if(h2q) return; h2q=true; requestAnimationFrame(function(){ h2q=false;
        var r=h2.getBoundingClientRect(); if(r.bottom<0) return; var p=Math.min(1,Math.max(0,-r.top/r.height));
        inner.style.transform='translate3d(0,'+(p*18)+'%,0)'; inner.style.opacity=String(1-p*.8); });
    },{passive:true}); }
  }


  /* ---------- Typewriter mocks (SEO + AI SEO cards) ---------- */
  $$('[data-typer]').forEach(function(box){
    var words=box.getAttribute('data-typer').split('|'), out=$('.lx-type',box), ask=$('.ask',box), isAI=box.classList.contains('lx-mock--ai');
    var w=0, visible=false, timer=null, running=false;
    var reduceT=false; /* typing demo runs even with reduced motion (small, contained) */
    function later(fn,ms){timer=setTimeout(fn,ms);}
    function type(txt,i){
      if(!visible){running=false;return;}
      out.textContent=txt.slice(0,i);
      if(i<txt.length) later(function(){type(txt,i+1);}, 45+Math.random()*55);
      else later(function(){send(txt);}, 420);
    }
    function send(txt){
      box.classList.add('is-sent');
      if(isAI){ ask.textContent=txt; later(function(){out.textContent=''; box.classList.add('is-done');}, 350); }
      else { box.classList.add('is-done'); }
      later(function(){ erase(txt); }, isAI?3400:2600);
    }
    function erase(txt){
      if(isAI){ box.classList.remove('is-sent','is-done'); later(next,700); return; }
      var i=out.textContent.length;
      (function back(){ if(!visible){running=false;return;} i--; out.textContent=txt.slice(0,Math.max(0,i));
        if(i>0) later(back,22); else { box.classList.remove('is-sent','is-done'); later(next,450);} })();
    }
    function next(){ w=(w+1)%words.length; type(words[w],0); }
    if(reduceT){ out.textContent=words[0]; if(isAI){ask.textContent=words[0];out.textContent='';} box.classList.add('is-sent','is-done'); return; }
    var tio=new IntersectionObserver(function(en){ visible=en[0].isIntersecting;
      if(visible && !running){ running=true; clearTimeout(timer); box.classList.remove('is-sent','is-done'); out.textContent=''; later(function(){type(words[w],0);},400); }
    },{threshold:.35});
    tio.observe(box);
  });

  /* ---------- Tabs (What We Do) ---------- */
  $$('.lx-tabs').forEach(function(tabs){
    var btns=$$('.lx-tab',tabs), panels=$$('.lx-tabpanel',tabs);
    function show(i,focus){
      btns.forEach(function(b,k){var on=k===i;b.classList.toggle('is-active',on);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;});
      panels.forEach(function(p,k){var on=k===i;p.classList.toggle('is-active',on);p.hidden=!on;});
      var bar=btns[i].querySelector('.lx-tab__bar'); if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';}
      if(focus) btns[i].focus();
      var list=btns[i].parentNode, b=btns[i]; list.scrollTo({left:b.offsetLeft-list.clientWidth/2+b.clientWidth/2,behavior:'smooth'});
    }
    var lst=btns[0]&&btns[0].parentNode;
    function edges(){ if(!lst) return; var m=lst.scrollWidth-lst.clientWidth; lst.classList.toggle('fade-l',lst.scrollLeft>4); lst.classList.toggle('fade-r',m>4&&lst.scrollLeft<m-4); }
    if(lst){ lst.addEventListener('scroll',edges,{passive:true}); window.addEventListener('resize',edges); edges(); }
    /* auto-advance: progress bar on the active tab; pauses on hover/focus/off-screen/hidden tab */
    if(btns.length>1){
      tabs.classList.add('is-auto','is-paused');
      btns.forEach(function(b,i){
        var bar=document.createElement('i'); bar.className='lx-tab__bar'; bar.setAttribute('aria-hidden','true'); b.appendChild(bar);
        bar.addEventListener('animationend',function(e){ if(!e.pseudoElement && b.classList.contains('is-active')) show((i+1)%btns.length); });
      });
      var hover=false, seen=false, holdFocus=false;
      function sync(){ tabs.classList.toggle('is-paused', hover||holdFocus||!seen||document.hidden); }
      tabs.addEventListener('mouseenter',function(){hover=true;sync();});
      tabs.addEventListener('mouseleave',function(){hover=false;sync();});
      tabs.addEventListener('focusin',function(e){ holdFocus=e.target.matches(':focus-visible'); sync(); });
      tabs.addEventListener('focusout',function(){holdFocus=false;sync();});
      document.addEventListener('visibilitychange',sync);
      new IntersectionObserver(function(en){seen=en[0].isIntersecting;sync();},{threshold:.35}).observe(tabs);
    }
    btns.forEach(function(b,i){
      b.addEventListener('click',function(){show(i);});
      b.addEventListener('keydown',function(e){
        var k={ArrowRight:1,ArrowLeft:-1}[e.key]; if(k){e.preventDefault();show((i+k+btns.length)%btns.length,true);}
        if(e.key==='Home'){e.preventDefault();show(0,true);} if(e.key==='End'){e.preventDefault();show(btns.length-1,true);}
      });
    });
  });

  /* ---------- Rolling odometer ---------- */
  $$('.lx-odo').forEach(function(od){
    var html='';
    od.getAttribute('data-odo').split('').forEach(function(ch){
      if(/\d/.test(ch)){var s='<span class="col" data-d="'+ch+'">';for(var k=0;k<20;k++){s+='<span>'+(k%10)+'</span>';}html+=s+'</span>';}
      else html+='<span>'+ch+'</span>';
    });
    od.innerHTML=html;
    var oio=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){
      $$('.col',od).forEach(function(c,i){var d=+c.getAttribute('data-d');c.style.transitionDelay=(i*0.1)+'s';c.style.transform='translateY(-'+(10+d)+'em)';});
      oio.disconnect();}});},{threshold:.4});
    oio.observe(od);
  });

  /* ---------- Count-up ---------- */
  function countUp(el){
    var to=parseFloat(el.dataset.count),dec=+(el.dataset.decimals||0),suf=el.dataset.suffix||'',pre=el.dataset.prefix||'',t0=null,dur=2000;
    function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,4);el.textContent=pre+(to*e).toFixed(dec)+suf;if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  var cio=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){countUp(e.target);cio.unobserve(e.target);}});},{threshold:.5});
  $$('[data-count]').forEach(function(el){cio.observe(el);});
  var stats=$$('.lx-stat');
  stats.forEach(function(s){s.addEventListener('mouseenter',function(){stats.forEach(function(x){x.classList.remove('is-active');});s.classList.add('is-active');});});

  /* ---------- Hover-activate groups ---------- */
  var svcs=$$('.lx-svc');
  svcs.forEach(function(s){s.addEventListener('mouseenter',function(){svcs.forEach(function(x){x.classList.remove('is-on');});s.classList.add('is-on');});});

  /* ---------- Scroll-driven: parallax, fill text, current step, toc ---------- */
  var px=$$('[data-parallax]'), fills=$$('.lx-fill'), steps=$$('.lx-step'), toc=$$('.lx-toc a'), blocks=toc.map(function(a){return document.getElementById(a.getAttribute('href').slice(1));});
  fills.forEach(function(f){
    f.innerHTML=f.innerHTML.replace(/(<mark>)?([^\s<]+)(<\/mark>)?/g,function(m,o,w,c){return '<span class="fw'+(o?' hl':'')+'">'+w+'</span>';});
  });
  var ticking=false;
  function onScroll(){
    var vh=innerHeight;
    px.forEach(function(el){var r=el.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;el.style.transform='translate3d(0,'+(r.top*-parseFloat(el.dataset.parallax))+'px,0)';});
    fills.forEach(function(f){
      var r=f.getBoundingClientRect(),p=(vh*.85-r.top)/(r.height+vh*.35);p=Math.max(0,Math.min(1,p));
      var ws=f._w||(f._w=$$('.fw',f)),n=Math.round(p*ws.length);ws.forEach(function(w,i){w.classList.toggle('on',i<n);});
    });
    if(steps.length){var mid=vh/2,best=null,bd=1e9;
      steps.forEach(function(s){var r=s.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-mid);if(d<bd){bd=d;best=s;}});
      steps.forEach(function(s){s.classList.toggle('is-current',s===best&&bd<vh*.4);});}
    if(toc.length){var cur=0;blocks.forEach(function(b,i){if(b&&b.getBoundingClientRect().top<vh*.4)cur=i;});
      toc.forEach(function(a,i){a.classList.toggle('is-current',i===cur);});}
    ticking=false;
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
  onScroll();

  /* ---------- Testimonials ---------- */
  var cards=$$('.lx-tcard'),bar=$('.lx-progress i'),idx=0,timer;
  function go(n){idx=(n+cards.length)%cards.length;
    cards.forEach(function(c,i){c.classList.toggle('is-active',i===idx);});
    if(bar){bar.classList.remove('run');void bar.offsetWidth;bar.classList.add('run');}
    clearTimeout(timer);timer=setTimeout(function(){go(idx+1);},6000);}
  cards.forEach(function(c,i){c.addEventListener('click',function(){go(i);});});
  $$('.lx-arrows button').forEach(function(b){b.addEventListener('click',function(){go(idx+(+b.dataset.dir));});});
  if(cards.length) go(0);

  /* ---------- Demo form ---------- */
  $$('.lx-form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var s=$('.lx-roll',f);if(s)s.innerHTML='<span>Thanks — we\'ll be in touch</span>';});});
})();

/* ---------- Pause looping CSS animations in sections that are off-screen (saves CPU/battery) ---------- */
(function(){
  if(!('IntersectionObserver' in window)) return;
  var io=new IntersectionObserver(function(en){en.forEach(function(e){e.target.classList.toggle('lx-off',!e.isIntersecting);});},{rootMargin:'150px 0px'});
  Array.prototype.forEach.call(document.querySelectorAll('section, .lx-sec, footer'),function(s){io.observe(s);});
})();

/* ---------- V3 interactions (only on .v3-page; transform-only, rAF-throttled) ---------- */
(function(){
  var page=document.querySelector('.v3-page'); if(!page) return;
  var fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s));};

  /* reveal direction by column: left half -> from left, right half -> from right */
  if(innerWidth>=768){
    $$('.lx-rv',page).forEach(function(el){
      if(el.classList.contains('is-in')) return;
      var box=el.parentElement.getBoundingClientRect(), r=el.getBoundingClientRect();
      if(!box.width || r.width>box.width*.8) return;
      var c=r.left+r.width/2, mid=box.left+box.width/2;
      if(c<mid-box.width*.08) el.classList.add('v3-from-l');
      else if(c>mid+box.width*.08) el.classList.add('v3-from-r');
    });
  }

  /* nav: compact bar appears only after scrolling past the top */
  var nq=false, root=document.documentElement;
  function navFlag(){ nq=false; root.classList.toggle('v3-nav-fixed', window.scrollY>320); }
  window.addEventListener('scroll',function(){ if(!nq){ nq=true; requestAnimationFrame(navFlag);} },{passive:true}); navFlag();

  /* hero intro + mouse parallax */
  var hero=page.querySelector('.v3-hero');
  if(hero){
    requestAnimationFrame(function(){setTimeout(function(){hero.classList.add('is-in');},60);});
    if(fine && !reduce){
      var hq=null;
      hero.addEventListener('mousemove',function(e){
        var r=hero.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
        if(hq) return; hq=requestAnimationFrame(function(){hero.style.setProperty('--px',(x*2).toFixed(3));hero.style.setProperty('--py',(y*2).toFixed(3));hq=null;});
      },{passive:true});
      hero.addEventListener('mouseleave',function(){hero.style.setProperty('--px',0);hero.style.setProperty('--py',0);});
    }
  }
  /* team roster: floating photo follows cursor (preloaded, stays on while inside the list) */
  var peek=page.querySelector('.v3-peek'), roster=page.querySelector('.v3-roster');
  if(peek && roster && fine){
    var rows=$$('.v3-row',page), imgs={}, kq=null, kx=0, ky=0, lastX=0;
    peek.innerHTML='';
    rows.forEach(function(row){
      var src=row.getAttribute('data-img'); if(!src||imgs[src]) return;
      var im=new Image(); im.src=src; im.alt=''; im.decoding='async'; peek.appendChild(im); imgs[src]=im;
    });
    function show(src){ Object.keys(imgs).forEach(function(k){ imgs[k].classList.toggle('is-on',k===src); }); }
    function hit(e){ var row=e.target.closest&&e.target.closest('.v3-row'); if(!row) return; show(row.getAttribute('data-img')); peek.classList.add('is-on'); }
    roster.addEventListener('mouseover',hit);
    roster.addEventListener('mouseleave',function(){ peek.classList.remove('is-on'); });
    roster.addEventListener('mousemove',function(e){ if(!peek.classList.contains('is-on')) hit(e); kx=e.clientX; ky=e.clientY; if(kq) return; kq=requestAnimationFrame(function(){
      var r=reduce?0:Math.max(-8,Math.min(8,(kx-lastX)*.5)); lastX=kx;
      peek.style.setProperty('--kx',kx+'px'); peek.style.setProperty('--ky',ky+'px'); peek.style.setProperty('--kr',r.toFixed(1)+'deg'); kq=null; }); },{passive:true});
  }

  if(!fine || reduce) return;

  /* tilt cards */
  $$('.v3-who__card,.v3-work,.v3-person,.v3-duo__card').forEach(function(el){
    el.classList.add('v3-tilt'); var q=null;
    el.addEventListener('mousemove',function(e){
      var r=el.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      if(q) return; q=requestAnimationFrame(function(){el.classList.add('is-tilting');el.style.setProperty('--ry',(x*7).toFixed(2)+'deg');el.style.setProperty('--rx',(-y*7).toFixed(2)+'deg');q=null;});
    },{passive:true});
    el.addEventListener('mouseleave',function(){el.classList.remove('is-tilting');el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg');});
  });

  /* cursor bubble */
  var cur=page.querySelector('.v3-cursor'), label=cur&&cur.querySelector('span'), cq=null, cx=0, cy=0;
  if(cur){
    window.addEventListener('mousemove',function(e){cx=e.clientX;cy=e.clientY; if(cq) return; cq=requestAnimationFrame(function(){cur.style.setProperty('--cx',cx+'px');cur.style.setProperty('--cy',cy+'px');cq=null;});},{passive:true});
    $$('[data-cursor]',page).forEach(function(el){
      el.addEventListener('mouseenter',function(){label.textContent=el.getAttribute('data-cursor');cur.classList.add('is-on');});
      el.addEventListener('mouseleave',function(){cur.classList.remove('is-on');});
    });
  }

  /* magnetic buttons */
  $$('.lx-btn',page).forEach(function(b){
    var q=null;
    b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      if(q) return; q=requestAnimationFrame(function(){b.style.setProperty('--mgx',(x*.18).toFixed(1)+'px');b.style.setProperty('--mgy',(y*.25).toFixed(1)+'px');q=null;});},{passive:true});
    b.addEventListener('mouseleave',function(){b.style.setProperty('--mgx','0px');b.style.setProperty('--mgy','0px');});
  });

  /* results section scroll progress */
  var res=page.querySelector('.v3-results');
  if(res){var rq=false; window.addEventListener('scroll',function(){ if(rq) return; rq=true; requestAnimationFrame(function(){rq=false;var r=res.getBoundingClientRect(),vh=innerHeight; if(r.bottom<0||r.top>vh) return; var p=Math.min(1,Math.max(0,(vh-r.top)/(r.height+vh))); res.style.setProperty('--sp',p.toFixed(3));});},{passive:true});}
})();
