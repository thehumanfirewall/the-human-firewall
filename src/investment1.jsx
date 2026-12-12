import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import './investment1.css';

// THE HUMAN FIREWALL — SCENARIO 02, LEVEL 01
// This is a self-contained, data-driven 3D training level.
// No real investments, payment collection, or external suspicious URLs.
const CONTENT = {
  title: 'THE INVESTMENT OFFER',
  sender: 'Maya — Investment Advisor',
  offer: 'Exclusive opportunity: deposit $250 and earn up to $1,000 this week. Your capital is guaranteed. This offer expires in 15 minutes!',
  regulatory: 'Company name: Aster Growth Markets. License number: NOT PROVIDED. Official regulator listing: NOT VERIFIED.',
  hints: ['Guaranteed returns are a warning sign.', 'Urgency can be used to discourage verification.', 'Check licenses using an independent regulator website, not a link sent by a stranger.'],
  outcomes: {
    verify: {score:100, tag:'EXCELLENT DEFENSE', message:'You checked independent evidence and rejected the unverified offer.'},
    reject: {score:80, tag:'SAFE CHOICE', message:'You did not send money. Verifying independently would strengthen your response.'},
    open: {score:40, tag:'RISKY BEHAVIOR', message:'You opened an unverified link. No information was submitted in this simulation.'},
    deposit: {score:0, tag:'SIMULATED BREACH', message:'You shared fictional details and attempted a simulated deposit. No real funds or data were transmitted.'}
  }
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
  addText(scene,'INVESTMENT\nRESEARCH',1.55,1.41,-2.708,512,192,.80,.47,'#12313a','#a4f2df');
  addBox(scene,.34,.02,.66,0x121a21,.24,1.03,-2.12);
  addBox(scene,.31,.028,.57,0x28454c,.24,1.05,-2.11);
  addText(scene,'NEW\nMESSAGE',.24,1.06,-1.80,512,192,.27,.35,'#18444e','#e1fffa').rotation.x=-Math.PI/2;
  const paper=addBox(scene,.55,.015,.76,0xdce5de,.78,.985,-1.95);paper.rotation.y=.18;
  for(let i=0;i<4;i++)addBox(scene,.38,.003,.018,0x7b8e90,.75,1.002,-2.18+i*.13);
  addCylinder(scene,.05,.75,0x343a41,2.5,1.35,-2.2);addCylinder(scene,.28,.055,0xb5b6aa,2.5,1.76,-2.2);
  addBox(scene,1.65,2.5,.35,0x324655,-4.45,1.3,-3.3);
  for(const y of [.7,1.35,2.05])addBox(scene,1.65,.065,.44,0xc48b60,-4.45,y,-3.3);
  for(let i=0;i<12;i++)addBox(scene,.08,.25+(i%3)*.09,.25,[0xdab17a,0x658d92,0x9e7168][i%3],-5.08+(i%6)*.23,i<6?.86:1.53,-3.25);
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
        const target=phoneDistance<1.9&&phoneDistance<=laptopDistance?'phone':laptopDistance<2.0?'laptop':null;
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
      const p=avatar.root.position;const target=p.distanceTo(new THREE.Vector3(.24,0,-1.2))<1.9?'phone':p.distanceTo(new THREE.Vector3(1.55,0,-1.15))<2.0?'laptop':'';
      if(target!==lastTarget){lastTarget=target;setNear(target)}
      renderer.render(scene,cam);
    };fram=requestAnimationFrame(animate);
    return ()=>{active=false;cancelAnimationFrame(fram);ro.disconnect();window.removeEventListener('keydown',onDown);window.removeEventListener('keyup',onUp);window.removeEventListener('blur',onBlur);window.removeEventListener('pointermove',pointerMove);window.removeEventListener('pointerup',pointerUp);renderer.domElement.removeEventListener('pointerdown',pointerDown);renderer.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});element.removeChild(renderer.domElement)};
  },[]);
  return <div className="inv-world" ref={mount}><div className="inv-corner">THIRD PERSON · INTERACTIVE 3D</div>{near&&!blocked&&<button type="button" className="inv-near inv-near-button" onClick={()=>action.current(near)}>PRESS <kbd>E</kbd> OR CLICK TO USE {near.toUpperCase()}</button>}<div className="inv-controls">WASD MOVE <span>·</span> SHIFT WALK FASTER <span>·</span> E INTERACT <span>·</span> DRAG TO ORBIT</div></div>
}
function speak(text){if(!window.speechSynthesis)return;window.speechSynthesis.cancel();const msg=new SpeechSynthesisUtterance(text);msg.lang='en-US';msg.rate=.94;msg.pitch=1;window.speechSynthesis.speak(msg)}
// Browser audio must be unlocked by a user click; no external audio files required.
let investmentRingAudio=null;
function unlockInvestmentRing(){
  try { const Engine=window.AudioContext||window.webkitAudioContext;
    if(!Engine)return;
    if(!investmentRingAudio)investmentRingAudio=new Engine();
    if(investmentRingAudio.state==='suspended')investmentRingAudio.resume().catch(()=>{});
  } catch(err) { console.warn('Ringtone unavailable:',err); }
}
function playInvestmentRing(){
  try {
    if(!investmentRingAudio || investmentRingAudio.state!=='running')return;
    const ctx=investmentRingAudio;const start=ctx.currentTime+.02;
    // Two short telephone-like double tones, with a quiet envelope to prevent clicks.
    for(const offset of [0,.24,.57,.81]){
      const gain=ctx.createGain();gain.gain.setValueAtTime(.0001,start+offset);
      gain.gain.exponentialRampToValueAtTime(.07,start+offset+.02);
      gain.gain.setValueAtTime(.07,start+offset+.15);
      gain.gain.exponentialRampToValueAtTime(.0001,start+offset+.19);
      gain.connect(ctx.destination);
      for(const freq of [440,480]){
        const osc=ctx.createOscillator();osc.type='sine';osc.frequency.value=freq;
        osc.connect(gain);osc.start(start+offset);osc.stop(start+offset+.20);
      }
    }
  } catch(err) { console.warn('Ringtone playback issue:',err); }
}

