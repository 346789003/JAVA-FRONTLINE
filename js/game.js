(()=>{
'use strict';
const bootMenu=document.getElementById('boot');
const startButton=document.getElementById('start');
const introDesc=document.querySelector('.intro .desc');
startButton.addEventListener('click',async()=>{
  if(!window.__warJavaEngineReady){introDesc.textContent='Mesin 3D belum siap. Periksa koneksi internet lalu muat ulang halaman.';return;}
  window.__warJavaStart=true;
  bootMenu.style.display='none';
  try{await document.documentElement.requestFullscreen?.();await screen.orientation?.lock?.('landscape')}catch(e){}
  if(matchMedia('(pointer:fine)').matches)document.querySelector('canvas')?.requestPointerLock?.();
});
const toast=document.getElementById('toast'),scoreEl=document.getElementById('score'),statusEl=document.getElementById('status');
const say=s=>toast.textContent=s;
if(!window.THREE){say('Three.js gagal dimuat. Periksa koneksi internet.');return;}
const THREE=window.THREE,scene=new THREE.Scene();scene.background=new THREE.Color(0x9ab8b2);scene.fog=new THREE.Fog(0x9ab8b2,65,210);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.08,350);
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(err){introDesc.textContent='Perangkat atau browser tidak mendukung WebGL. Coba browser terbaru dengan akselerasi grafis aktif.';say('Gagal membuat mesin 3D (WebGL).');return;}window.__warJavaEngineReady=true;renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.domElement.id='game-canvas';renderer.domElement.setAttribute('aria-label','Tampilan arena 3D WAR JAVA');document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe5f3ff,0x3e5037,2.1));
const sun=new THREE.DirectionalLight(0xffedc9,2.1);sun.position.set(-45,75,30);scene.add(sun);
const material=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const green=material(0x55794b),leaf=material(0x285d38),bark=material(0x59432e),stone=material(0x777e70),wall=material(0xb8b18f),roof=material(0x654b3b),road=material(0x50574c);
const geo=new THREE.PlaneGeometry(240,240,80,80);geo.rotateX(-Math.PI/2);const pos=geo.attributes.position;
function heightAt(x,z){return 1.8*Math.sin(x*.045)*Math.cos(z*.038)+1.1*Math.sin((x+z)*.09)+Math.max(0,Math.sin(x*.025+z*.03))*4.5}
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,heightAt(x,z));}geo.computeVertexNormals();const land=new THREE.Mesh(geo,green);land.receiveShadow=true;scene.add(land);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(800,800),material(0x477f89));sea.rotation.x=-Math.PI/2;sea.position.y=-3;scene.add(sea);
function addTree(x,z,s){const y=heightAt(x,z),tr=new THREE.Mesh(new THREE.CylinderGeometry(.2*s,.35*s,2.8*s,7),bark);tr.position.set(x,y+1.4*s,z);scene.add(tr);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.9*s,1),leaf);crown.position.set(x,y+3.5*s,z);scene.add(crown)}
for(let i=0;i<180;i++){const x=(Math.random()-.5)*220,z=(Math.random()-.5)*220;if(Math.abs(x)<13&&Math.abs(z)<35)continue;addTree(x,z,.65+Math.random()*.85)}
function addHouse(x,z){const y=heightAt(x,z),base=new THREE.Mesh(new THREE.BoxGeometry(6,3.5,5),wall);base.position.set(x,y+1.75,z);scene.add(base);const top=new THREE.Mesh(new THREE.ConeGeometry(4.8,2.6,4),roof);top.position.set(x,y+4.7,z);top.rotation.y=Math.PI/4;scene.add(top)}
// Permukiman desa dibuat lebih rapat dalam beberapa kelompok di sekitar jalan.
for(let cluster=0;cluster<5;cluster++){
 const cx=[-48,48,-42,42,0][cluster],cz=[-48,-48,35,35,-72][cluster];
 for(let i=0;i<16;i++){
  const x=cx+(Math.random()-.5)*25,z=cz+(Math.random()-.5)*24;
  if(Math.abs(x)<9&&Math.abs(z)<28)continue;
  addHouse(x,z);
 }
}
const path=new THREE.Mesh(new THREE.BoxGeometry(4,.12,150),road);path.position.set(0,1,-8);path.rotation.y=.2;scene.add(path);
const avatar=new THREE.Group();const uniform=material(0x435747),dark=material(0x26352d),skin=material(0xb98768),boots=material(0x242923);
function part(g,geom,mat,x,y,z){const m=new THREE.Mesh(geom,mat);m.position.set(x,y,z);g.add(m);return m}
part(avatar,new THREE.CapsuleGeometry(.42,.85,4,8),uniform,0,1.45,0);
part(avatar,new THREE.SphereGeometry(.29,12,10),skin,0,2.35,0);
part(avatar,new THREE.BoxGeometry(.55,.32,.28),dark,0,2.62,0);
part(avatar,new THREE.BoxGeometry(.42,.68,.28),dark,-.48,1.55,-.02);
for(const x of [-.2,.2]){part(avatar,new THREE.CylinderGeometry(.13,.15,.8,8),uniform,x,.62,0);part(avatar,new THREE.BoxGeometry(.28,.18,.42),boots,x,.16,.05)}
for(const x of [-.55,.55]){const arm=part(avatar,new THREE.CylinderGeometry(.12,.14,.72,8),uniform,x,1.55,-.02);arm.rotation.z=x*.6}
avatar.position.set(0,heightAt(0,15),15);scene.add(avatar);avatar.visible=false;
const hands=new THREE.Group();camera.add(hands);scene.add(camera);
const sleeve=material(0x435747),glove=material(0x29332c),glow= new THREE.MeshBasicMaterial({color:0x5fe8ff});
const arm1=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.5,4,8),sleeve);arm1.position.set(.36,-.38,-.62);arm1.rotation.z=-.45;hands.add(arm1);
const arm2=arm1.clone();arm2.position.set(.57,-.48,-.52);arm2.rotation.z=-.8;hands.add(arm2);
const emitter=new THREE.Mesh(new THREE.BoxGeometry(.18,.16,.65),dark);emitter.position.set(.47,-.3,-.92);hands.add(emitter);
const emitterLight=new THREE.Mesh(new THREE.BoxGeometry(.09,.05,.08),glow);emitterLight.position.set(.47,-.23,-.62);hands.add(emitterLight);
const targets=[];const targetMat=material(0xf0c84b,.35),ringMat=new THREE.MeshBasicMaterial({color:0x5fe8ff,wireframe:true});
function spawnTarget(){const g=new THREE.Group();const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.65,1),targetMat);g.add(core);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.05,.055,8,24),ringMat);ring.rotation.x=Math.PI/2;g.add(ring);for(let k=0;k<3;k++){const bar=new THREE.Mesh(new THREE.BoxGeometry(1.9,.07,.09),dark);bar.rotation.y=k*Math.PI/3;g.add(bar)}g.position.set((Math.random()-.5)*95,6+Math.random()*8,(Math.random()-.5)*120-10);scene.add(g);targets.push({mesh:g,active:true,phase:Math.random()*8})}
for(let i=0;i<12;i++)spawnTarget();
let started=!!window.__warJavaStart,score=0,yaw=0,pitch=0,keys={},stick={x:0,y:0},stickOn=false,last=performance.now(),touchLook=null,third=false;
const ray=new THREE.Raycaster();const forward=new THREE.Vector3();
function updateScore(){scoreEl.textContent='TARGET '+score+' / 12';if(score>=12){statusEl.textContent='MISI SELESAI';say('Semua drone latihan berhasil ditandai!')}else statusEl.textContent='AKTIF'}
function fire(){if(!started)return;ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects(targets.filter(t=>t.active).map(t=>t.mesh),true);if(hits.length&&hits[0].distance<100){let obj=hits[0].object;while(obj.parent&&!targets.some(t=>t.mesh===obj))obj=obj.parent;const t=targets.find(t=>t.mesh===obj);if(t&&t.active){t.active=false;t.mesh.visible=false;score++;updateScore();say('Pulse mengenai drone target!');const flash=new THREE.PointLight(0x69eaff,3,9);flash.position.copy(t.mesh.position);scene.add(flash);setTimeout(()=>scene.remove(flash),180);if(score===12)say('MISI SELESAI • SEKTOR LATIHAN TUNTAS');return}}say('Belum mengenai target — arahkan crosshair ke drone')}
document.getElementById('fire').addEventListener('pointerdown',e=>{e.preventDefault();fire()});renderer.domElement.addEventListener('click',()=>{if(started&&!('ontouchstart'in window)&&document.pointerLockElement!==renderer.domElement)renderer.domElement.requestPointerLock?.();else if(started&&document.pointerLockElement===renderer.domElement)fire()});
function resetTargets(){for(const t of targets){t.active=true;t.mesh.visible=true}score=0;updateScore();say('Arena latihan direset')}document.getElementById('reload').addEventListener('click',resetTargets);
if(started){say('Misi dimulai • tandai 12 drone');}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','e',' ','r'].includes(k))e.preventDefault();keys[k]=true;if(k===' '&&!e.repeat)fire();if(k==='r'&&!e.repeat&&started)resetTargets();if(k==='v'&&!e.repeat&&started)toggleView()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);addEventListener('blur',()=>{keys={};touchLook=null;releaseStick();});document.addEventListener('visibilitychange',()=>{if(document.hidden){keys={};touchLook=null;releaseStick();}});
function toggleView(){third=!third;avatar.visible=third;hands.visible=!third;camera.fov=third?68:76;camera.updateProjectionMatrix();say(third?'Tampilan karakter 3D orang ketiga':'Kembali ke mode FPS')}document.getElementById('view').addEventListener('click',toggleView);
addEventListener('mousemove',e=>{if(!started)return;if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0025;pitch=Math.max(-1.1,Math.min(1.1,pitch-e.movementY*.002))}});
renderer.domElement.addEventListener('pointerdown',e=>{if(!started||matchMedia('(pointer:fine)').matches)return;touchLook={x:e.clientX,y:e.clientY};try{renderer.domElement.setPointerCapture(e.pointerId)}catch(err){}});
addEventListener('pointermove',e=>{if(!touchLook||!started)return;const dx=e.clientX-touchLook.x,dy=e.clientY-touchLook.y;touchLook={x:e.clientX,y:e.clientY};yaw-=dx*.004;pitch=Math.max(-1.1,Math.min(1.1,pitch-dy*.004))});
addEventListener('pointerup',()=>touchLook=null);addEventListener('pointercancel',()=>touchLook=null);
const stickEl=document.getElementById('stick'),nub=document.getElementById('nub');
stickEl.addEventListener('pointerdown',e=>{stickOn=true;stickEl.setPointerCapture(e.pointerId);});
stickEl.addEventListener('pointermove',e=>{if(!stickOn)return;const r=stickEl.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy),k=Math.min(1,44/(d||1));stick.x=dx*k/44;stick.y=dy*k/44;nub.style.transform='translate('+stick.x*38+'px,'+stick.y*38+'px)'});
function releaseStick(){stickOn=false;stick.x=stick.y=0;nub.style.transform=''}stickEl.addEventListener('pointerup',releaseStick);stickEl.addEventListener('pointercancel',releaseStick);
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-last)/1000||.016);last=now;for(const t of targets)if(t.active){t.mesh.position.y+=Math.sin(now*.0017+t.phase)*.004;t.mesh.rotation.y+=dt*.5}
if(started){if(keys.q)yaw+=dt*1.8;if(keys.e)yaw-=dt*1.8;let f=(keys.w||keys.arrowup?-1:0)+(keys.s||keys.arrowdown?1:0)-stick.y,side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x;const v=new THREE.Vector3(side,0,f);if(v.length()>1)v.normalize();v.applyAxisAngle(new THREE.Vector3(0,1,0),yaw);const speed=third?10:9;avatar.position.x+=v.x*dt*speed;avatar.position.z+=v.z*dt*speed;avatar.position.x=THREE.MathUtils.clamp(avatar.position.x,-112,112);avatar.position.z=THREE.MathUtils.clamp(avatar.position.z,-112,112);avatar.position.y=heightAt(avatar.position.x,avatar.position.z);if(v.length()>.04)avatar.rotation.y=Math.atan2(v.x,v.z);
const eye=new THREE.Vector3(avatar.position.x,avatar.position.y+(third?2.7:2.15),avatar.position.z);const dir=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
if(third){camera.position.copy(eye).addScaledVector(dir,-5);camera.lookAt(eye.clone().addScaledVector(dir,8))}else{camera.position.copy(eye);camera.rotation.set(pitch,yaw,0,'YXZ')}
}
renderer.render(scene,camera)}
requestAnimationFrame(frame);
function resizeGame(){const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));}addEventListener('resize',resizeGame,{passive:true});addEventListener('orientationchange',()=>setTimeout(resizeGame,120),{passive:true});
updateScore();
})();