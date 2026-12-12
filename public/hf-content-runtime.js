(function(){'use strict';
 const selfTag=document.currentScript;const scenario=selfTag?.dataset.scenario,level=selfTag?.dataset.level;
 if(!scenario||!level)return;
 const API='http://localhost:3107/api';let entries=new Map(),overrideByReplacement=new Map(),busy=false;
 const seen=new Set(),queue=new Set();let captureTimeout=null;
 const norm=t=>String(t??'').trim();
 function record(t){t=norm(t);if(t.length<8||t.length>1600||seen.has(t))return;seen.add(t);queue.add(t);clearTimeout(captureTimeout);captureTimeout=setTimeout(capture,1500)}
 async function capture(){if(!queue.size)return;const texts=[...queue].slice(0,10);texts.forEach(x=>queue.delete(x));
  try{await fetch(API+'/admin/content/capture',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({scenario,level,texts})})}catch{};
  if(queue.size)captureTimeout=setTimeout(capture,800);
 }
 function update(){if(busy)return;busy=true;
  try{const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node,limit=0;
   while((node=walker.nextNode())&&limit++<25000){const parent=node.parentElement;if(!parent||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|OPTION)$/i.test(parent.tagName)||parent.closest('[data-hf-no-edit]'))continue;
    const raw=node.nodeValue;const val=norm(raw);if(val.length<8)continue;
    const original=node.__hfSource||overrideByReplacement.get(val)||val;
    record(original);const edit=entries.get(original);if(!edit)continue;
    node.__hfSource=original;
    if(edit.custom_text!=null&&edit.custom_text!==val){const lead=raw.match(/^\s*/)?.[0]||'',tail=raw.match(/\s*$/)?.[0]||'';node.nodeValue=lead+edit.custom_text+tail;}
    if(edit.text_color&&/^#[0-9a-f]{6}$/i.test(edit.text_color))parent.style.color=edit.text_color;
   }
  }finally{busy=false}
 }
 const observer=new MutationObserver(()=>{if(!busy)queueMicrotask(update)});
 function speechLookup(text){const source=overrideByReplacement.get(norm(text))||norm(text);record(source);return entries.get(source)||null;}
 function configure(u,entry){if(!entry||!entry.voice_preset||entry.voice_preset==='default')return;
  const types={male_deep:{rate:.83,pitch:.62,names:/male|david|mark|daniel|guy/i},male_young:{rate:1.05,pitch:1.02,names:/male|guy|david/i},female:{rate:.98,pitch:1.18,names:/female|jenny|aria|zira|samantha|ava/i},female_soft:{rate:.84,pitch:1.24,names:/female|jenny|aria|zira|samantha|ava/i},soft:{rate:.76,pitch:.94,names:/./},narrator:{rate:.88,pitch:.9,names:/./}};
  const c=types[entry.voice_preset];if(!c)return;u.rate=c.rate;u.pitch=c.pitch;
  const voices=speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('en'));
  const selected=voices.find(v=>c.names.test(v.name));if(selected)u.voice=selected;
 }
 if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
  const synth=window.speechSynthesis,old=synth.speak.bind(synth),Original=window.SpeechSynthesisUtterance;
  synth.speak=function(original){if(!original)return;const entry=speechLookup(original.text);if(!entry)return old(original);
   const changed=entry.custom_text!=null&&entry.custom_text!==original.text;
   if(!changed){configure(original,entry);return old(original)}
   const u=new Original(entry.custom_text);for(const k of ['lang','voice','rate','pitch','volume','onstart','onend','onerror','onpause','onresume','onmark','onboundary'])try{u[k]=original[k]}catch{};
   configure(u,entry);return old(u);
  };
 }
 async function load(){try{const r=await fetch(API+'/content/public?scenario='+scenario+'&level='+level,{credentials:'include',cache:'no-store'});if(!r.ok)throw Error('Offline');const d=await r.json();entries=new Map((d.entries||[]).map(x=>[x.original_text,x]));overrideByReplacement=new Map((d.entries||[]).filter(x=>x.custom_text).map(x=>[x.custom_text,x.original_text]));}catch(e){console.info('[HF CONTENT] Using original game text:',e.message)}update();}
 function start(){observer.observe(document.body,{subtree:true,characterData:true,childList:true});update();load();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
