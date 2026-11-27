(()=>{
  const bubble=document.querySelector('.idle-hello');
  let timer, greetingEnd, flip, nextIsFlip=true;
  function place(){
    if(bubble.hidden)return;
    const px=Math.max(8,Math.min(innerWidth-bubble.offsetWidth-8,x+8));
    const py=Math.max(8,Math.min(innerHeight-bubble.offsetHeight-8,y-pika.clientWidth*.5-bubble.offsetHeight));
    bubble.style.transform='translate('+px+'px,'+py+'px)';
    requestAnimationFrame(place);
  }
  function tick(){
    const model=window.playIn3D && document.documentElement.dataset.scene==='ready'
      ?document.querySelector('.cursor').previousElementSibling:pika;
    if(nextIsFlip){
      const actor=model?.tagName==='CANVAS'?model:pika;
      flip=actor.animate([{transform:'rotate(0deg)',offset:0},{transform:'rotate(-12deg)',offset:.13},{transform:'rotate(360deg)',offset:1}],{composite:'add',duration:740,easing:'cubic-bezier(.45,.02,.22,1)'});
    }else{
      bubble.hidden=false;place();greetingEnd=setTimeout(()=>bubble.hidden=true,1450);
    }
    nextIsFlip=!nextIsFlip;timer=setTimeout(tick,2000);
  }
  function reset(){
    clearTimeout(timer);clearTimeout(greetingEnd);flip?.cancel();bubble.hidden=true;nextIsFlip=true;
    if(!document.hidden)timer=setTimeout(tick,2000);
  }
  for(const event of ['pointermove','pointerdown','pointerup','keydown'])addEventListener(event,reset,true);
  document.addEventListener('visibilitychange',reset);reset();
})();
