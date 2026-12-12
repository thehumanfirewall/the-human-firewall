 'use strict';
const mysql=require('mysql2/promise');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const configPath=path.resolve(__dirname,'../data/hf-content-db.json');
let pool=null, seeded=false;
const CODE=/^0[1-3]$/; const SCENARIO=/^0[1-2]$/;
const colors=new Set(['#ffffff','#f59e0b','#ef4444','#22c55e','#38bdf8','#a78bfa','#f8fafc','#fca5a5','#fbbf24','#86efac']);
const presets=new Set(['default','male_deep','male_young','female','female_soft','soft','narrator']);
const key=t=>crypto.createHash('sha256').update(t).digest('hex');
const rows= require('./hf-content-seed.json');
function getPool(){if(pool)return pool; if(!fs.existsSync(configPath))throw Error('Content database not configured');const c=JSON.parse(fs.readFileSync(configPath,'utf8'));pool=mysql.createPool({host:'127.0.0.1',port:3308,user:c.user,password:c.password,database:'human_firewall_db',waitForConnections:true,connectionLimit:5,decimalNumbers:true,serverPublicKey:fs.readFileSync(path.resolve(__dirname,'../data/hf-content-mysql-public-key.pem'),'utf8')});return pool}
async function seed(){if(seeded)return;const p=getPool();
 for(const entry of rows){const text=entry.original;await p.execute('INSERT IGNORE INTO hf_content (scenario,level,source_hash,original_text) VALUES (?,?,?,?)',[entry.scenario,entry.level,key(text),text]);}
 seeded=true;
}
async function handler(req,res,p,{respond,body,auth}){
 const isAdmin=p.startsWith('/api/admin/content');
 const u=isAdmin?auth(req):null;
 if(isAdmin&&(!u||u.role!=='admin'))return respond(res,u?403:401,{error:'Administrator sign-in required'});
 if(!isAdmin&&p!=='/api/content/public')return respond(res,404,{error:'Unknown content endpoint'});
 try{
 const db=getPool();await seed();
 if(p==='/api/content/public'&&req.method==='GET'){
  const url=new URL(req.url,'http://localhost');const s=url.searchParams.get('scenario'),l=url.searchParams.get('level');
  if(!SCENARIO.test(s||'')||!CODE.test(l||''))return respond(res,400,{error:'Invalid scenario or level'});
  const [result]=await db.execute("SELECT original_text,custom_text,voice_preset,text_color FROM hf_content WHERE scenario=? AND level=? AND (custom_text IS NOT NULL OR voice_preset<>'default' OR text_color IS NOT NULL)",[s,l]);
  return respond(res,200,{entries:result});
 }
 if(p==='/api/admin/content'&&req.method==='GET'){
  const url=new URL(req.url,'http://localhost');const s=url.searchParams.get('scenario'),l=url.searchParams.get('level');
  if(!SCENARIO.test(s||'')||!CODE.test(l||''))return respond(res,400,{error:'Invalid scenario or level'});
  const [result]=await db.execute('SELECT original_text,custom_text,voice_preset,text_color,updated_at FROM hf_content WHERE scenario=? AND level=? ORDER BY id',[s,l]);
  return respond(res,200,{entries:result});
 }
 if(p==='/api/admin/content/capture'&&req.method==='POST'){
  const b=await body(req);if(!SCENARIO.test(b.scenario||'')||!CODE.test(b.level||''))return respond(res,400,{error:'Invalid level'});
  if(!Array.isArray(b.texts)||b.texts.length>100)return respond(res,400,{error:'Invalid text batch'});
  let n=0;for(const raw of b.texts){const t=String(raw||'').trim();if(t.length<8||t.length>1600)continue;
   await db.execute('INSERT IGNORE INTO hf_content(scenario,level,source_hash,original_text) VALUES(?,?,?,?)',[b.scenario,b.level,key(t),t]);n++;
  }return respond(res,200,{ok:true,received:n});
 }
 if(p==='/api/admin/content'&&req.method==='POST'){
  const b=await body(req);if(!SCENARIO.test(b.scenario||'')||!CODE.test(b.level||''))return respond(res,400,{error:'Invalid level'});
  const original=String(b.original||'').trim();if(original.length<8||original.length>1600)return respond(res,400,{error:'Original text length must be 8 to 1600 characters'});
  const custom=b.custom==null||String(b.custom).trim()===''?null:String(b.custom).trim();if(custom&&custom.length>1900)return respond(res,400,{error:'Replacement is too long'});
  const voice=String(b.voice||'default');if(!presets.has(voice))return respond(res,400,{error:'Invalid voice'});
  const color=b.color&&String(b.color).toLowerCase()!=='default'?String(b.color).toLowerCase():null;if(color&&!colors.has(color))return respond(res,400,{error:'Invalid color'});
  await db.execute('INSERT INTO hf_content(scenario,level,source_hash,original_text,custom_text,voice_preset,text_color) VALUES(?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE custom_text=VALUES(custom_text),voice_preset=VALUES(voice_preset),text_color=VALUES(text_color),updated_at=CURRENT_TIMESTAMP',[b.scenario,b.level,key(original),original,custom,voice,color]);
  return respond(res,200,{ok:true});
 }
 return respond(res,405,{error:'Method not allowed'});
 }catch(err){console.error('[HF-CONTENT]',err.message);return respond(res,503,{error:'MySQL content service unavailable. Check database setup.'})}
}
module.exports=handler;
