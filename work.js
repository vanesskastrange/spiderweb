'use strict';
(() => {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  for(const player of document.querySelectorAll('.build-device video')){
    let visible=false,override=false,paused=false;
    const sync=()=>{
      if(!visible||document.hidden||paused||(motion.matches&&!override)||document.documentElement.classList.contains('sw-loading')) player.pause();
      else player.play().catch(()=>{});
    };
    function toggle(){
      override=true;
      paused=!player.paused;
      sync();
    }
    player.addEventListener('click',toggle);
    player.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}});
    document.addEventListener('spider:intro-end',sync);
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',()=>{override=false;sync()});
    if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{threshold:.22}).observe(player);
    else{visible=true;sync()}
  }
})();
