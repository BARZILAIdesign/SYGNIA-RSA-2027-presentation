/* Phone support: upright layout, touch bar, load-as-you-go images, one video at a time. */
(function(){
  var root=document.documentElement,idx=0,bar,num,prev,next,mode=null;
  function deck(){return document.querySelector('deck-stage');}
  function slides(){return [].slice.call(document.querySelectorAll('section[data-label]'));}
  function setSrc(im){
    var s=im.getAttribute('data-src');if(!s)return;
    if(mode==='p'&&/render-[ab]-/.test(s))s=s.replace('assets/','assets/m/');
    if(im.getAttribute('src')!==s)im.setAttribute('src',s);
  }
  function load(all){
    slides().forEach(function(s,i){
      if(all||(i>=idx-1&&i<=idx+2))[].forEach.call(s.querySelectorAll('img[data-src]'),setSrc);
    });
  }
  function videos(){
    slides().forEach(function(s,i){
      [].forEach.call(s.querySelectorAll('video'),function(v){
        v.muted=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
        if(i!==idx){if(!v.paused)v.pause();}
        else if(v.paused){var p=v.play();if(p&&p.catch)p.catch(function(){});}
      });
    });
  }
  function paint(){
    if(!bar)return;var t=slides().length||26;
    num.innerHTML='<b>'+(idx+1)+'</b> / '+t;prev.disabled=idx===0;next.disabled=idx===t-1;
  }
  function layout(){
    var d=deck();if(!d)return;
    var w=window.innerWidth,h=window.innerHeight,touch=window.matchMedia('(hover:none),(pointer:coarse)').matches;
    var p=h/w>1.15&&(touch||w<=820),m=p?'p':'l';
    if(p){
      var H=Math.max(1240,Math.min(2400,Math.round(1080*h/w)));
      root.setAttribute('data-portrait','');
      root.style.setProperty('--ps',Math.max(.7,Math.min(1.3,(H-930)/712)).toFixed(3));
      if(d.getAttribute('height')!==String(H)||d.getAttribute('width')!=='1080'){d.setAttribute('width','1080');d.setAttribute('height',String(H));}
    }else{
      root.removeAttribute('data-portrait');
      if(d.getAttribute('width')!=='1920'){d.setAttribute('width','1920');d.setAttribute('height','1080');}
    }
    if(m!==mode){mode=m;slides().forEach(function(s){[].forEach.call(s.querySelectorAll('img[src][data-src]'),setSrc);});load();}
  }
  function build(){
    bar=document.createElement('nav');bar.id='m-bar';bar.setAttribute('aria-label','Slides');
    var a=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';};
    bar.innerHTML='<button type="button" data-a="i">INDEX</button><div class="grp"><button type="button" data-a="p" aria-label="Previous slide">'+a('M15 5l-7 7 7 7')+'</button><span class="n"></span><button type="button" data-a="n" aria-label="Next slide">'+a('M9 5l7 7-7 7')+'</button></div>';
    document.body.appendChild(bar);num=bar.querySelector('.n');prev=bar.querySelector('[data-a=p]');next=bar.querySelector('[data-a=n]');
    bar.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b||b.disabled)return;var d=deck(),k=b.getAttribute('data-a');
      d.goTo(k==='i'?1:idx+(k==='n'?1:-1));
    });
    paint();
  }
  document.addEventListener('slidechange',function(e){
    if(e.detail&&typeof e.detail.index==='number')idx=e.detail.index;load();videos();paint();
  });
  document.addEventListener('play',function(e){var v=e.target,s=v.closest&&v.closest('section');if(s&&slides().indexOf(s)!==idx)v.pause();},true);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)videos();});
  window.addEventListener('pageshow',function(){layout();videos();});
  window.addEventListener('beforeprint',function(){load(true);});
  function again(){layout();setTimeout(function(){layout();window.dispatchEvent(new Event('resize'));},350);}
  window.addEventListener('resize',layout);window.addEventListener('orientationchange',again);
  /* Scroll = change slide: touchpad, mouse wheel, and up/down swipe on phones. */
  function zoomed(){return window.visualViewport&&window.visualViewport.scale>1.05;}
  function step(d){var k=deck(),i=idx+d;if(k&&k.goTo&&i>=0&&i<slides().length)k.goTo(i);}
  var sum=0,last=0,lastT=0,until=0,spent=false;
  window.addEventListener('wheel',function(e){
    if(e.ctrlKey||e.metaKey||zoomed())return;
    e.preventDefault();
    var u=e.deltaMode===1?33:e.deltaMode===2?400:1,x=e.deltaX*u,y=e.deltaY*u,v=Math.abs(y)>=Math.abs(x)?y:x,m=Math.abs(v),now=Date.now();
    if(!m)return;
    var fresh=now-lastT>180;
    if(fresh){sum=0;spent=false;until=0;}
    else if(spent&&now>until&&((m>last*1.35&&m>14)||(m>=100&&m===last)||v*sum<0)){sum=0;spent=false;}
    last=m;lastT=now;
    if(spent||now<until)return;
    sum+=v;
    if(Math.abs(sum)>=28){spent=true;until=now+650;step(sum>0?1:-1);}
  },{passive:false});
  var sx=0,sy=0,st=0;
  document.addEventListener('touchstart',function(e){if(e.touches.length!==1||zoomed()){st=0;return;}sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now();},{passive:true});
  document.addEventListener('touchend',function(e){
    if(!st||Date.now()-st>800)return;st=0;var c=e.changedTouches[0],dx=c.clientX-sx,dy=c.clientY-sy;
    if(Math.abs(dy)>48&&Math.abs(dy)>Math.abs(dx)*1.4)step(dy<0?1:-1);
  },{passive:true});
  var n=0,t=setInterval(function(){
    if(slides().length&&deck()&&deck().goTo){clearInterval(t);
      var act=slides().findIndex(function(s){return s.hasAttribute('data-deck-active');});if(act>=0)idx=act;
      build();layout();load();videos();window.dispatchEvent(new Event('resize'));}
    else if(++n>400)clearInterval(t);
  },50);
})();
