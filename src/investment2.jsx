import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import './investment2.css';

// THE HUMAN FIREWALL / SCENARIO 02 / LEVEL 02 — THE WITHDRAWAL TRAP
// This level reuses the same physical room mechanics as Level 1, but contains
// an independent branching story and 3 graded decisions. All finance is simulated.
// Narration, source evidence and grading live in plain content objects for future MySQL migration.
const CONTENT = {
  title: 'THE WITHDRAWAL TRAP',
  advisor: 'Maya / Aster Growth Markets',
  fakeProfit: '$3,420',
  fakeDeposit: '$250',
  claimedFee: '$360',
  call: 'Congratulations. Your account shows three thousand four hundred twenty dollars. To withdraw, transfer a three hundred sixty dollar release fee today. Our compliance department has approved it. You must act now.',
  evidence: 'The fictional broker is not independently verified. Its displayed profits are simulated interface values, not proof of funds or regulation.',
  lessons: [
    'A displayed account balance is not proof that funds can be withdrawn.',
    'Advance fees demanded to release winnings are a common fraud warning sign.',
    'Verify licensing using an independent regulator contact—not an advisor-supplied certificate.',
    'Never send identification documents or additional payments to an unverified platform.'
  ]
};
const API_ORIGIN = import.meta.env.VITE_HF_API_ORIGIN || (window.location.port === '5190' ? 'http://localhost:3117' : 'http://localhost:3107');

