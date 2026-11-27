import {cp,readFile,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {build} from 'esbuild';

await cp('public','dist',{recursive:true});
const assets='dist/assets/';
await build({entryPoints:['src/scene.js'],bundle:true,minify:true,outfile:assets+'posture-balls.js'});
for(const [name,tag,count] of [['pikachu','pika',1],['pokeballs','balls',12]]){
  const model=await readFile(assets+name+'.glb');
  const compressed=gzipSync(model,{level:9});
  for(let i=0;i<count;i++){
    const portion=data=>data.subarray(Math.floor(data.length*i/count),Math.floor(data.length*(i+1)/count));
    const key=tag+i;
    await writeFile(assets+key+'.js','(window.modelPieces??={})['+JSON.stringify(key)+']="'+portion(model).toString('base64')+'";');
    if(name==='pokeballs')await writeFile(assets+'balls-'+i+'.bin',portion(compressed));
  }
}