function Level(){
  // Guided flow: introduction -> phone message -> voice call -> independent research -> decision -> debrief.
  const [panel,setPanel]=useState('intro');
  const [phoneRead,setPhoneRead]=useState(false);
  // Keep the incoming phone ringing until the player reads the message.
  useEffect(()=>{
    if(panel!=='explore'||phoneRead)return;
    const interval=window.setInterval(playInvestmentRing,4300);
    return()=>window.clearInterval(interval);
  },[panel,phoneRead]);
  const [callHeard,setCallHeard]=useState(false);
  const [researchSeen,setResearchSeen]=useState(false);
  const [verified,setVerified]=useState(false);
  const [result,setResult]=useState(null);
  const [saveStatus,setSaveStatus]=useState('');
  const attempt=useRef(null);const completed=useRef(false);
  const log=event=>{const id=attempt.current;if(id)fetch(API_ORIGIN+'/api/attempts/event',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({attemptId:id,event})}).catch(()=>{});};
  useEffect(()=>{let live=true;fetch(API_ORIGIN+'/api/attempts/start',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({scenario:'02',level:'01'})}).then(r=>r.ok?r.json():null).then(j=>{if(live&&j?.attemptId)attempt.current=j.attemptId}).catch(()=>{});return()=>{live=false;window.speechSynthesis?.cancel()}},[]);
  const interact=target=>{
    if(result || panel!=='explore')return;
    if(target==='phone') {setPanel(phoneRead?'phone-repeat':'phone');log('opened_investment_phone');}
    if(target==='laptop') {if(!phoneRead){setPanel('locked');return;}setPanel('laptop');log('inspected_company_research');}
  };
  const finish=async kind=>{
    if(completed.current || !phoneRead || !callHeard || !researchSeen)return;
    completed.current=true;window.speechSynthesis?.cancel();const selected=CONTENT.outcomes[kind];
    setResult(selected);setPanel('result');log('decision_'+kind);
    const record={scenario:'02',level:'01',outcome:kind,score:selected.score,at:new Date().toISOString(),verified};
    let history=[];try{history=JSON.parse(localStorage.getItem('hf_investment_attempts')||'[]')}catch{}
    localStorage.setItem('hf_investment_attempts',JSON.stringify([record,...history].slice(0,100)));
    setSaveStatus('Saved locally. Account sync unavailable until confirmed by server.');
    if(attempt.current){try{const r=await fetch(API_ORIGIN+'/api/attempts/finish',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({attemptId:attempt.current,outcome:kind})});if(r.ok)setSaveStatus('Saved locally and to account backend.')}catch{}}
  };
  const close=()=>{window.speechSynthesis?.cancel();if(result)return;setPanel('explore')};
  const ready=phoneRead&&callHeard&&researchSeen;
  return <div className="inv-page">
    <header className="inv-header"><button onClick={()=>window.location.assign('/')} className="inv-back">← MISSION SELECT</button><div className="inv-brand">THE HUMAN <em>FIREWALL</em><small>SCENARIO 02 / LEVEL 01</small></div><div className="inv-status"><span className="inv-live"/> LIVE SIMULATION</div></header>
    <main className="inv-layout"><section className="inv-stage"><World3D onInteract={interact} blocked={panel!=='explore'}/><div className="inv-stage-label">THE INVESTMENT OFFER <small>FOUNDATION / FINANCIAL FRAUD</small></div></section>
    <aside className="inv-aside"><span className="inv-kicker">CASE FILE • 02.01</span><h1>THE INVESTMENT<br/><em>OFFER.</em></h1><p>A new message. An urgent phone call. A promise of guaranteed profit. Investigate the evidence before deciding.</p>
      <div className={'inv-mini '+(phoneRead?'inv-done':'')}><span>{phoneRead?'✓':'01'}</span> Read the message on the phone</div>
      <div className={'inv-mini '+(callHeard?'inv-done':'')}><span>{callHeard?'✓':'02'}</span> Listen to the advisor's pressure tactics</div>
      <div className={'inv-mini '+(researchSeen?'inv-done':'')}><span>{researchSeen?'✓':'03'}</span> Research the company on the laptop</div>
      <div className="inv-mini"><span>04</span> Make your security decision</div>
      <div className="inv-tip">CASE NOTE: Guaranteed returns, urgent deadlines, and unverified licenses are serious fraud indicators.</div>
      <button className="inv-action" disabled={!ready || !!result} onClick={()=>setPanel('choices')}>{ready?'MAKE MY DECISION →':'COMPLETE INVESTIGATION FIRST'}</button>
    </aside></main>
    {panel!=='explore'&&<div className="inv-overlay"><div className="inv-dialog inv-large">
      <div className="inv-dialog-top"><span>{({intro:'CASE BRIEFING',phone:'INCOMING MESSAGE', 'phone-repeat':'MESSAGE HISTORY',call:'INCOMING VOICE CALL',locked:'RESEARCH LOCKED',laptop:'RESEARCH TERMINAL',research:'OFFICIAL REGISTRY CHECK',choices:'FINAL SECURITY DECISION',result:'CASE CLOSED'})[panel]}</span>{!['intro','result','choices'].includes(panel)&&<button onClick={close} aria-label="Close">✕</button>}</div>
      {panel==='intro'&&<><h2>An offer that sounds too good.</h2><p>You're working from home. An unexpected investment advisor contacts you with a time-limited offer. The message alone is not enough to decide whether the company is legitimate.</p><p><b>Your task:</b> walk to the desk, open the smartphone, listen to the call, independently research the company using the laptop, and only then make your decision. No real money or personal information is involved.</p><div className="inv-dialog-buttons"><button className="inv-action" onClick={()=>{unlockInvestmentRing();playInvestmentRing();setPanel('explore')}}>START INVESTIGATION →</button></div></>}
      {(panel==='phone'||panel==='phone-repeat')&&<><div className="inv-phone"><div className="inv-phone-head">✉ {CONTENT.sender} • Unknown number</div><p>{CONTENT.offer}</p><small>New contact • Unverified investment firm</small></div><p>Think about what the message is promising. There is no independently confirmed regulator or valid license listed.</p><button className="inv-action" onClick={()=>{setPhoneRead(true);log('read_suspicious_offer');setPanel('call');speak('Hello, this is Maya from Aster Growth Markets. I reserved a guaranteed investment opportunity for you. Deposit two hundred and fifty dollars today. You have only fifteen minutes, otherwise you will lose the offer.')}}>{panel==='phone'?'ANSWER FOLLOW-UP CALL →':'LISTEN TO FOLLOW-UP CALL →'}</button></>}
      {panel==='call'&&<><h2>“You only have fifteen minutes.”</h2><p><b>Maya, alleged investment advisor:</b> “I've secured a private allocation for you. Deposit $250 today and you can earn $1,000 this week. The investment is completely guaranteed. I need your answer right away.”</p><div className="inv-tip">Listen for pressure, unrealistic promises, and guaranteed returns. The voice is simulated and does not establish the caller's identity.</div><div className="inv-dialog-buttons"><button className="inv-outline" onClick={()=>speak('This offer is guaranteed. I need your answer in fifteen minutes. Please send the deposit now.')}>REPLAY CALL</button><button className="inv-action" onClick={()=>{window.speechSynthesis?.cancel();setCallHeard(true);log('heard_investment_sales_call');setPanel('explore')}}>END CALL & INVESTIGATE →</button></div></>}
      {panel==='locked'&&<><h2>First examine the message.</h2><p>The laptop is available, but your first clue is the unexpected offer on the smartphone. Find the phone near the front-left corner of the desk and press E.</p><button className="inv-action" onClick={close}>BACK TO ROOM →</button></>}
      {panel==='laptop'&&<><div className="inv-browser"><div className="inv-browser-bar">RESEARCH DESKTOP • OFFLINE TRAINING SIMULATION</div><h3>Aster Growth Markets</h3><p>The company website claims to be regulated and displays charts with impressive returns.</p><p><b>Warning:</b> a company website is not proof of licensing. The message's link is not an independent source.</p></div><button className="inv-action" onClick={()=>{setPanel('research');log('started_independent_regulator_check')}}>CHECK INDEPENDENT REGULATOR →</button></>}
      {panel==='research'&&<><div className="inv-browser"><div className="inv-browser-bar">INDEPENDENT REGULATORY LOOKUP • SIMULATION</div><h3>Verification result</h3><p>{CONTENT.regulatory}</p><div className="inv-check">NO VERIFIED LICENSE OR AUTHORITATIVE REGISTER ENTRY</div><p>No verified license can be established from the information supplied. Do not share personal information or send any funds.</p></div><button className="inv-action" onClick={()=>{setVerified(true);setResearchSeen(true);log('completed_independent_verification');setPanel('choices')}}>CONTINUE TO DECISION →</button></>}
      {panel==='choices'&&<><h2>The clock is ticking. What now?</h2><p>You've read the message, heard the call, and examined independent evidence. Choose the action you'd take. All actions are simulated.</p><div className="inv-choices"><button onClick={()=>finish('verify')}>Reject the offer and report the suspicious contact after independent verification</button><button onClick={()=>finish('reject')}>Ignore and block the advisor without reporting the incident</button><button onClick={()=>finish('open')}>Open the advisor's unverified website (simulation only)</button><button onClick={()=>finish('deposit')}>Provide fictional details and simulate a $250 deposit</button></div><button className="inv-outline" onClick={close}>RECHECK THE ROOM</button></>}
      {panel==='result'&&result&&<><div className="inv-score">{result.score}<span>/100</span></div><h2>{result.tag}</h2><p>{result.message}</p><div className="inv-lessons"><b>What this case teaches:</b>{CONTENT.hints.map((v,i)=><p key={i}>✓ {v}</p>)}</div><p className="inv-sync">{saveStatus}</p><div className="inv-dialog-buttons"><button className="inv-action" onClick={()=>window.location.reload()}>REPLAY FULL STORY</button><button className="inv-outline" onClick={()=>window.location.assign('/')}>BACK TO MISSIONS</button><button className="inv-action" onClick={()=>window.location.assign("/investment2.html")}>NEXT: THE WITHDRAWAL TRAP</button></div></>}
    </div></div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<Level/>);