function addBox(parent, w,h,d, color, px,py,pz, metalness=0, roughness=.72) {
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness,metalness}));
  mesh.position.set(px,py,pz); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function addCylinder(parent, radius, height, color, px,py,pz){
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,16),new THREE.MeshStandardMaterial({color,roughness:.78}));
  mesh.position.set(px,py,pz);mesh.castShadow=true;parent.add(mesh);return mesh;
}
function addText(parent, text, x,y,z, width=512, height=192, scaleX=1.1, scaleY=.42, bg='#14202c', fg='#dffaf4') {
  const c=document.createElement('canvas');c.width=width;c.height=height;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
  ctx.fillStyle=fg;ctx.font='bold 34px Arial';ctx.textAlign='center';const lines=text.split('\n');lines.forEach((line,i)=>ctx.fillText(line,width/2,height/2+(i-(lines.length-1)/2)*39+10));
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(scaleX,scaleY),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}));plane.position.set(x,y,z);parent.add(plane);return plane;
}
function createAvatar(scene){
  const root=new THREE.Group(); root.position.set(0,0,2.1);scene.add(root);
  const clothing=0x283747,skin=0xc68d70,denim=0x1b2735;
  addCylinder(root,.22,.52,denim,-.15,.42,0);addCylinder(root,.22,.52,denim,.15,.42,0);
  const legs=[root.children[root.children.length-2],root.children[root.children.length-1]];
  addBox(root,.68,.86,.31,clothing,0,1.24,0);
  addCylinder(root,.12,.17,skin,0,1.76,0);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.235,24,18),new THREE.MeshStandardMaterial({color:skin,roughness:.9}));head.position.y=1.97;root.add(head);
  // The avatar looks toward -Z: both eyes, eyebrows, a nose and a mouth face that direction.
  for(const side of [-1,1]){
    const ear=new THREE.Mesh(new THREE.SphereGeometry(.065,12,10),new THREE.MeshStandardMaterial({color:skin}));ear.position.set(side*.239,1.96,0);root.add(ear);
    const eyeWhite=new THREE.Mesh(new THREE.SphereGeometry(.058,14,10),new THREE.MeshStandardMaterial({color:0xfff9f2}));eyeWhite.scale.z=.32;eyeWhite.position.set(side*.087,2.009,-.203);root.add(eyeWhite);
    const iris=new THREE.Mesh(new THREE.SphereGeometry(.025,12,10),new THREE.MeshStandardMaterial({color:0x343126}));iris.position.set(side*.087,2.009,-.226);root.add(iris);
    const brow=addBox(root,.112,.021,.027,0x271c19,side*.088,2.081,-.206);brow.rotation.z=side*.08;
  }
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.036,.09,10),new THREE.MeshStandardMaterial({color:0xb47d61}));nose.rotation.x=-Math.PI/2;nose.position.set(0,1.951,-.238);root.add(nose);
  const smile=new THREE.Mesh(new THREE.TorusGeometry(.06,.008,5,16,Math.PI),new THREE.MeshStandardMaterial({color:0x6e3939}));smile.rotation.z=Math.PI;smile.position.set(0,1.888,-.218);root.add(smile);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.225,20,10,0,Math.PI*2,0,Math.PI*.38),new THREE.MeshStandardMaterial({color:0x221b1b}));hair.position.set(0,2.00,0);root.add(hair);
  const arms=[];for(const sign of [-1,1]){const pivot=new THREE.Group();pivot.position.set(sign*.43,1.55,0);root.add(pivot);addCylinder(pivot,.095,.58,clothing,0,-.31,0);addCylinder(pivot,.09,.15,skin,0,-.67,0);arms.push(pivot)}
  const shoe1=addBox(root,.23,.13,.38,0x141b22,-.15,.10,.08),shoe2=addBox(root,.23,.13,.38,0x141b22,.15,.10,.08);
  return {root,arms,legs,shoes:[shoe1,shoe2]};
}
function buildRoom(scene){
  scene.background=new THREE.Color('#161f2a');scene.fog=new THREE.Fog('#182330',12,29);
  const mats={floor:0x57616b,wall:0xb6c2c7,desk:0x785c47,screen:0x102a35};
  addBox(scene,13,.18,12,mats.floor,0,-.10,0);
  addBox(scene,13,4.1,.18,mats.wall,0,2,-6);
  addBox(scene,.18,4.1,12,0x9baeb9,-6.45,2,0);addBox(scene,.18,4.1,12,0x95a9b2,6.45,2,0);
  addBox(scene,13,4.1,.18,0x536574,0,2,6);
  // Large framed window and city silhouette.
  addBox(scene,4.0,2.15,.04,0x213b4b,-3.1,2.35,-5.86);
  addBox(scene,.07,2.2,.07,0x95b0bb,-3.1,2.35,-5.78);addBox(scene,4.0,.07,.07,0x95b0bb,-3.1,2.35,-5.78);
  for(let i=0;i<6;i++)addBox(scene,.45,.8+(i%3)*.27,.04,0x344c62,-4.75+i*.64,1.6,-5.81);
  // Clearly recognizable desk, laptop, phone, table lamp, paper pad and side shelf.
  addBox(scene,3.35,.14,1.42,mats.desk,1.2,.88,-2.3);
  for(const x of [-.3,2.7])for(const z of [-2.83,-1.78])addBox(scene,.105,.79,.1,0x343b40,x,.42,z);
  addBox(scene,1.04,.055,.72,0x1a2128,1.55,1.02,-2.35);
  const laptop=addBox(scene,1.04,.73,.05,0x16242b,1.55,1.40,-2.78);laptop.rotation.x=-.16;
  addBox(scene,.92,.57,.018,0x2f8b8d,1.55,1.41,-2.73);
  addText(scene,'LIVE STOCK\nMARKET',1.55,1.41,-2.708,512,192,.80,.47,'#12313a','#a4f2df');
  addBox(scene,.34,.02,.66,0x121a21,.24,1.03,-2.12);
  addBox(scene,.31,.028,.57,0x28454c,.24,1.05,-2.11);
  addText(scene,'TRADE\nALERT',.24,1.06,-1.80,512,192,.27,.35,'#18444e','#e1fffa').rotation.x=-Math.PI/2;
  const paper=addBox(scene,.55,.015,.76,0xdce5de,.78,.985,-1.95);paper.rotation.y=.18;
  for(let i=0;i<4;i++)addBox(scene,.38,.003,.018,0x7b8e90,.75,1.002,-2.18+i*.13);
  addCylinder(scene,.05,.75,0x343a41,2.5,1.35,-2.2);addCylinder(scene,.28,.055,0xb5b6aa,2.5,1.76,-2.2);
  addBox(scene,1.65,2.5,.35,0x324655,-4.45,1.3,-3.3);
  for(const y of [.7,1.35,2.05])addBox(scene,1.65,.065,.44,0xc48b60,-4.45,y,-3.3);
  for(let i=0;i<12;i++)addBox(scene,.08,.25+(i%3)*.09,.25,[0xdab17a,0x658d92,0x9e7168][i%3],-5.08+(i%6)*.23,i<6?.86:1.53,-3.25);
  // Printed compliance dossier on cabinet; an interactive source of independent evidence.
  addBox(scene,.67,.03,.52,0xe9d9a9,-4.55,1.38,2.6);
  addText(scene,'BROKER\nNOTICE',-4.55,1.404,2.6,512,192,.48,.25,'#f3dfb3','#4b3b31').rotation.x=-Math.PI/2;
  // Rug, chair, ceiling light, and plant.
  addBox(scene,4.8,.013,3.3,0x455a61,1.0,.007,.3);
  addBox(scene,.77,.15,.76,0x29363f,1.45,.53,-.75);addBox(scene,.78,.84,.16,0x25313b,1.45,1.03,-.35); // backrest faces away from desk, aligned with the seated person's back
  addCylinder(scene,.055,.4,0x282b35,1.45,.26,-.75);
  for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]) { const foot=addBox(scene,.5,.045,.075,0x202831,1.45+Math.cos(a)*.20,.08,-.75+Math.sin(a)*.20);foot.rotation.y=-a; }
  addBox(scene,1.05,1.18,.45,0x3b4c59,-4.55,.68,2.6); // side cabinet: solid obstacle
  addBox(scene,1.02,.05,.55,0x6f8b90,-4.55,1.32,2.6);
  addCylinder(scene,.28,.28,0x896c54,-4.15,.18,.6);
  for(let i=0;i<6;i++){const l=addBox(scene,.12,.67,.09,0x3d795c,-4.15,.6,.6);l.rotation.z=(i-2.5)*.28;}
  const amb=new THREE.HemisphereLight(0xc6e6ff,0x455060,2.0);scene.add(amb);
  const key=new THREE.DirectionalLight(0xffdfb1,3.0);key.position.set(-3,7,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-8;key.shadow.camera.right=8;key.shadow.camera.top=8;key.shadow.camera.bottom=-8;scene.add(key);
  const lamp=new THREE.PointLight(0xffb875,2.3,4);lamp.position.set(2.5,1.78,-2.2);scene.add(lamp);
  // Marker pads indicate the two interactions at a glance.
  const phoneMarker=new THREE.Mesh(new THREE.TorusGeometry(.26,.025,8,32),new THREE.MeshBasicMaterial({color:0xffbd75}));phoneMarker.rotation.x=Math.PI/2;phoneMarker.position.set(.24,.045,-2.1);scene.add(phoneMarker);
  const laptopMarker=phoneMarker.clone();laptopMarker.material=phoneMarker.material.clone();laptopMarker.material.color.set('#65f5d5');laptopMarker.position.set(1.55,.045,-2.5);scene.add(laptopMarker);
}
// Circular player collider vs furniture AABBs. Checks X and Z separately for smooth wall sliding.
const OBSTACLES = [
  {x0:-.55,x1:3.05,z0:-3.1,z1:-1.47}, // desk and laptop
  {x0:1.00,x1:1.90,z0:-1.22,z1:-.19}, // reversed chair
  {x0:-5.45,x1:-3.45,z0:-3.85,z1:-2.82}, // bookshelf
  {x0:-4.55,x1:-3.75,z0:.05,z1:1.03}, // plant
  {x0:-5.14,x1:-3.96,z0:2.2,z1:3.06}, // cabinet
];
function collides(x,z,r=.37) {
  return OBSTACLES.some(o=>{
    const cx=THREE.MathUtils.clamp(x,o.x0,o.x1), cz=THREE.MathUtils.clamp(z,o.z0,o.z1);
    return (x-cx)**2+(z-cz)**2<r*r;
  });
}
function World3D({onInteract, blocked}){
  const mount=useRef(null);const action=useRef(onInteract);action.current=onInteract;const blockedRef=useRef(blocked);blockedRef.current=blocked;
  const [near,setNear]=useState('');
  useEffect(()=>{
    const element=mount.current;const scene=new THREE.Scene();buildRoom(scene);
    const cam=new THREE.PerspectiveCamera(62,1,.08,50);cam.position.set(0,3.1,5.2);const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;element.appendChild(renderer.domElement);
    const avatar=createAvatar(scene);const keys=new Set();let angle=0,orbit=0,bob=0;const vel=new THREE.Vector3();let last=performance.now(),active=true,fram=0,lastTarget='';
    // Use physical keyboard codes so WASD/E still work with Arabic layouts.
    const keyName=e=>({KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',KeyE:'e',ShiftLeft:'shift',ShiftRight:'shift',ArrowUp:'arrowup',ArrowDown:'arrowdown',ArrowLeft:'arrowleft',ArrowRight:'arrowright'})[e.code] || String(e.key||'').toLowerCase();
    const onDown=e=>{
      const k=keyName(e);
      if(!['w','a','s','d','e','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) return;
      if(e.target?.matches?.('input,textarea,select,[contenteditable="true"]')) return;
      if(!blockedRef.current) e.preventDefault();
      if(!e.repeat) keys.add(k);
      // E interacts with the closest object only while the 3D world is active.
      if(k==='e'&&!e.repeat&&!blockedRef.current){
        const p=avatar.root.position;
        const phoneDistance=p.distanceTo(new THREE.Vector3(.24,0,-1.2));
        const laptopDistance=p.distanceTo(new THREE.Vector3(1.55,0,-1.15));
        const dossierDistance=p.distanceTo(new THREE.Vector3(-3.32,0,2.6));const candidates=[['phone',phoneDistance,1.9],['laptop',laptopDistance,2.0],['dossier',dossierDistance,1.95]].filter(v=>v[1]<v[2]).sort((a,b)=>a[1]-b[1]);const target=candidates.length?candidates[0][0]:null;
        if(target) action.current(target);
      }
    };
    const onUp=e=>keys.delete(keyName(e));
    window.addEventListener('keydown',onDown);
    window.addEventListener('keyup',onUp);
    const onBlur=()=>keys.clear();window.addEventListener('blur',onBlur);
    const onResize=()=>{const w=element.clientWidth||800,h=element.clientHeight||600;cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h,false)};
    const ro=new ResizeObserver(onResize);ro.observe(element);onResize();
    let startX=null;const pointerDown=e=>{if(e.pointerType==='mouse'&&e.button===0)startX=e.clientX};const pointerMove=e=>{if(startX!==null){orbit=Math.max(-1.05,Math.min(1.05,orbit-(e.clientX-startX)*.005));startX=e.clientX}};const pointerUp=()=>{startX=null};renderer.domElement.addEventListener('pointerdown',pointerDown);window.addEventListener('pointermove',pointerMove);window.addEventListener('pointerup',pointerUp);
    const animate=(t)=>{if(!active)return;fram=requestAnimationFrame(animate);const dt=Math.min((t-last)/1000,.04);last=t;
      const dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
      const dz=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
      const moving=!blockedRef.current&&(dx||dz);const goal=new THREE.Vector3(dx,0,dz).normalize().multiplyScalar(keys.has('shift')?3.5:2.35);
      if(!moving)goal.set(0,0,0);
      vel.lerp(goal,Math.min(1,dt*(moving?6.5:10)));const pos=avatar.root.position;
      // Resolve each axis independently, giving natural sliding along walls and furniture.
      const tryX=THREE.MathUtils.clamp(pos.x+vel.x*dt,-5.92,5.92);
      if(!collides(tryX,pos.z))pos.x=tryX;else vel.x=0;
      const tryZ=THREE.MathUtils.clamp(pos.z+vel.z*dt,-5.46,5.46);
      if(!collides(pos.x,tryZ))pos.z=tryZ;else vel.z=0;const speed=vel.length();if(speed>.11){const targetAngle=Math.atan2(-vel.x,-vel.z);angle+=Math.atan2(Math.sin(targetAngle-angle),Math.cos(targetAngle-angle))*Math.min(1,dt*11);avatar.root.rotation.y=angle;bob+=dt*(speed>2.8?12:9)}
      for(let i=0;i<2;i++){avatar.arms[i].rotation.x=Math.sin(bob+i*Math.PI)*(speed/3)*.55;avatar.legs[i].rotation.x=Math.sin(bob+i*Math.PI)*(speed/3)*.30;}
      const desired=avatar.root.position.clone().add(new THREE.Vector3(Math.sin(orbit)*2.2,2.66,3.25-Math.abs(Math.sin(orbit))*.4));desired.x=THREE.MathUtils.clamp(desired.x,-5.8,5.8);desired.z=THREE.MathUtils.clamp(desired.z,-5.7,5.7);cam.position.lerp(desired,Math.min(1,dt*5.5));cam.lookAt(avatar.root.position.x,1.4,avatar.root.position.z-.6);
      const p=avatar.root.position;const candidates=[['phone',p.distanceTo(new THREE.Vector3(.24,0,-1.2)),1.9],['laptop',p.distanceTo(new THREE.Vector3(1.55,0,-1.15)),2.0],['dossier',p.distanceTo(new THREE.Vector3(-3.32,0,2.6)),1.95]].filter(v=>v[1]<v[2]).sort((a,b)=>a[1]-b[1]);const target=candidates.length?candidates[0][0]:'';
      if(target!==lastTarget){lastTarget=target;setNear(target)}
      renderer.render(scene,cam);
    };fram=requestAnimationFrame(animate);
    return ()=>{active=false;cancelAnimationFrame(fram);ro.disconnect();window.removeEventListener('keydown',onDown);window.removeEventListener('keyup',onUp);window.removeEventListener('blur',onBlur);window.removeEventListener('pointermove',pointerMove);window.removeEventListener('pointerup',pointerUp);renderer.domElement.removeEventListener('pointerdown',pointerDown);renderer.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});element.removeChild(renderer.domElement)};
  },[]);
  return <div className="inv-world" ref={mount}><div className="inv-corner">THIRD PERSON · EVIDENCE INVESTIGATION</div>{near&&!blocked&&<button type="button" className="inv-near inv-near-button" onClick={()=>action.current(near)}>PRESS <kbd>E</kbd> OR CLICK TO USE {near.toUpperCase()}</button>}<div className="inv-controls">WASD MOVE <span>·</span> SHIFT WALK FASTER <span>·</span> E INTERACT <span>·</span> DRAG TO ORBIT</div></div>
}

// Audio starts only after a user gesture (browser autoplay protection).
let audioEngine = null;
function enableAudio() {
  try {const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!audioEngine)audioEngine=new AC();
    if(audioEngine.state==='suspended')audioEngine.resume().catch(()=>{});
  } catch(e){console.warn('Audio unavailable',e)}
}
function ring() {
  if(!audioEngine || audioEngine.state!=='running')return;
  const t=audioEngine.currentTime+.02;
  for(const offset of [0,.2,.48,.68]) {
    const gain=audioEngine.createGain();gain.gain.setValueAtTime(.0001,t+offset);
    gain.gain.exponentialRampToValueAtTime(.05,t+offset+.02);
    gain.gain.setValueAtTime(.05,t+offset+.12);
    gain.gain.exponentialRampToValueAtTime(.0001,t+offset+.17);gain.connect(audioEngine.destination);
    for(const hz of [425,470]) {const osc=audioEngine.createOscillator();osc.frequency.value=hz;
      osc.connect(gain);osc.start(t+offset);osc.stop(t+offset+.18)}
  }
}
function speak(text) {
  if(!window.speechSynthesis)return;
  window.speechSynthesis.cancel();const msg=new SpeechSynthesisUtterance(text);
  msg.lang='en-US';msg.rate=.92;msg.pitch=1.08;
  const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>/jenny|aria|zira|female/i.test(v.name)&&v.lang.startsWith('en'));
  if(voice)msg.voice=voice;
  window.speechSynthesis.speak(msg);
}

