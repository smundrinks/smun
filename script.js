import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#webgl');
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x08090d,.055);
const camera=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,.1,100);
camera.position.set(0,0,8.5);

const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.3;

const world=new THREE.Group(); scene.add(world);

// Premium central sculpture
const mainMat=new THREE.MeshPhysicalMaterial({
 color:0xc6c0ff, metalness:.72, roughness:.14,
 clearcoat:1, clearcoatRoughness:.08, iridescence:.5, iridescenceIOR:1.3
});
const blackMat=new THREE.MeshStandardMaterial({color:0x161722,metalness:.9,roughness:.16});
const glassMat=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:.15,roughness:.05,transmission:.55,transparent:true,opacity:.75,ior:1.3});

const knot=new THREE.Mesh(new THREE.TorusKnotGeometry(1.48,.34,260,48,3,7),mainMat);
knot.rotation.set(.5,.1,.25); world.add(knot);

const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,4),glassMat);world.add(core);

const rings=[];
for(let i=0;i<4;i++){
 const ring=new THREE.Mesh(new THREE.TorusGeometry(2.05+i*.18,.018,10,180),i%2?mainMat:blackMat);
 ring.rotation.set(Math.random()*2,Math.random()*2,Math.random()*2);
 world.add(ring);rings.push(ring);
}

const satellites=new THREE.Group();
for(let i=0;i<12;i++){
 const geo=i%2?new THREE.OctahedronGeometry(.055,1):new THREE.SphereGeometry(.045,10,10);
 const m=new THREE.Mesh(geo,mainMat);
 const a=i/12*Math.PI*2;
 const r=2.8+(i%3)*.32;
 m.position.set(Math.cos(a)*r,Math.sin(a*2.2)*.75,Math.sin(a)*r*.45);
 satellites.add(m);
} world.add(satellites);

const stars=new THREE.BufferGeometry();
const positions=[];
for(let i=0;i<900;i++){positions.push((Math.random()-.5)*25,(Math.random()-.5)*18,(Math.random()-.5)*12-2)}
stars.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
scene.add(new THREE.Points(stars,new THREE.PointsMaterial({color:0xaaaaff,size:.018,sizeAttenuation:true})));

scene.add(new THREE.AmbientLight(0x72728d,1.1));
const key=new THREE.DirectionalLight(0xe7e2ff,5);key.position.set(4,5,5);scene.add(key);
const fill=new THREE.PointLight(0x5e4eff,22,12);fill.position.set(-4,-1,3);scene.add(fill);
const warm=new THREE.PointLight(0xffd0b2,8,10);warm.position.set(2,-4,2);scene.add(warm);

let mouse={x:0,y:0}, target={x:0,y:0};
addEventListener('pointermove',e=>{
 mouse.x=(e.clientX/innerWidth-.5); mouse.y=(e.clientY/innerHeight-.5);
 document.querySelector('.cursor-glow').style.left=e.clientX+'px';
 document.querySelector('.cursor-glow').style.top=e.clientY+'px';
});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const t=clock.getElapsedTime();
 target.x+=(mouse.x-target.x)*.04; target.y+=(mouse.y-target.y)*.04;
 world.rotation.y=t*.16+target.x*.7;
 world.rotation.x=target.y*.35;
 world.position.y=Math.sin(t*.65)*.13;
 knot.rotation.z=t*.22;
 core.rotation.y=-t*.45;core.rotation.x=t*.25;
 rings.forEach((r,i)=>{r.rotation.x+=.001*(i+1);r.rotation.y-=.0015*(i+1)});
 satellites.rotation.y=-t*.12;
 const scroll=window.scrollY/innerHeight;
 world.position.x=-scroll*.18;
 renderer.render(scene,camera);
}
animate();

window.addEventListener('load',()=>setTimeout(()=>document.querySelector('.loader').style.cssText='opacity:0;visibility:hidden',900));
