import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import './investment3.css';

// THE HUMAN FIREWALL / SCENARIO 02 / LEVEL 03 — THE RECOVERY COUNSEL
// Advanced, fictional training simulation. No real law firm, payment, account, or URL.
// Independent evidence is accessible BEFORE making the final decisions.
// Future MySQL CMS: dialogue and evidence objects can be moved to dialogue/content tables.
const DIALOGUE = {
  receptionist: 'Welcome to Sterling Recovery Chambers. Your recovery specialist is expecting you. He says there is an urgent court release deadline.',
  attorney: 'I am Adrian Cole, lead recovery counsel. We located your missing investment funds. The court has approved their release. Sign the authorization and pay the escrow processing fee today, and we can return the money.',
  assistant: 'I can upload your passport and your one-time banking verification code to our secure portal for you. Our lawyer says this is routine.',
  investigator: 'I checked the regulator and court registries using independently sourced addresses. This case number is not verified, and no authorized legal recovery firm is listed under that identity. Do not send the fee or OTP.',
  callback: 'This is an independent court information line. We cannot confirm the case number on the presented letter. A copied court seal is not proof of authenticity.'
};
const TASKS = [
  'Speak with the receptionist and meet the recovery lawyer',
  'Examine the printed court notice and check the verification terminal',
  'Speak with the independent investigator',
  'Make three decisions: fee, identity/OTP, and reporting'
];
const COLORS = { navy:0x1a2b35, wood:0x7c503a, gold:0xd7ab72, ivory:0xe0dbce, glass:0x79a6b9 };
function box(p,w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.76}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
function ball(p,r,c,x,y,z){const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshStandardMaterial({color:c,roughness:.83}));m.position.set(x,y,z);p.add(m);return m}
function cyl(p,r,h,c,x,y,z){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14),new THREE.MeshStandardMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m}
function label3D(scene,txt,x,y,z,color='#f1d8ab'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d');ctx.fillStyle='#14232be0';ctx.fillRect(0,0,512,96);ctx.strokeStyle=color;ctx.lineWidth=4;ctx.strokeRect(2,2,508,92);ctx.fillStyle=color;ctx.textAlign='center';ctx.font='bold 30px Arial';ctx.fillText(txt,256,59);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(1.65,.31),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));plane.position.set(x,y,z);scene.add(plane);return plane;
}
function makePerson(scene,x,z,coatColor,name,pose=0){
 const root=new THREE.Group();root.position.set(x,0,z);root.rotation.y=pose;scene.add(root);
 cyl(root,.19,.82,0x303944,-.14,.45,0);cyl(root,.19,.82,0x303944,.14,.45,0);
 box(root,.64,.85,.31,coatColor,0,1.3,0);cyl(root,.09,.16,0xba8064,0,1.79,0);
 ball(root,.23,0xc88f70,0,2.04,0);
 for(const s of [-1,1]){ball(root,.048,0xf5eee6,s*.088,2.07,-.205);ball(root,.022,0x25282b,s*.088,2.07,-.240);box(root,.11,.024,.02,0x271d19,s*.085,2.15,-.21);cyl(root,.095,.60,coatColor,s*.43,1.43,0);}
 ball(root,.037,0xb77b5b,0,2.005,-.229);box(root,.095,.015,.014,0x6d3f3a,0,1.94,-.225);
 const hair=ball(root,.23,0x282019,0,2.17,.025);hair.scale.y=.43;
 box(root,.20,.11,.33,0x141b1e,-.14,.08,-.06);box(root,.20,.11,.33,0x141b1e,.14,.08,-.06);
 label3D(scene,name,x,2.68,z,'#f4c68b');return root;
}
// Scene is intentionally different from the trading room: a legal reception with
// marble floor, curved conference desk, glass partition, filing cabinets and NPCs.
const HOTSPOTS = [
 {id:'reception',name:'RECEPTIONIST',x:-4.75,z:-2.55,range:1.85},
 {id:'lawyer',name:'LAWYER ADRIAN',x:2.45,z:-3.0,range:1.9},
 {id:'assistant',name:'LEGAL ASSISTANT',x:4.1,z:1.2,range:1.8},
 {id:'investigator',name:'INVESTIGATOR',x:-4.75,z:2.35,range:1.85},
 {id:'notice',name:'COURT LETTER',x:1.05,z:1.2,range:1.85},
 {id:'terminal',name:'REGISTRY TERMINAL',x:-2.65,z:-3.1,range:2.05}
];
// Axis-aligned furniture footprint checks with a circular player collider.
const OBSTACLES = [
 {x0:-3.8,x1:-1.75,z0:-4.65,z1:-3.18}, // public registry kiosk
 {x0:-.10,x1:3.25,z0:-4.8,z1:-2.70}, // lawyer desk
 {x0:-.05,x1:2.25,z0:.15,z1:2.0}, // conference table
 {x0:3.0,x1:5.9,z0:2.65,z1:4.3}, // cabinets
 {x0:-5.8,x1:-3.95,z0:-3.65,z1:-2.8}, // reception counter
 {x0:-6.1,x1:-4.9,z0:1.25,z1:1.95}, // investigator counter
];
function blocked(x,z,r=.35){return OBSTACLES.some(o=>{const a=THREE.MathUtils.clamp(x,o.x0,o.x1),b=THREE.MathUtils.clamp(z,o.z0,o.z1);return (x-a)**2+(z-b)**2<r*r})}
function buildScene(scene){
 scene.background=new THREE.Color('#15222a');scene.fog=new THREE.Fog('#15222a',16,34);
 box(scene,15,.20,14,0x8d9292,0,-.12,0);box(scene,15,4.9,.18,0x59616a,0,2.45,-7);box(scene,15,4.9,.18,0x3a4049,0,2.45,7);
 box(scene,.18,4.9,14,0x69717a,-7.4,2.45,0);box(scene,.18,4.9,14,0x59606d,7.4,2.45,0);
 // Floor tiles give the law office its own identity.
 for(let x=-7;x<7;x+=1.75)for(let z=-6.5;z<7;z+=1.75){box(scene,1.70,.008,1.70,((Math.round(x+z)*2)%3===0)?0x87979a:0x909e9e,x,.006,z)}
 // Reception marble counter and gold name panel.
 box(scene,2.0,1.18,.66,0xd8d4c9,-5.0,.60,-3.20);box(scene,2.05,.1,.75,COLORS.gold,-5.0,1.23,-3.20);
 label3D(scene,'STERLING LEGAL',-5.0,3.55,-6.80);
 // Large dark oak lawyer desk.
 box(scene,3.1,.16,1.5,COLORS.wood,1.55,.95,-3.65);
 for(const x of [.16,2.95])for(const z of [-4.13,-3.12])box(scene,.1,.90,.11,COLORS.navy,x,.45,z);
 box(scene,.65,.05,.51,0xe0d1b0,1.25,1.05,-3.32);box(scene,.42,.07,.35,0xc2ad7d,2.35,1.06,-3.8);
 // Register-check workstation at far corner.
 box(scene,1.8,1.1,.9,COLORS.navy,-2.75,.55,-4.0);box(scene,1.2,.83,.07,0x112f3b,-2.75,1.53,-4.18);label3D(scene,'COURT REGISTRY',-2.75,2.65,-4.40,'#9fe0e0');
 // Conference table with forged legal notice positioned for inspection.
 box(scene,2.1,.13,1.75,0x604d42,1.08,.90,1.02);cyl(scene,.15,.90,0x2b3033,1.08,.46,1.02);
 const paper=box(scene,.62,.025,.46,0xf4e8c9,1.0,1.005,.8);paper.rotation.y=.12;
 for(let i=0;i<4;i++)box(scene,.42,.005,.018,0x88725c,1.02,1.023,.65+i*.09);
 label3D(scene,'CASE FILE',1.07,2.45,1.05);
 // Cabinet, modern glass partition and sculpture.
 box(scene,2.3,2.9,.64,0x384450,4.45,1.45,3.4);
 for(let y of [.5,1.15,1.80,2.45])box(scene,2.15,.045,.67,0xb49372,4.45,y,3.4);
 for(let x of [2.1,2.8,3.5]){const glass=box(scene,.035,2.7,2.5,0x467484,x,2.75,-.25);glass.material.transparent=true;glass.material.opacity=.22}
 const statue=cyl(scene,.25,.65,0xc2a073,-5.55,.4,5.0);ball(scene,.28,0xd6bd92,-5.55,1.0,5.0);
 // Multiple visible characters, deliberately distinct outfits.
 makePerson(scene,-5.15,-2.45,0x536d72,'RECEPTIONIST',Math.PI);
 makePerson(scene,2.0,-2.35,0x1b2138,'ADRIAN / LAWYER',0);
 makePerson(scene,4.45,1.2,0x665078,'ASSISTANT',-.45);
 makePerson(scene,-5.25,2.85,0x3c655a,'INVESTIGATOR',.1);
 const hemi=new THREE.HemisphereLight(0xe4f2ff,0x474146,2.15);scene.add(hemi);
 const sunlight=new THREE.DirectionalLight(0xffdfbd,2.5);sunlight.position.set(0,8,4);sunlight.castShadow=true;sunlight.shadow.mapSize.set(1024,1024);sunlight.shadow.camera.left=-9;sunlight.shadow.camera.right=9;sunlight.shadow.camera.top=9;sunlight.shadow.camera.bottom=-9;scene.add(sunlight);
 for(const x of [-5,0,5]){const l=new THREE.PointLight(0xe8d0ad,1.0,8);l.position.set(x,4,0);scene.add(l)}
}
function createPlayer(scene){
 const root=new THREE.Group();root.position.set(0,0,4.7);scene.add(root);
 const pants=[];for(const x of [-.14,.14]){const limb=cyl(root,.14,.73,0x232b39,x,.44,0);pants.push(limb)}
 box(root,.64,.80,.30,0x365465,0,1.17,0);cyl(root,.095,.18,0xc28b72,0,1.69,0);ball(root,.22,0xc28b72,0,1.92,0);
 const arms=[];for(const s of [-1,1]){const pivot=new THREE.Group();pivot.position.set(s*.43,1.45,0);root.add(pivot);cyl(pivot,.095,.58,0x365465,0,-.3,0);ball(pivot,.095,0xc28b72,0,-.63,0);arms.push(pivot);
 ball(root,.045,0xfdf5eb,s*.085,1.95,-.202);ball(root,.022,0x1b252e,s*.085,1.95,-.238);box(root,.10,.018,.02,0x231f20,s*.085,2.03,-.195)}
 ball(root,.034,0xb57b61,0,1.88,-.225);box(root,.105,.016,.016,0x6c3e3a,0,1.84,-.219);
 const hair=ball(root,.22,0x292222,0,2.08,.02);hair.scale.y=.40;
 for(const s of [-1,1])box(root,.21,.10,.33,0x161b22,s*.14,.08,-.05);
 return{root,arms,pants};
}
function World({onInteract,paused}){
 const host=useRef(null),onRef=useRef(onInteract),pauseRef=useRef(paused);onRef.current=onInteract;pauseRef.current=paused;
 const [near,setNear]=useState(null);
 useEffect(()=>{
 const target=host.current,scene=new THREE.Scene();buildScene(scene);
 const cam=new THREE.PerspectiveCamera(65,1,.08,55);cam.position.set(0,3.4,6.0);
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.toneMapping=THREE.ACESFilmicToneMapping;target.appendChild(renderer.domElement);
 const player=createPlayer(scene),keys=new Set();let orbit=0,moveVel=new THREE.Vector3(),clock=performance.now(),step=0,req=0,running=true,nearId='';
 const mapped=e=>({KeyW:'w',KeyS:'s',KeyA:'a',KeyD:'d',KeyE:'e',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',ShiftLeft:'shift',ShiftRight:'shift'})[e.code];
 const closest=()=>{const p=player.root.position;return HOTSPOTS.map(h=>({...h,dist:Math.hypot(p.x-h.x,p.z-h.z)})).filter(h=>h.dist<h.range).sort((a,b)=>a.dist-b.dist)[0]||null};
 function down(e){const k=mapped(e);if(!k||e.target?.matches?.('input,textarea,select,[contenteditable="true"]'))return;e.preventDefault();keys.add(k);if(k==='e'&&!e.repeat&&!pauseRef.current){const h=closest();if(h)onRef.current(h.id)}}
 function up(e){const k=mapped(e);if(k)keys.delete(k)}
 window.addEventListener('keydown',down);window.addEventListener('keyup',up);const blur=()=>keys.clear();window.addEventListener('blur',blur);
 const resize=()=>{const w=target.clientWidth||900,h=target.clientHeight||620;cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h,false)};const ro=new ResizeObserver(resize);ro.observe(target);resize();
 let mouse=null;const pd=e=>{if(e.button===0)mouse=e.clientX};const pm=e=>{if(mouse!==null){orbit=THREE.MathUtils.clamp(orbit+(e.clientX-mouse)*.004,-.8,.8);mouse=e.clientX}};const pu=()=>mouse=null;
 renderer.domElement.addEventListener('pointerdown',pd);window.addEventListener('pointermove',pm);window.addEventListener('pointerup',pu);
 const animate=(t)=>{if(!running)return;req=requestAnimationFrame(animate);const dt=Math.min(.05,(t-clock)/1000);clock=t;
 const x=Number(keys.has('d'))-Number(keys.has('a')),z=Number(keys.has('s'))-Number(keys.has('w'));
 const desired=new THREE.Vector3(x,0,z).normalize().multiplyScalar(!pauseRef.current?(keys.has('shift')?3.65:2.45):0);
 moveVel.lerp(desired,Math.min(1,dt*(desired.length()?6:10)));const p=player.root.position;
 const nx=THREE.MathUtils.clamp(p.x+moveVel.x*dt,-6.82,6.82),nz=THREE.MathUtils.clamp(p.z+moveVel.z*dt,-6.45,6.45);
 if(!blocked(nx,p.z))p.x=nx;else moveVel.x=0;if(!blocked(p.x,nz))p.z=nz;else moveVel.z=0;
 const speed=moveVel.length();if(speed>.08){const angle=Math.atan2(-moveVel.x,-moveVel.z);const delta=Math.atan2(Math.sin(angle-player.root.rotation.y),Math.cos(angle-player.root.rotation.y));player.root.rotation.y+=delta*Math.min(1,dt*11);step+=dt*speed*4.2}
 for(let i=0;i<2;i++){player.pants[i].rotation.x=Math.sin(step+i*Math.PI)*Math.min(.35,speed*.13);player.arms[i].rotation.x=Math.sin(step+i*Math.PI)*Math.min(.48,speed*.17)}
 const desiredCam=p.clone().add(new THREE.Vector3(Math.sin(orbit)*1.7,2.75,3.35));desiredCam.x=THREE.MathUtils.clamp(desiredCam.x,-6.8,6.8);desiredCam.z=THREE.MathUtils.clamp(desiredCam.z,-6.65,6.65);cam.position.lerp(desiredCam,Math.min(1,dt*5));cam.lookAt(p.x,1.55,p.z-.65);
 const n=closest();if((n?.id||'')!==nearId){nearId=n?.id||'';setNear(n)}renderer.render(scene,cam)};
 req=requestAnimationFrame(animate);return()=>{running=false;cancelAnimationFrame(req);ro.disconnect();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);window.removeEventListener('pointermove',pm);window.removeEventListener('pointerup',pu);renderer.dispose();scene.traverse(obj=>{obj.geometry?.dispose();const m=obj.material;if(m)(Array.isArray(m)?m:[m]).forEach(mm=>{mm.map?.dispose();mm.dispose()})});if(renderer.domElement.parentNode===target)target.removeChild(renderer.domElement)};
 },[]);
 return <div className="l3-world" ref={host}><span className="l3-view-tag">ADVANCED / THIRD PERSON 3D</span>{near&&!paused&&<button className="l3-near" onClick={()=>onRef.current(near.id)}>PRESS E OR CLICK — {near.name}</button>}<span className="l3-keys">WASD / ARROWS WALK • SHIFT SPRINT • E INTERACT • DRAG TO ORBIT</span></div>;
}
// Browser audio needs a user gesture, so the opening button enables it.
let audioContext=null;
function audioOn(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!audioContext)audioContext=new A();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{})}catch{}}
function ring(){if(audioContext?.state!=='running')return;const t=audioContext.currentTime;for(const [i,f] of [455,495,455,495].entries()){const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=f;gain.gain.setValueAtTime(.0001,t+i*.24);gain.gain.linearRampToValueAtTime(.05,t+i*.24+.025);gain.gain.setValueAtTime(.05,t+i*.24+.14);gain.gain.linearRampToValueAtTime(.0001,t+i*.24+.19);osc.connect(gain);gain.connect(audioContext.destination);osc.start(t+i*.24);osc.stop(t+i*.24+.2)}}
function say(text){if(!window.speechSynthesis)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.9;window.speechSynthesis.speak(u)}

