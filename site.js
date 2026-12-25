(function(){
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection&&navigator.connection.saveData);
  var vids=[].slice.call(document.querySelectorAll('video'));
  // Only one video plays at a time.
  vids.forEach(function(v){v.addEventListener('play',function(){vids.forEach(function(o){if(o!==v&&!o.paused){o._auto=true;o.pause()}})});
    // A pause by the visitor is respected: the page does not start that video again.
    v.addEventListener('pause',function(){if(!v._auto&&!v.ended){v._held=true}v._auto=false})});
  // Controls sit under the video so they never cover the captions.
  vids.forEach(function(v){var c=v.parentNode.querySelector('.ctl'),b=c.querySelector('.pp'),r=c.querySelector('input'),f=c.querySelector('.fs');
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
    var links={};document.querySelectorAll('.ruler a').forEach(function(a){links[a.hash.slice(1)]=a});
    var bands=new IntersectionObserver(function(es){es.forEach(function(e){var a=links[e.target.id];
      if(e.isIntersecting){a.setAttribute('aria-current','true');a.style.setProperty('--now',getComputedStyle(e.target).backgroundColor)}else{a.removeAttribute('aria-current')}})},{rootMargin:'-50% 0px -50% 0px'});
    document.querySelectorAll('.band').forEach(function(b){bands.observe(b)});
  }
  var d=document.getElementById('cert');
  if(d.showModal){document.querySelectorAll('[data-cert]').forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();var i=d.querySelector('img');i.src=a.href;i.alt=a.querySelector('img').alt;d.showModal()})});
    d.addEventListener('click',function(e){if(e.target===d){d.close()}})}
})();
