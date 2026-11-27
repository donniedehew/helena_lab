const modeButton=document.getElementById('display-mode');
window.playIn3D=true;
let previousBall=null;
modeButton.addEventListener('click',()=>{
  window.playIn3D=!window.playIn3D;
  modeButton.setAttribute('aria-checked',String(window.playIn3D));
  document.documentElement.classList.toggle('vector',!window.playIn3D);
  previousBall=null;
});
for(const eventType of ['pointerdown','pointermove']){
  modeButton.addEventListener(eventType,event=>event.stopPropagation());
}
function vectorTrail(event){
  if(window.playIn3D || !event.isPrimary)return;
  const now=performance.now(),px=event.clientX,py=event.clientY-(event.pointerType==='touch'?cursor.clientHeight*.54:0);
  if(previousBall && now-previousBall.time<85)return;
  if(event.type!=='pointerdown' && previousBall && Math.hypot(px-previousBall.x,py-previousBall.y)<22)return;
  previousBall={x:px,y:py,time:now};
  const colors=['#ed5148','#528fce','#956ab8','#edb849'];
  const color=colors[Math.floor(Math.random()*colors.length)];
  const ball=document.createElementNS('http://www.w3.org/2000/svg','svg');
  ball.setAttribute('viewBox','0 0 32 32');ball.setAttribute('aria-hidden','true');
  ball.classList.add('vector-ball');ball.style.left=px+'px';ball.style.top=py+'px';
  ball.innerHTML='<circle cx="16" cy="16" r="14" fill="#fff9e4" stroke="#403b43" stroke-width="2"/><path d="M2 16a14 14 0 0 1 28 0z" fill="'+color+'" stroke="#403b43" stroke-width="2"/><circle cx="16" cy="16" r="4" fill="#fff9e4" stroke="#403b43" stroke-width="2"/>';
  document.body.append(ball);
  const drift=Math.random()*50-25;
  ball.animate([{transform:'translate(-50%,-50%)'},{transform:'translate(calc(-50% + '+drift+'px),58px) rotate(130deg) scale(.55)',opacity:0}],{duration:650,easing:'ease-out'}).onfinish=()=>ball.remove();
}
addEventListener('pointerdown',vectorTrail);addEventListener('pointermove',vectorTrail);