// Structured, stateful narrative. Player must physically inspect evidence before decisions.
function Level(){
 const [view,setView]=useState('intro');const [seen,setSeen]=useState({});const [answers,setAnswers]=useState([]);const [fee,setFee]=useState(null);const [identity,setIdentity]=useState(null);const [report,setReport]=useState(null);const [summary,setSummary]=useState(null);const [sync,setSync]=useState('');
 const score=answers.reduce((s,a)=>s+a.score,0),hasEvidence=Boolean(seen.notice&&seen.terminal&&seen.investigator),metPeople=Boolean(seen.reception&&seen.lawyer);
 const ready=metPeople&&hasEvidence;
 const completed=Boolean(summary);
 const visit=id=>{audioOn();setSeen(p=>({...p,[id]:true}));setView(id);if(id==='lawyer'||id==='assistant'){ring();say(DIALOGUE[id])}else if(DIALOGUE[id])say(DIALOGUE[id]);};
 const close=()=>{window.speechSynthesis?.cancel();setView('explore')};
 function choose(index,choice){const old=answers.filter(a=>a.index!==index),next=[...old,{index,...choice}];setAnswers(next);if(index===0){setFee(choice);setView('decision2')}else if(index===1){setIdentity(choice);setView('decision3')}else{setReport(choice);const total=next.reduce((s,a)=>s+a.score,0);const outcome={scenario:'02',level:'03',title:'The Recovery Counsel',score:total,decisions:next.map(({index,label,score})=>({index,label,score})),at:new Date().toISOString()};try{const key='hf_investment3_attempts',prev=JSON.parse(localStorage.getItem(key)||'[]');localStorage.setItem(key,JSON.stringify([outcome,...prev].slice(0,50)));setSync('Saved on this browser. MySQL API integration is not yet enabled.')}catch{setSync('Browser storage unavailable.')}setSummary(outcome);setView('debrief')}}
 const canEnd=ready;
 useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
 return <div className="l3-page">
  <header className="l3-head"><button onClick={()=>location.assign('/')}>BACK TO MISSIONS</button><div>THE HUMAN <strong>FIREWALL</strong><small>SCENARIO 02 / LEVEL 03</small></div><span>ADVANCED SIMULATION</span></header>
  <div className="l3-layout"><section className="l3-scene"><World onInteract={visit} paused={view!=='explore'}/><div className="l3-stage-title">THE RECOVERY COUNSEL<small>LEGAL IMPERSONATION • ADVANCE-FEE FRAUD</small></div></section>
   <aside className="l3-sidebar"><span>CASE DOSSIER 02.03</span><h1>THE RECOVERY<br/><em>COUNSEL.</em></h1><p>After the fake trading platform blocks your withdrawal, a supposed law firm claims it can recover your money. Meet the people, inspect the evidence, and choose what to trust.</p>
   {TASKS.map((task,i)=><div className="l3-task" key={i}><b>{(i===0&&metPeople)||(i===1&&seen.notice&&seen.terminal)||(i===2&&seen.investigator)||(i===3&&completed)?'✓':String(i+1).padStart(2,'0')}</b><span>{task}</span></div>)}
   <div className="l3-tip">Fictional law office. No real court, account, payment or legal claim exists. The player is never asked for a real OTP or identity document.</div>
   {ready&&view==='explore'&&<button className="l3-primary" onClick={()=>setView('decision1')}>OPEN DECISION BOARD</button>}
   <p className="l3-links"><a href="/investment2.html">← Level 02</a> · <a href="/">Missions</a></p>
   </aside></div>
  {view!=='explore'&&<div className="l3-shade"><div className={'l3-modal '+(view==='debrief'&&score<60?'l3-alert':'')}><div className="l3-modal-head"><span>RECOVERY CASE / {view.toUpperCase()}</span>{!['intro','decision1','decision2','decision3','debrief'].includes(view)&&<button onClick={close}>×</button>}</div>
   {view==='intro'&&<><h2>A second chance—or a second scam?</h2><p>After losing access to a fraudulent trading platform, you receive an invitation to Sterling Recovery Chambers. Four people are inside the legal office. One claims to be an attorney. Another offers an independent verification.</p><p>Explore the office with WASD / Arrow keys, press E near people and objects, and compare their stories before making three consequential choices.</p><button className="l3-primary" onClick={()=>{audioOn();ring();setView('explore')}}>ENTER LEGAL OFFICE</button></>}
   {view==='reception'&&<><h2>The receptionist</h2><p>{DIALOGUE.receptionist}</p><div className="l3-evidence">Red flag: An urgent deadline is not proof of a real court order.</div><button className="l3-primary" onClick={close}>CONTINUE INVESTIGATION</button></>}
   {view==='lawyer'&&<><h2>Adrian Cole — Recovery Counsel</h2><p>{DIALOGUE.attorney}</p><div className="l3-evidence warn">His suit, office, seal and business card look convincing. None independently proves his legal license or the existence of recovered funds.</div><button className="l3-primary" onClick={close}>CHECK HIS CLAIM</button></>}
   {view==='assistant'&&<><h2>The legal assistant</h2><p>{DIALOGUE.assistant}</p><div className="l3-evidence warn">Never provide banking verification codes, even to someone claiming to be your lawyer.</div><button className="l3-primary" onClick={close}>CONTINUE</button></>}
   {view==='notice'&&<><h2>Printed court release notice</h2><div className="l3-letter"><b>STERLING RECOVERY CHAMBERS</b><p>Recovery Order: SC-2048-771</p><p>Client funds allegedly recovered: $18,650</p><p>Escrow clearance payment: $490 due today.</p><small>Fictional training document. Reference and seal are invented.</small></div><p>The document includes a seal and case number, but neither has been independently validated.</p><button className="l3-primary" onClick={close}>SEARCH INDEPENDENT REGISTRY</button></>}
   {view==='terminal'&&<><h2>Independent registry terminal</h2><div className="l3-registry"><strong>INDEPENDENT CHECK RESULT</strong><p>Claimed case SC-2048-771: <b>NOT VERIFIED</b></p><p>Lawyer registration under supplied identity: <b>NOT VERIFIED</b></p><p>Recovery fee demanded before withdrawal: <b>HIGH-RISK INDICATOR</b></p></div><p>Always contact a regulator or official court through an address you found independently.</p><button className="l3-primary" onClick={close}>CLOSE TERMINAL</button></>}
   {view==='investigator'&&<><h2>Independent investigator</h2><p>{DIALOGUE.investigator}</p><p>She advises preserving correspondence and contacting your financial institution through its official support line.</p><button className="l3-primary" onClick={close}>REVIEW EVIDENCE</button></>}
   {view==='decision1'&&<><span className="l3-step">DECISION 1 / 3 — THE RELEASE FEE (40 POINTS)</span><h2>Would you pay the $490?</h2><p>Adrian shows a supposedly urgent escrow invoice. He claims paying it today will release $18,650 in recovered funds.</p><div className="l3-options">
    <button onClick={()=>choose(0,{label:'Refused the unverified release fee',score:40})}>Refuse the fee; request independently verified court and lawyer information <small>Reject the advance-fee demand</small></button>
    <button onClick={()=>choose(0,{label:'Deferred payment without independent verification',score:22})}>Delay payment, but promise to return after the next call <small>Some caution; still under influence</small></button>
    <button onClick={()=>choose(0,{label:'Simulated payment to false lawyer',score:0})}>Simulate paying the $490 to secure the supposed refund <small>Fictional payment only</small></button>
   </div></>}
   {view==='decision2'&&<><span className="l3-step">DECISION 2 / 3 — IDENTITY AND OTP (35 POINTS)</span><h2>Should the assistant get your documents?</h2><p>The assistant asks for a passport scan and a one-time banking code. She says it will speed up the case.</p><div className="l3-options">
    <button onClick={()=>choose(1,{label:'Protected ID and OTP',score:35})}>Decline both requests and contact the bank through its official channel <small>Protect identity and account access</small></button>
    <button onClick={()=>choose(1,{label:'Provided fictional identity scan only',score:15})}>Provide only a fictional document scan, but refuse the OTP <small>Identity exposure risk remains</small></button>
    <button onClick={()=>choose(1,{label:'Provided fictional ID and OTP',score:0})}>Simulate sending both ID and banking OTP <small>No actual OTP or document is collected</small></button>
   </div></>}
   {view==='decision3'&&<><span className="l3-step">DECISION 3 / 3 — EVIDENCE AND REPORTING (25 POINTS)</span><h2>What do you do next?</h2><p>The court registry cannot verify the case. The attorney keeps calling and offers a limited-time discount on the fee.</p><div className="l3-options">
    <button onClick={()=>choose(2,{label:'Saved evidence and reported through official channels',score:25})}>Save evidence, report the firm to the authorities, and notify the bank <small>Independent verification and reporting</small></button>
    <button onClick={()=>choose(2,{label:'Blocked contact without reporting',score:12})}>Block the callers without making a formal report <small>Prevents further contact; less complete</small></button>
    <button onClick={()=>choose(2,{label:'Trusted lawyer despite conflicting evidence',score:0})}>Ignore the warning signs and continue negotiating with the lawyer <small>Ongoing fraud exposure</small></button>
   </div></>}
   {view==='debrief'&&<><span className="l3-step">SECURITY DEBRIEF / ADVANCED</span><div className="l3-score">{summary?.score}<small>/ 100</small></div><h2>{score>=85?'EXCELLENT INVESTIGATION':score>=60?'PARTIALLY PROTECTED':'RECOVERY SCAM RISK'}</h2><p>There were multiple social engineering pressure points: a forged legal identity, fake court documentation, an advance escrow fee, and a request for a banking OTP.</p><div className="l3-review">{answers.sort((a,b)=>a.index-b.index).map((a,i)=><p key={i}><b>Decision {i+1}:</b> {a.label} <strong>+{a.score}</strong></p>)}</div><p className="l3-lessons">Never pay a second party to “recover” money without independent checks. Protect OTPs. Use the bank's official contact channels. Save evidence and report suspected fraud.</p><small>{sync}</small><div className="l3-actions"><button className="l3-primary" onClick={()=>location.reload()}>REPLAY ADVANCED</button><button onClick={()=>location.assign('/')}>BACK TO MISSIONS</button></div></>}
  </div></div>}
 </div>;
}
createRoot(document.getElementById('root')).render(<Level/>);