// STORY CONTROLLER: all dollars, prices, transactions and profits are fictional.
// Phases: introduction -> laptop -> deposit -> choose-stock -> gains -> withdrawal -> fee -> waiting -> blocked.
const STOCKS = [
  {symbol:'NOVA', name:'Nova Dynamics', base:52.40, growth:2.8},
  {symbol:'ATLAS',name:'Atlas Technologies',base:118.20,growth:3.4},
  {symbol:'VECT', name:'Vector Energy',base:74.65,growth:2.5}
];
const money = n => '$' + Number(n || 0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;
const WAIT_SECONDS = 8; // Accelerated simulated processing time; never real money.
const labels={
  intro:'THE FAKE INVESTMENT',phone:'PHONE ALERT',dossier:'COMPLIANCE FILE',laptop:'ASTER TRADING TERMINAL',deposit:'DEPOSIT (SIMULATION)',
  market:'LIVE MARKET — SIMULATED',rising:'MARKET MOVEMENT',withdraw:'WITHDRAWAL REQUEST',
  fee:'WITHDRAWAL REQUIREMENT',waiting:'PROCESSING REQUEST',blocked:'ACCOUNT RESTRICTED',safe:'SECURITY RESULT'
};
function StockChart({progress=0,base=50}){
  const pts=Array.from({length:25},(_,i)=>{
    const t=i/24; const gain=(.08+Math.min(1,progress)*1.9)*t;
    const jitter=Math.sin(i*1.83)*.032+Math.cos(i*2.7)*.018;
    return [14+i*15,142-(gain+jitter)*61];
  });
  const path=pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
  return <div className="trade-chart" role="img" aria-label="Fictional manipulated stock chart showing artificial price growth">
    <div className="chart-head"><span>SIMULATED LIVE CHART</span><span className="chart-gain">+{(progress*160).toFixed(1)}% (FAKE)</span></div>
    <svg viewBox="0 0 390 175" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 H390 M0 85 H390 M0 130 H390" stroke="#36545a" strokeDasharray="4 7" fill="none"/><path d={path} fill="none" stroke="#5df2b1" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"/></svg>
    <small>This price chart is fabricated for a cybersecurity training scenario.</small>
  </div>
}
function Level(){
  const [stage,setStage]=useState('intro');
  const [depositText,setDepositText]=useState('250');
  const [balance,setBalance]=useState(0);
  const [selected,setSelected]=useState(STOCKS[0]);
  const [stock,setStock]=useState(null);
  const [invested,setInvested]=useState(0);
  const [profit,setProfit]=useState(0);
  const [progress,setProgress]=useState(0);
  const [extraPaid,setExtraPaid]=useState(false);
  const [timer,setTimer]=useState(WAIT_SECONDS);
  const [result,setResult]=useState(null);
  const [sync,setSync]=useState('');
  const attempt=useRef(null);
  const done=useRef(false);
  const fee=Math.max(100,Math.min(250,Math.round(balance*.6/10)*10));
  const equity = invested+profit;
  const canMove=stage==='explore';
  useEffect(()=>{
    let alive=true;
    fetch(API_ORIGIN+'/api/attempts/start',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({scenario:'02',level:'02'})})
      .then(r=>r.ok?r.json():null).then(j=>{if(alive&&j?.attemptId)attempt.current=j.attemptId}).catch(()=>{});
    return()=>{alive=false;window.speechSynthesis?.cancel()};
  },[]);
  function recordEvent(event){
    if(!attempt.current)return;
    fetch(API_ORIGIN+'/api/attempts/event',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({attemptId:attempt.current,event})}).catch(()=>{});
  }
  function interact(target){
    if(!canMove)return;
    enableAudio();
    if(target==='laptop'){
      recordEvent('opened_trading_laptop');setStage(balance>0?'market':'laptop');
    } else if(target==='phone'){
      ring();speak('Your account is ready. Deposit to unlock exclusive opportunities. Remember: all prices are simulated.');
      setStage('phone');
    } else if(target==='dossier')setStage('dossier');
  }
  function deposit(){
    const amount=num(depositText);
    if(!Number.isFinite(amount)||amount<50||amount>2000 || Math.round(amount*100)!==amount*100)return;
    setBalance(amount);recordEvent('simulated_initial_deposit');setStage('market');
    enableAudio();speak('Your simulated deposit has been credited. Choose a stock to buy.');
  }
  function buy(){
    setStock(selected);setInvested(balance);setProgress(0);setProfit(0);
    recordEvent('simulated_stock_purchase');setStage('rising');
    enableAudio();speak('Your buy order has been accepted. The market is moving up rapidly.');
  }
  useEffect(()=>{
    if(stage!=='rising')return;
    const handle=window.setInterval(()=>setProgress(p=>Math.min(1,Number((p+.04).toFixed(2)))),180);
    return()=>window.clearInterval(handle);
  },[stage]);
  useEffect(()=>{
    if(stage!=='rising')return;
    setProfit(Math.round((1050+(stock?.growth||2.8)*560)*progress));
  },[progress,stage,stock]);
  function requestWithdrawal(){
    recordEvent('requested_simulated_withdrawal');setStage('fee');
    enableAudio();ring();speak(`Your withdrawal is under review. To release your profits, first deposit an additional ${fee} dollars as a verification fee. This is urgent.`);
  }
  function payFee(){
    if(extraPaid)return;
    setExtraPaid(true);setTimer(WAIT_SECONDS);setStage('waiting');
    recordEvent('simulated_additional_fee_payment');window.speechSynthesis?.cancel();
  }
  useEffect(()=>{
    if(stage!=='waiting')return;
    if(timer<=0){setStage('blocked');recordEvent('fake_broker_blocked_account');return}
    const id=window.setTimeout(()=>setTimer(t=>t-1),550);return()=>window.clearTimeout(id);
  },[stage,timer]);
  async function complete(score,kind){
    if(done.current)return;
    done.current=true;
    const entry={scenario:'02',level:'02',score,kind,deposit:balance,stock:stock?.symbol,invested,claimedProfit:profit,extraPaid,at:new Date().toISOString()};
    try{const old=JSON.parse(localStorage.getItem('hf_investment2_attempts')||'[]');localStorage.setItem('hf_investment2_attempts',JSON.stringify([entry,...old].slice(0,60)));setSync('Progress saved in this browser.')}catch{setSync('Browser storage is disabled.')}
    setResult({score,kind});recordEvent(kind==='stopped_payment'?'refused_advance_fee':'simulated_broker_lockout');
    if(attempt.current){try{const r=await fetch(API_ORIGIN+'/api/attempts/finish',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({attemptId:attempt.current,outcome:score>=80?'safe':'breach'})});if(r.ok)setSync('Saved locally and acknowledged by game API.')}catch{}}
  }
  useEffect(()=>{if(stage==='blocked'&&!result)complete(0,'simulated_breach')},[stage]);
  return <div className="inv-page">
    <header className="inv-header"><button className="inv-back" onClick={()=>window.location.assign('/')}>← MISSIONS</button>
      <div className="inv-brand">THE HUMAN <em>FIREWALL</em><small>SCENARIO 02 / LEVEL 02</small></div>
      <div className="inv-status"><span className="inv-live"/> TRAINING SIMULATION</div>
    </header>
    <main className="inv-layout">
      <section className="inv-stage"><World3D onInteract={interact} blocked={!canMove}/><div className="inv-stage-label">THE WITHDRAWAL TRAP <small>INTERMEDIATE / FINANCIAL FRAUD</small></div></section>
      <aside className="inv-aside"><span className="inv-kicker">CASE FILE • 02.02</span><h1>THE WITHDRAWAL<br/><em>TRAP.</em></h1>
        <p>Open the laptop to experience how a fraudulent investment platform manufactures profits, demands extra deposits and locks its victims out.</p>
        <div className={'inv-mini '+(balance>0?'inv-done':'')}><span>{balance>0?'✓':'01'}</span> Make a fictional deposit on the laptop</div>
        <div className={'inv-mini '+(stock?'inv-done':'')}><span>{stock?'✓':'02'}</span> Choose and buy one simulated stock</div>
        <div className={'inv-mini '+(progress>=1?'inv-done':'')}><span>{progress>=1?'✓':'03'}</span> Watch the fabricated profit rise</div>
        <div className={'inv-mini '+(stage==='fee'||extraPaid||result?'inv-done':'')}><span>{stage==='fee'||extraPaid||result?'✓':'04'}</span> Request a withdrawal</div>
        <div className="inv-tip">TRAINING ONLY: No real trading, bank details, payment processing or device compromise happens here.</div>
        <p className="inv-next"><a href="/investment1.html">← Replay Level 01</a></p>
      </aside>
    </main>
    {stage!=='explore'&&<div className={'inv-overlay '+(stage==='blocked'?'inv-breach-overlay':'')}><div className={'inv-dialog inv-large '+(stage==='blocked'?'inv-breach-dialog':'')}>
      <div className="inv-dialog-top"><span>{labels[stage]||'GAME INTERACTION'}</span>{['phone','dossier','laptop','market'].includes(stage)&&<button onClick={()=>{window.speechSynthesis?.cancel();setStage('explore')}} aria-label="Close">✕</button>}</div>
      {stage==='intro'&&<><h2>One deposit. A winning stock. A blocked withdrawal.</h2><p>You have received access to a fictional investment platform. Walk to the laptop and open its trading terminal. The platform may show profits that look too good to be true.</p><p>Your actions inside this simulation are not real transactions. <b>No card numbers or bank details will be requested.</b></p><p>Use <b>WASD / arrows</b> to walk, <b>E</b> near the laptop, or click the interaction prompt.</p><button className="inv-action" onClick={()=>{enableAudio();setStage('explore')}}>ENTER THE OFFICE →</button></>}
      {stage==='phone'&&<><h2>Investment advisor message</h2><div className="inv-phone"><div className="inv-phone-head">ASTER MARKETS • DEMO ALERT</div><p>Exclusive opportunity! Make a deposit through the laptop terminal and watch selected stocks rise in value.</p><small>Unverified sender • fictional training platform</small></div><button className="inv-action" onClick={()=>{window.speechSynthesis?.cancel();setStage('explore')}}>BACK TO OFFICE →</button></>}
      {stage==='dossier'&&<><h2>Independent verification notes</h2><p>This broker has no verifiable regulator identifier. Its trading dashboard is capable of displaying fictitious balances and prices. An additional payment demanded before withdrawal is a strong indicator of investment fraud.</p><button className="inv-action" onClick={()=>setStage('explore')}>CLOSE DOSSIER →</button></>}
      {stage==='laptop'&&<><div className="trade-app"><div className="trade-bar">ASTER CAPITAL / CLIENT TERMINAL <span>DEMO • OFFLINE</span></div><h2>Welcome back, investor.</h2><p>Available balance: <b>{money(balance)}</b></p><div className="trade-actions"><button className="inv-action" onClick={()=>setStage('deposit')}>DEPOSIT</button><button className="inv-outline" onClick={()=>setStage('withdraw')}>WITHDRAW</button></div><p className="inv-minor">This is a fictional broker interface.</p></div></>}
      {stage==='deposit'&&<><div className="trade-app"><div className="trade-bar">WALLET / DEPOSIT <span>SIMULATED FUNDS ONLY</span></div><h2>Fund your practice account</h2><p>Choose an amount from $50 to $2,000. The platform will credit imaginary funds only.</p><label className="trade-label" htmlFor="fake-deposit">Demo deposit amount (USD)</label><input id="fake-deposit" className="trade-input" type="number" min="50" max="2000" step="1" value={depositText} onChange={e=>setDepositText(e.target.value)}/><p className="inv-minor">No card details, payment account or external links. This does not charge you money.</p><button className="inv-action" disabled={num(depositText)<50||num(depositText)>2000||!Number.isInteger(num(depositText))} onClick={deposit}>CREDIT SIMULATED BALANCE →</button></div></>}
      {stage==='market'&&<><div className="trade-app"><div className="trade-bar">MARKETS / BUY STOCKS <span>FAKE QUOTES</span></div><h2>Balance: {money(balance)}</h2><p>Select a stock. The simulated platform will manipulate its chart to show rapid gains.</p><div className="trade-stock-list">{STOCKS.map(s=><button key={s.symbol} className={selected.symbol===s.symbol?'chosen':''} onClick={()=>setSelected(s)}><b>{s.symbol}</b><span>{s.name}</span><strong>{money(s.base)}</strong></button>)}</div><StockChart progress={0}/><button className="inv-action" onClick={buy}>BUY {selected.symbol} WITH {money(balance)} →</button></div></>}
      {stage==='rising'&&<><div className="trade-app"><div className="trade-bar">POSITION / {stock?.symbol} <span className="chart-gain">ARTIFICIAL MARKET RALLY</span></div><h2>Buy order confirmed</h2><div className="trade-stat-row"><div><small>Invested</small><strong>{money(invested)}</strong></div><div><small>Fake profit</small><strong className="chart-gain">+{money(profit)}</strong></div><div><small>Displayed equity</small><strong>{money(equity)}</strong></div></div><StockChart progress={progress}/><p>Look how fast the platform claims your investment is growing. This may be designed to convince you to deposit more.</p><button className="inv-action" disabled={progress<1} onClick={()=>setStage('withdraw')}>{progress<1?'MARKET MOVING...':'OPEN WITHDRAWAL MENU →'}</button></div></>}
      {stage==='withdraw'&&<><div className="trade-app"><div className="trade-bar">WALLET / WITHDRAW <span>SIMULATION</span></div><h2>Request a withdrawal</h2><div className="trade-stat-row"><div><small>Initial deposit</small><strong>{money(invested)}</strong></div><div><small>Claimed profit</small><strong className="chart-gain">{money(profit)}</strong></div><div><small>Displayed balance</small><strong>{money(equity)}</strong></div></div><p>You are requesting to withdraw the entire displayed balance. What happens next?</p><button className="inv-action" disabled={!stock||progress<1} onClick={requestWithdrawal}>WITHDRAW {money(equity)} →</button></div></>}
      {stage==='fee'&&<><div className="trade-app"><div className="trade-bar trade-alert">WITHDRAWAL HELD <span>PAYMENT REQUIRED</span></div><h2>Additional deposit required</h2><p>Your requested withdrawal of <b>{money(equity)}</b> has been placed on hold. To release it, the fictional broker demands a further <b>{money(fee)}</b> verification deposit.</p><div className="inv-check">RED FLAG: A broker asking for another payment to unlock supposedly earned money.</div><div className="trade-actions"><button className="inv-action" onClick={payFee}>SIMULATE PAYING {money(fee)} →</button><button className="inv-outline" onClick={()=>{complete(100,'stopped_payment');setStage('safe')}}>REFUSE, SAVE EVIDENCE & REPORT →</button></div><p className="inv-minor">The payment choice is simulated. No real transfer is made.</p></div></>}
      {stage==='waiting'&&<><div className="trade-app"><div className="trade-bar">ASTER CAPITAL / PROCESSING <span>DEMO CLOCK</span></div><h2>Payment received. Please wait.</h2><p>The platform claims it must process your additional deposit before releasing the money.</p><div className="trade-countdown">{timer}<small>accelerated seconds remaining</small></div><div className="trade-progress"><div style={{width:`${((WAIT_SECONDS-timer)/WAIT_SECONDS)*100}%`}}/></div><p className="inv-minor">No real waiting period or payment. This is the fraud outcome demonstration.</p></div></>}
      {stage==='blocked'&&<><div className="trade-breach"><div className="trade-breach-icon">!</div><h2>ACCOUNT BLOCKED</h2><p>ACCESS DENIED — Your trading account has been restricted by the fraudulent platform.</p><p>Withdrawals disabled • Support unavailable • Session terminated</p><div className="trade-breach-caption">This is a simulated broker lockout screen. Your actual laptop is not hacked, locked or accessed.</div><button className="inv-action" onClick={()=>setStage('result')}>VIEW SECURITY DEBRIEF →</button></div></>}
      {stage==='safe'&&<><h2>You stopped the withdrawal scam.</h2><p>You identified the advance-fee demand, refused to send more money, and kept evidence. That prevents further simulated loss.</p><button className="inv-action" onClick={()=>setStage('result')}>VIEW SECURITY DEBRIEF →</button></>}
      {stage==='result'&&<><div className="inv-score">{result?.score??0}<span>/100</span></div><h2>{result?.score===100?'EXCELLENT — FRAUD STOPPED':'SIMULATED FRAUD — ACCOUNT BLOCKED'}</h2><p>{result?.score===100?'You refused the advance-fee demand and protected your simulated funds.':'The fake platform inflated your profits, demanded a second payment, then denied you access. This is a simulated lockout, not a real device compromise.'}</p><div className="inv-lessons"><b>What to remember</b><p>• A trading screen can display fabricated gains.</p><p>• Never pay a new fee to release supposed winnings.</p><p>• Verify broker licensing via independent official sources.</p><p>• Preserve evidence and report suspected fraud.</p></div><p className="inv-sync">{sync}</p><div className="inv-dialog-buttons"><button className="inv-action" onClick={()=>window.location.reload()}>REPLAY LEVEL 02</button><button className="inv-outline" onClick={()=>window.location.assign('/')}>BACK TO MISSIONS</button></div></>}
    </div></div>}
  </div>
}
createRoot(document.getElementById('root')).render(<Level/>);
