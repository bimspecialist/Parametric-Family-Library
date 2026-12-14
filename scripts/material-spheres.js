import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {presets,normalizeMaterial} from '../assets/material-presets.js';
import {patternCanvas} from '../assets/material-pattern.js';
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setSize(512,512);
renderer.toneMapping=T.ACESFilmicToneMapping;
const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,10);
camera.position.z=3.84;
scene.environment=pmrem.fromScene(room,.055).texture;
scene.environmentIntensity=.56;
room.dispose();pmrem.dispose();
for(const [x,y,z,power,color] of [[-4,6,3,3.1,0xfff3e5],[3,2,-3,3.4,0xdceeff],[2,-1,4,.32,0xe1edff]]){
 const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);
}
const ball=new T.Mesh(new T.SphereGeometry(1,160,100));
scene.add(ball);
const finishes=new Map([...window.BIMBundledCatalog.map(p=>[p.pack,p]),...presets.map((p,i)=>['preset-'+i,p])]);
window.BIMBundledMaps={};
window.finishIds=[...finishes.keys()];
window.renderFinish=async id=>{
 const p=finishes.get(id),maps=window.BIMBundledMaps[id]||{},m=normalizeMaterial({...p,maps});
 const mat=new T.MeshPhysicalMaterial({color:m.color,metalness:m.metalness,roughness:m.roughness,normalScale:new T.Vector2(m.normalStrength,m.normalStrength),sheen:m.sheen,sheenColor:m.sheenColor,clearcoat:m.clearcoat,clearcoatRoughness:m.clearcoatRoughness,ior:m.ior,transmission:m.transmission,opacity:m.opacity,transparent:m.opacity<1,emissive:m.emissiveColor,emissiveIntensity:m.emission});
 const textures=[];
 for(const [k,slot] of Object.entries({base:'map',normal:'normalMap',metalness:'metalnessMap',roughness:'roughnessMap',ao:'aoMap'})){
  let tex;
  if(maps[k])tex=await new T.TextureLoader().loadAsync(maps[k]);
  else if(m.pattern!=='solid'&&['base','normal'].includes(k))tex=new T.CanvasTexture(patternCanvas(m.pattern,k==='normal',512));
  else continue;
  if(k==='base')tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.repeat.set(2,1);tex.anisotropy=4;mat[slot]=tex;textures.push(tex);
 }
 ball.material=mat;renderer.render(scene,camera);
 const data=renderer.domElement.toDataURL('image/webp',.94);
 textures.forEach(t=>t.dispose());mat.dispose();
 return data;
};
