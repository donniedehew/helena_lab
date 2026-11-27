const rail=document.querySelector('#rail');
function sizeRail(){
  const w=innerWidth,h=innerHeight,inset=Math.min(24,w*.035),mid=w/2,gap=Math.min(68,w*.12),base=h-inset-12,slope=.105;
  const edge=base-(mid-gap-inset)*slope,r=18;
  const line=`M ${mid-gap+3} ${base+7} Q ${mid-gap+2} ${base+1} ${mid-gap-4} ${base-.42}
  L ${inset+r} ${edge+r*slope} Q ${inset} ${edge} ${inset} ${edge-r}
  V ${inset+r} Q ${inset} ${inset} ${inset+r} ${inset}
  H ${w-inset-r} Q ${w-inset} ${inset} ${w-inset} ${inset+r}
  V ${edge-r} Q ${w-inset} ${edge} ${w-inset-r} ${edge+r*slope}
  L ${mid+gap+4} ${base-.42} Q ${mid+gap-2} ${base+1} ${mid+gap-3} ${base+7}`;
  rail.setAttribute('viewBox',`0 0 ${w} ${h}`);
  rail.querySelector('.band').setAttribute('d',line+` V ${h} H ${w} V 0 H 0 V ${h} H ${mid-gap+3} Z`);
  for(const path of rail.querySelectorAll('.edge,.glint'))path.setAttribute('d',line);
}
sizeRail();addEventListener('resize',sizeRail);
modeButton.addEventListener('click',()=>{cursor.src=window.playIn3D?'assets/jigglypuff-luz.svg':'assets/cursor.svg'});
