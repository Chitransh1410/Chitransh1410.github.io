(function(){
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection&&navigator.connection.saveData);
  var vids=[].slice.call(document.querySelectorAll('video'));
  // Only one video plays at a time.
  vids.forEach(function(v){v.addEventListener('play',function(){vids.forEach(function(o){if(o!==v&&!o.paused){o._auto=true;o.pause()}})});
    // A pause by the visitor is respected: the page does not start that video again.
    v.addEventListener('pause',function(){if(!v._auto&&!v.ended){v._held=true}v._auto=false})});
  // Controls sit under the video so they never cover the captions.
  vids.forEach(function(v){var c=(v.closest('.tv')||v.parentNode).querySelector('.ctl'),b=c.querySelector('.pp'),r=c.querySelector('input'),f=c.querySelector('.fs');
    v.controls=false;c.hidden=false;
    function flip(){if(v.paused){v._held=false;v.play().catch(function(){})}else{v.pause()}}
    b.onclick=flip;v.onclick=flip;
    function label(){b.textContent=v.ended?'Replay':v.paused?'Play':'Pause'}
    ['play','pause','ended'].forEach(function(e){v.addEventListener(e,label)});
    v.addEventListener('timeupdate',function(){if(v.duration){r.value=v.currentTime/v.duration*1000}});
    r.oninput=function(){if(v.duration){v.currentTime=r.value/1000*v.duration;label()}else{v.load();v.addEventListener('loadedmetadata',function(){v.currentTime=r.value/1000*v.duration},{once:true})}};
    if(v.requestFullscreen){f.onclick=function(){v.requestFullscreen()}}else if(v.webkitEnterFullscreen){f.onclick=function(){v.webkitEnterFullscreen()}}else{f.hidden=true}});
  if('IntersectionObserver' in window){
    if(!still){var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
      if(e.isIntersecting){if(!v._held&&!v.ended){v.play().catch(function(){})}}
      else if(!v.paused){v._auto=true;v.pause()}})},{threshold:.6});
      document.querySelectorAll('video[data-auto]').forEach(function(v){io.observe(v)})}
  }
  // Home: draw the lines from each data source, through a tool, to the people who use it.
  var map=document.querySelector('.map');
  if(map){var svg=map.querySelector('svg'),NS='http://www.w3.org/2000/svg',tools=[].slice.call(map.querySelectorAll('.tool')),
      say=document.querySelector('.say span'),more=document.querySelector('.say a'),cur=0,held=false,seen=false;
    var get=function(k,id){return map.querySelector('[data-'+k+'="'+id+'"]')};
    function curve(a,b){var m=map.getBoundingClientRect(),p=a.getBoundingClientRect(),q=b.getBoundingClientRect(),x1=p.right-m.left,y1=p.top+p.height/2-m.top,x2=q.left-m.left,y2=q.top+q.height/2-m.top,h=(x2-x1)/2;
      return 'M'+x1+' '+y1+'C'+(x1+h)+' '+y1+' '+(x2-h)+' '+y2+' '+x2+' '+y2}
    function draw(){svg.textContent='';var top=[];tools.forEach(function(t,i){
        var ends=t.dataset.from.split(' ').map(function(id){return [get('src',id),t,0]}).concat(t.dataset.to.split(' ').map(function(id){return [t,get('use',id),1]}));
        ends.forEach(function(e){var p=document.createElementNS(NS,'path');p.setAttribute('d',curve(e[0],e[1]));if(i===cur){p.setAttribute('class','on');top.push([p,e[2]])}else{svg.appendChild(p)}})});
      top.forEach(function(t){svg.appendChild(t[0]);if(still){return}
        var c=document.createElementNS(NS,'circle');c.setAttribute('r','5');c.style.display='none';svg.appendChild(c);
        var d=t[0].getAttribute('d'),L=t[0].getTotalLength();dots.push({c:c,p:t[0],L:L,o:t[1]})})}
    var dots=[];
    function pick(i){cur=i;dots=[];var t=tools[i];map.querySelectorAll('.on').forEach(function(e){if(e.classList.contains('node')){e.classList.remove('on')}});
      t.classList.add('on');t.dataset.from.split(' ').forEach(function(id){get('src',id).classList.add('on')});t.dataset.to.split(' ').forEach(function(id){get('use',id).classList.add('on')});
      say.textContent=t.textContent+': '+t.dataset.say.charAt(0).toLowerCase()+t.dataset.say.slice(1)+'.';more.href=t.href;draw()}
    var touch=matchMedia('(hover: none)').matches;
    tools.forEach(function(t,i){var go=function(){held=true;if(cur!==i||!t.classList.contains('on')){pick(i)}};
      t.addEventListener('mouseenter',go);t.addEventListener('focus',go);
      // On a touch screen the first tap shows the path; the link under the map opens the project.
      t.addEventListener('click',function(e){if(touch){e.preventDefault();go()}})});
    pick(0);addEventListener('resize',function(){dots=[];draw()});if(document.fonts){document.fonts.ready.then(function(){dots=[];draw()})}
    if(!still){new IntersectionObserver(function(es){seen=es[0].isIntersecting;if(seen){requestAnimationFrame(tick)}}).observe(map);
      setInterval(function(){if(seen&&!held&&!document.hidden){pick((cur+1)%tools.length)}},4200)}
    function tick(now){if(!seen){return}var k=(now/2400)%1;dots.forEach(function(d){var f=d.o?k*2-1:k*2,show=f>=0&&f<=1;d.c.style.display=show?'':'none';if(show){var q=d.p.getPointAtLength(f*d.L);d.c.setAttribute('cx',q.x);d.c.setAttribute('cy',q.y)}});requestAnimationFrame(tick)}
  }
  // Links inside the page glide instead of jumping. Any wheel, touch or key press hands control back.
  window.glideTo=function(y,done){var from=scrollY,d=y-from,ms=still?0:Math.min(1500,650+Math.abs(d)*.22),t0=performance.now(),off=false,ev=['wheel','touchstart','keydown'];
    function stop(){off=true}ev.forEach(function(n){addEventListener(n,stop,{passive:true})});
    (function step(n){var k=ms?Math.min(1,Math.max(0,(n-t0)/ms)):1,e=k<.5?8*k*k*k*k:1-Math.pow(-2*k+2,4)/2;if(!off){scrollTo(0,from+d*e)}
      if(k<1&&!off){requestAnimationFrame(step)}else{ev.forEach(function(n){removeEventListener(n,stop)});if(done){done()}}})(t0)};
  document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var t=document.querySelector(a.getAttribute('href'));if(!t){return}e.preventDefault();history.replaceState(null,'',a.getAttribute('href'));
    glideTo(t.getBoundingClientRect().top+scrollY-(t.id==='team'?0:66),function(){t.setAttribute('tabindex','-1');t.focus({preventScroll:true})})})});
  // Home: the list beside the screen changes the video, and the next one starts when one ends.
  var scr=document.getElementById('screen');
  if(scr){var sv=scr.querySelector('video'),src=sv.querySelector('source'),ch=[].slice.call(scr.querySelectorAll('.chan button')),on=0,
      pickCh=function(i,play){on=i;ch.forEach(function(b,j){b.setAttribute('aria-pressed',j===i)});sv.style.opacity=.15;
        setTimeout(function(){var k=ch[i].dataset.k;sv.poster='media/analyst/'+k+'.jpg';src.src='media/analyst/'+k+'.mp4';sv.setAttribute('aria-label',ch[i].innerText.replace(/\n+/g,': '));sv.load();sv.style.opacity=1;if(play){sv._held=false;sv.play().catch(function(){})}},still?0:260)};
    ch.forEach(function(b,i){b.addEventListener('click',function(){pickCh(i,true)})});
    sv.addEventListener('ended',function(){if(!still){setTimeout(function(){if(sv.ended){pickCh((on+1)%ch.length,true)}},1200)}})}
  // Work page: cards lean towards the pointer.
  if(!still&&matchMedia('(hover: hover)').matches){document.querySelectorAll('.list article,.lean').forEach(function(a){
    a.addEventListener('pointermove',function(e){var r=a.getBoundingClientRect();a.style.transform='rotateY('+((e.clientX-r.left)/r.width-.5)*7+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*6+'deg)'});
    a.addEventListener('pointerleave',function(){a.style.transform=''})})}
  var d=document.getElementById('cert');
  if(d&&d.showModal){document.querySelectorAll('[data-cert]').forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();var i=d.querySelector('img');i.src=a.href;i.alt=a.querySelector('img').alt;d.showModal()})});
    d.addEventListener('click',function(e){if(e.target===d){d.close()}})}
})();
