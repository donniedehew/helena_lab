import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const loader=new GLTFLoader();
async function primaryLoad(id){
 if(id==='character')return loader.loadAsync('assets/pikachu.glb');
 if(typeof DecompressionStream==='undefined')return loader.loadAsync('assets/pokeballs.glb');
 const parts=await Promise.all(Array.from({length:12},async(_,i)=>{const response=await fetch('assets/balls-'+i+'.bin');if(!response.ok)throw new Error('Poké Balls '+i);return response.arrayBuffer()}));
 return loader.parseAsync(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),'');
}
async function load(id){
 try{return await primaryLoad(id)}catch(error){
 const tag=id==='character'?'pika':'balls',count=id==='character'?1:12;
 const pieces=await Promise.all(Array.from({length:count},(_,i)=>new Promise((resolve,reject)=>{const key=tag+i,el=document.createElement('script');el.src='assets/'+key+'.js';el.onload=()=>{resolve(Uint8Array.from(atob(window.modelPieces[key]),c=>c.charCodeAt(0)));delete window.modelPieces[key];el.remove()};el.onerror=reject;document.head.append(el)})));
 return loader.parseAsync(await new Blob(pieces).arrayBuffer(),'');
 }}
function studio(){
  const scene=new T.Scene();
  scene.add(new T.HemisphereLight(0xfffaf0,0xffe4ad,2));
  const light=new T.DirectionalLight(0xffffff,2);light.position.set(-3,6,7);scene.add(light);return scene;
}
async function setup(){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  const camera=new T.OrthographicCamera(-3,3,3,-3,.1,100);
  camera.position.set(0,1,12);camera.lookAt(0,0,0);
  const character=(await load('character')).scene;
  const scene=studio();scene.add(character);character.position.y=-2.4;
  const meshes=[];character.traverse(obj=>{
    if(!obj.isMesh)return;
    const pos=obj.geometry.attributes.position;
    meshes.push({pos,original:Float32Array.from({length:pos.count*3},(_,i)=>pos.getComponent(Math.floor(i/3),i%3)),part:obj.material.name});
  });
  const canvas=renderer.domElement;canvas.style.cssText='position:absolute;pointer-events:none;width:var(--character-size,clamp(220px,47vmin,520px));aspect-ratio:1;top:0;left:0';document.body.insertBefore(canvas,cursor);
  function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(canvas.clientWidth,canvas.clientWidth,false)}
  resize();addEventListener('resize',resize);let lastTap=-2000,angle=0;
  addEventListener('pointerdown',()=>lastTap=performance.now());
  let prevX=x,prevY=y,prevMs=0;
  const bend=new T.Vector2(),bendRate=new T.Vector2();
  function animate(ms){if(!window.playIn3D){requestAnimationFrame(animate);return}
    const t=ms/1000,joy=Math.max(0,1-(ms-lastTap)/750);
    const elapsed=(ms-prevMs)/1000;
    const dt=Math.max(.001,Math.min(.04,elapsed));
    const vx=elapsed>.1?0:(x-prevX)/dt;
    const vy=elapsed>.1?0:(y-prevY)/dt;
    prevX=x;prevY=y;prevMs=ms;
    const speed=Math.hypot(vx,vy)/Math.max(125,canvas.clientWidth);
    const side=.18*Math.tanh(vx/Math.max(125,canvas.clientWidth))+.012*Math.sin(t*2);
    const forward=-.085*Math.tanh(speed)+.075*Math.tanh(vy/Math.max(125,canvas.clientWidth))+.013*Math.sin(t*2.6);
    for(let k=0;k<4;k++){
      const h=dt/4;
      bendRate.x+=((side-bend.x)*135-bendRate.x*14)*h;
      bendRate.y+=((forward-bend.y)*135-bendRate.y*14)*h;
      bend.addScaledVector(bendRate,h);
    }
    const gaze=Math.tanh((tx-x)/90);
    angle+=(gaze*.64-angle)*.09;character.rotation.y=angle;
    const moving=Math.min(1,Math.hypot(tx-x,ty-y)/160);
    const step=Math.sin(t*10)*moving;
    for(const {pos,original,part} of meshes){
      for(let i=0;i<pos.count;i++){
        const a=original[i*3],b=original[i*3+1],c=original[i*3+2];
        let u=a,v=b,w=c;
        if(part.includes('Eye')){
          u+=gaze*.024;w=3.8+(c-3.8)*(1-.94*Math.pow(Math.max(0,Math.cos(t*1.82)),220));v-=.01;
        }else if(part.includes('Mouth')){
          u*=1+.10*joy;w+=joy*(Math.abs(a)*.16-.025);
        }else if(!part.includes('Hoho')){
          const ear=Math.max(0,c-4.06)*Math.min(1,Math.abs(a));
          u+=ear*(Math.sin(t*4+Math.sign(a))*.16+gaze*.10);w+=ear*joy*.14;
          u+=Math.max(0,b-1)*Math.sin(t*4-.4)*.23;
          const foot=Math.max(0,1-c/.55);v+=foot*Math.sign(a)*step*.19;
          const arm=Math.max(0,1-Math.abs(c-2.42)/.49)*Math.max(0,-b-.93)*Math.abs(a);
          w+=arm*(Math.sign(a)*step*.25+joy*.48);
        }
        // Distribute the turn through the torso and carry the whole head rigidly above it.
        const height=Math.max(0,w-.55),arc=Math.min(height,2.35),above=height-arc;
        const weight=arc/2.35,lever=arc*weight*.5+above;
        const tiltX=bend.x*weight,tiltY=bend.y*weight;
        pos.setXYZ(i,u+lever*bend.x,v+lever*bend.y,w-tiltX*u-tiltY*v);
      }
      pos.needsUpdate=true;
    }
    const size=canvas.clientWidth,hop=Math.abs(step)*4+Math.sin(joy*Math.PI)*14;
    canvas.style.transform='translate('+(x-size/2)+'px,'+(y-size/2-hop)+'px)';
    renderer.render(scene,camera);pika.style.visibility='hidden';document.documentElement.dataset.scene='ready';requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
  const collection=(await load('collection')).scene;
  const root=collection.getObjectByName('GLTF_SceneRootNode'),groups=new Map();
  // These accessories have independent pivots in the collection GLB.
  const accessoryOwners={
    Esfera032_15:'Esfera017_12',
    Cola_26:'Bola_23',
    Orejas_27:'Bola_23'
  };
  const parts=new Map(root.children.map(piece=>[piece.name,piece]));
  for(const piece of [...root.children]){
    const owner=parts.get(accessoryOwners[piece.name]) || piece;
    const key=[owner.position.x,owner.position.z].map(n=>n.toFixed(2)).join(',');
    if(!groups.has(key))groups.set(key,new T.Group());
    groups.get(key).add(piece);
  }
  const rain=studio(), lens=new T.OrthographicCamera(0,1,1,0,.1,1000);
  lens.position.z=400;
  const trailRenderer=new T.WebGLRenderer({alpha:true,antialias:true});
  const layer=trailRenderer.domElement;
  layer.style.cssText='position:absolute;inset:0;pointer-events:none;width:100%;height:100%';
  document.body.insertBefore(layer,canvas);
  function fitTrail(){
    trailRenderer.setPixelRatio(Math.min(1.5,devicePixelRatio));
    trailRenderer.setSize(innerWidth,innerHeight,false);
    lens.right=innerWidth;lens.top=innerHeight;lens.updateProjectionMatrix();
  }
  fitTrail();addEventListener('resize',fitTrail);
    const ns='http://www.w3.org/2000/svg';
  const frame=document.createElementNS(ns,'svg'),rim=document.createElementNS(ns,'path');
  frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  frame.setAttribute('aria-hidden','true');frame.append(rim);layer.before(frame);
  rim.setAttribute('fill','none');rim.setAttribute('stroke','#d5ae49');rim.setAttribute('stroke-width','2');rim.setAttribute('stroke-linecap','round');
  frame.insertAdjacentHTML('afterbegin','<defs><linearGradient id="gold" x2="0.26" y2="1"><stop stop-color="#edce68"/><stop offset=".48" stop-color="#e7c35b"/><stop offset="1" stop-color="#d6af49"/></linearGradient></defs>');
  const band=document.createElementNS(ns,'path'),bevel=rim.cloneNode();
  band.setAttribute('fill','url(#gold)');bevel.setAttribute('stroke','#fff0a2');
  frame.insertBefore(band,rim);frame.insertBefore(bevel,rim);
  let inset,base,gap,slope,mid;
  function layout(){
    const w=innerWidth,h=innerHeight;
    inset=Math.min(24,w*.035);mid=w/2;gap=Math.min(68,w*.12);base=h-inset-12;slope=.105;
    const edge=base-(mid-gap-inset)*slope,r=18;
    frame.setAttribute('viewBox',[0,0,w,h].join(' '));
    rim.setAttribute('d',[
      'M',mid-gap+3,base+7,'Q',mid-gap+2,base+1,mid-gap-4,base-.42,
      'L',inset+r,edge+r*slope,'Q',inset,edge,inset,edge-r,
      'V',inset+r,'Q',inset,inset,inset+r,inset,
      'H',w-inset-r,'Q',w-inset,inset,w-inset,inset+r,
      'V',edge-r,'Q',w-inset,edge,w-inset-r,edge+r*slope,
      'L',mid+gap+4,base-.42,'Q',mid+gap-2,base+1,mid+gap-3,base+7
    ].join(' '));
    const contour=rim.getAttribute('d');
    band.setAttribute('d',contour+' V '+h+' H '+w+' V 0 H 0 V '+h+' H '+(mid-gap+3)+' Z');
    bevel.setAttribute('d',contour);bevel.setAttribute('transform','translate(0 1.5)');
  }
  layout();addEventListener('resize',layout);
  const pool=[];
  for(const group of groups.values()){
    const box=new T.Box3().setFromObject(group), size=box.getSize(new T.Vector3());
    group.position.sub(box.getCenter(new T.Vector3()));
    const normalized=new T.Group();normalized.add(group);normalized.scale.setScalar(1/Math.max(size.x,size.y,size.z));
    for(let i=0;i<10;i++){
      const model=new T.Group();model.add(normalized.clone(true));model.visible=false;rain.add(model);
      pool.push({model,birth:-Infinity});
    }
  }
  let lastX,lastY,lastTime=0;
  function emit(px,py,now){
    const available=pool.filter(item=>!item.model.visible);
    const item=available.length?available[Math.floor(Math.random()*available.length)]:pool.reduce((a,b)=>a.birth<b.birth?a:b);
    Object.assign(item,{px,py,birth:now,drift:(Math.random()-.5)*90,spin:(Math.random()-.5)*9,size:42+Math.random()*28});
        item.size=Math.min(item.size*Math.min(1,Math.min(innerWidth,innerHeight)/580),gap*1.22);
    item.radius=item.size*.47;item.vx=(Math.random()-.5)*110;item.vy=10;item.falling=false;
    item.model.visible=true;item.model.rotation.set(.18,Math.random()*3,.05);
    item.model.position.set(px,innerHeight-py,0);item.model.scale.setScalar(item.size);
  }
  let distanceMoved=0, lastEmission=-Infinity;
  function scatter(e){if(!window.playIn3D || e.target.closest?.("#display-mode"))return;
    if(!e.isPrimary)return;
    const now=performance.now(),px=e.clientX,py=e.clientY-(e.pointerType==='touch'?cursor.clientWidth*.54:0);
    const fresh=lastX===undefined || now-lastTime>180 || e.type==='pointerdown';
    distanceMoved=fresh?22:Math.min(22,distanceMoved+Math.hypot(px-lastX,py-lastY));
    lastX=px;lastY=py;lastTime=now;
  }
  function release(now){
    if(distanceMoved<22 || now-lastTime>110 || now-lastEmission<85)return;
    emit(lastX,lastY,now);
    distanceMoved=0;lastEmission=now;
  }
  addEventListener('pointermove',scatter);addEventListener('pointerdown',scatter);
  document.documentElement.dataset.trail='ready';
  let previousTime=performance.now(), accumulator=0;
  function integrate(active,dt){
    for(const ball of active){
      ball.vy+=900*dt;ball.px+=ball.vx*dt;ball.py+=ball.vy*dt;
    }
    for(let pass=0;pass<3;pass++){
      for(let i=0;i<active.length;i++){
        const a=active[i];if(a.falling)continue;
        for(let j=i+1;j<active.length;j++){
          const b=active[j];if(b.falling)continue;
          const dx=b.px-a.px,dy=b.py-a.py,reach=a.radius+b.radius;
          if(Math.abs(dx)>=reach||Math.abs(dy)>=reach)continue;
          const distance=Math.hypot(dx,dy);if(distance>=reach)continue;
          const nx=distance?dx/distance:1,ny=distance?dy/distance:0, push=(reach-distance)*.5;
          a.px-=push*nx;a.py-=push*ny;b.px+=push*nx;b.py+=push*ny;
          const closing=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
          if(closing>0){const impulse=closing*.56;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny}
        }
      }
      for(const a of active){
        if(a.falling)continue;
        const left=inset+a.radius,right=innerWidth-left;
        if(a.px<left){a.px=left;a.vx=Math.abs(a.vx)*.55}
        if(a.px>right){a.px=right;a.vx=-Math.abs(a.vx)*.55}
        if(a.py<inset+a.radius){a.py=inset+a.radius;a.vy=Math.abs(a.vy)*.5}
        const dist=Math.abs(a.px-mid),dir=a.px<mid?1:-1;
        if(dist<gap && a.py>base){a.falling=true;continue}
        const end=Math.max(0,gap-dist);
        if(end>=a.radius)continue;
        const floor=base-Math.max(0,dist-gap)*slope-Math.sqrt(a.radius*a.radius-end*end);
        if(a.py>=floor){
          a.py=floor;
          const tilt=end?end/Math.max(1,base-floor):slope;
          const nx=dir*tilt/Math.hypot(1,tilt),ny=-1/Math.hypot(1,tilt);
          const vn=a.vx*nx+a.vy*ny;
          if(vn<0){const bounce=vn < -90?.34:0;a.vx-=(1+bounce)*vn*nx;a.vy-=(1+bounce)*vn*ny}
        }
      }
    }
  }
  function draw(now){if(!window.playIn3D){previousTime=now;requestAnimationFrame(draw);return}
    release(now);
    const active=pool.filter(a=>a.model.visible);
    accumulator+=Math.min(.045,(now-previousTime)/1000);previousTime=now;
    while(accumulator>=1/90){integrate(active,1/90);accumulator-=1/90}
    for(const a of active){
      if(a.py>innerHeight+a.radius){a.model.visible=false;continue}
      const shrink=a.falling?Math.max(.05,1-(a.py-base)/(innerHeight-base+a.radius)):1;
      a.model.position.set(a.px,innerHeight-a.py,0);
      a.model.rotation.z-=a.vx*.00055;a.model.rotation.y+=a.spin*.005;
      a.model.scale.setScalar(a.size*shrink);
    }
    trailRenderer.render(rain,lens);requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
setup().catch(console.error);






